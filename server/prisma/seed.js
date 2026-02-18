const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  // ─── Admin ────────────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash('course2025', 10)
  await prisma.admin.upsert({
    where: { email: 'admin@edu.com' },
    update: {},
    create: { email: 'admin@edu.com', password: adminHash },
  })
  console.log('Admin: admin@edu.com / course2025')

  // ─── Demo users (students) ────────────────────────────────────────────────
  const userPassword = await bcrypt.hash('Test#123', 10)
  const usersData = [
    { name: 'Иван Иванов', email: 'ivan@student.com' },
    { name: 'Мария Петрова', email: 'maria@student.com' },
    { name: 'Алексей Сидоров', email: 'alexey@student.com' },
  ]
  const users = []
  for (const userData of usersData) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: { ...userData, password: userPassword },
    })
    users.push(user)
  }
  console.log('Demo users: ivan@student.com, maria@student.com, alexey@student.com / Test#123')

  // ─── Demo course ──────────────────────────────────────────────────────────
  let course = await prisma.course.findFirst()
  if (!course) {
    course = await prisma.course.create({
      data: {
        title: 'Веб-разработка с нуля',
        description: 'Полный курс по современной веб-разработке',
        duration: 8,
        price: 4999.99,
        startDate: '01-09-2026',
        endDate: '30-11-2026',
      },
    })
    console.log(`Demo course created: id=${course.id}`)

    // Demo lessons
    const lessonsData = [
      { title: 'Введение в HTML', content: 'Основы разметки HTML5', duration: 2, position: 1 },
      { title: 'CSS и стили', content: 'Оформление страниц с помощью CSS3', duration: 3, position: 2 },
      { title: 'JavaScript основы', content: 'Переменные, функции, события', duration: 4, position: 3 },
    ]
    for (const lessonData of lessonsData) {
      await prisma.lesson.create({ data: { courseId: course.id, ...lessonData } })
    }
  }

  // ─── Demo orders (enrollments) ────────────────────────────────────────────
  const orderStatuses = ['success', 'pending', 'failed']
  for (let index = 0; index < users.length; index++) {
    const existingOrder = await prisma.orderPay.findFirst({
      where: { userId: users[index].id, courseId: course.id },
    })
    if (!existingOrder) {
      await prisma.orderPay.create({
        data: {
          userId: users[index].id,
          courseId: course.id,
          paymentStatus: orderStatuses[index],
        },
      })
    }
  }

  console.log('Seed completed.')
}

main()
  .catch((error) => { console.error(error); process.exit(1) })
  .finally(() => prisma.$disconnect())
