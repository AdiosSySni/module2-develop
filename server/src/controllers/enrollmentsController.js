const prisma = require('../db')

function formatDate(date) {
  if (!date) return null
  const dateObject = new Date(date)
  return `${String(dateObject.getDate()).padStart(2, '0')}.${String(dateObject.getMonth() + 1).padStart(2, '0')}.${dateObject.getFullYear()}`
}

// GET /admin/enrollments?course_id=N
// Returns list of orders for admin panel with user info
async function list(req, res, next) {
  try {
    const where = req.query.course_id ? { courseId: parseInt(req.query.course_id) } : {}

    const orders = await prisma.orderPay.findMany({
      where,
      include: { user: true, course: true },
      orderBy: { enrolledAt: 'desc' },
    })

    const data = orders.map((order) => ({
      id: order.id,
      student_id: order.userId,
      course_id: order.courseId,
      enrolled_at: formatDate(order.enrolledAt),
      payment_status: order.paymentStatus,
      // Keep "student" key for admin panel client compatibility
      student: {
        id: order.user.id,
        name: order.user.name,
        email: order.user.email,
      },
      course: {
        id: order.course.id,
        title: order.course.title,
      },
    }))

    res.json({ data })
  } catch (err) {
    next(err)
  }
}

module.exports = { list }
