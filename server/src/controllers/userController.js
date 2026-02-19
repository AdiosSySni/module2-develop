const prisma = require('../db')

const USER_COURSES_PER_PAGE = 5

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Parse "dd-mm-yyyy" string → Date object
function parseCourseDate(dateString) {
  const [day, month, year] = dateString.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function formatCourseForUser(course) {
  return {
    id: course.id,
    name: course.title,
    description: course.description,
    hours: course.duration,
    img: course.cover ? `/school-api/uploads/${course.cover}` : null,
    start_date: course.startDate,
    end_date: course.endDate,
    price: parseFloat(course.price).toFixed(2),
  }
}

function formatLessonForUser(lesson) {
  return {
    id: lesson.id,
    name: lesson.title,
    description: lesson.content,
    video_link: lesson.videoUrl,
    hours: lesson.duration,
  }
}

// ─── GET /courses — paginated course list ─────────────────────────────────────
async function listCourses(req, res, next) {
  try {
    const currentPage = Math.max(1, parseInt(req.query.page) || 1)
    const totalRecords = await prisma.course.count()
    const totalPages = Math.ceil(totalRecords / USER_COURSES_PER_PAGE) || 1

    const courses = await prisma.course.findMany({
      skip: (currentPage - 1) * USER_COURSES_PER_PAGE,
      take: USER_COURSES_PER_PAGE,
      orderBy: { id: 'desc' },
    })

    res.json({
      data: courses.map(formatCourseForUser),
      pagination: {
        total: totalPages,
        current: currentPage,
        per_page: USER_COURSES_PER_PAGE,
      },
    })
  } catch (err) {
    next(err)
  }
}

// ─── GET /courses/:id — course detail with lessons ────────────────────────────
async function getCourseWithLessons(req, res, next) {
  try {
    const courseId = parseInt(req.params.id)
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { lessons: { orderBy: { position: 'asc' } } },
    })

    if (!course) return res.status(404).json({ message: 'Курс не найден' })

    res.json({
      data: course.lessons.map(formatLessonForUser),
    })
  } catch (err) {
    next(err)
  }
}

// ─── POST /courses/:id/buy — enroll and get payment URL ──────────────────────
async function buyCourse(req, res, next) {
  try {
    const courseId = parseInt(req.params.id)
    const userId = req.user.id

    const course = await prisma.course.findUnique({ where: { id: courseId } })
    if (!course) return res.status(404).json({ message: 'Курс не найден' })

    // Check course hasn't started or finished yet
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const courseStartDate = parseCourseDate(course.startDate)
    const courseEndDate = parseCourseDate(course.endDate)

    if (today >= courseStartDate) {
      return res.status(422).json({
        message: 'Invalid fields',
        errors: { course: ['Запись недоступна: курс уже начался или завершён'] },
      })
    }

    if (today > courseEndDate) {
      return res.status(422).json({
        message: 'Invalid fields',
        errors: { course: ['Запись недоступна: курс уже завершён'] },
      })
    }

    // Check not already enrolled
    const existingOrder = await prisma.orderPay.findFirst({
      where: { userId, courseId },
    })
    if (existingOrder) {
      return res.status(422).json({
        message: 'Invalid fields',
        errors: { course: ['Вы уже записаны на этот курс'] },
      })
    }

    // Create order with pending status
    const order = await prisma.orderPay.create({
      data: { userId, courseId, paymentStatus: 'pending' },
    })

    // Generate payment URL (using configured payment host or fallback)
    const paymentHost = process.env.PAY_HOST || 'https://pay.school-api.example'
    const payUrl = `${paymentHost}/pay?order_id=${order.id}&amount=${parseFloat(course.price).toFixed(2)}`

    res.json({ pay_url: payUrl })
  } catch (err) {
    next(err)
  }
}

// ─── POST /payment-webhook — payment system callback ─────────────────────────
// Body: { order_id: number, status: "success" | "failed" }
async function paymentWebhook(req, res, next) {
  try {
    const { order_id: orderId, status } = req.body

    if (!orderId || !['success', 'failed'].includes(status)) {
      return res.status(204).end()
    }

    const order = await prisma.orderPay.findUnique({ where: { id: parseInt(orderId) } })
    if (order && order.paymentStatus === 'pending') {
      await prisma.orderPay.update({
        where: { id: order.id },
        data: { paymentStatus: status },
      })
    }

    if (status === 'success') {
      return res.json({ orderId: parseInt(orderId), status: 'success' })
    }

    res.status(204).end()
  } catch (err) {
    next(err)
  }
}

// ─── GET /orders — list user's own orders ────────────────────────────────────
async function getOrders(req, res, next) {
  try {
    const userId = req.user.id

    const orders = await prisma.orderPay.findMany({
      where: { userId },
      include: { course: true },
      orderBy: { enrolledAt: 'desc' },
    })

    const data = orders.map((order) => ({
      id: order.id,
      payment_status: order.paymentStatus,
      course: formatCourseForUser(order.course),
    }))

    res.json({ data })
  } catch (err) {
    next(err)
  }
}

// ─── DELETE /orders/:id — cancel enrollment ───────────────────────────────────
// Can only cancel if status is pending or failed
async function cancelOrder(req, res, next) {
  try {
    const orderId = parseInt(req.params.id)
    const userId = req.user.id

    const order = await prisma.orderPay.findUnique({ where: { id: orderId } })

    if (!order || order.userId !== userId) {
      return res.status(404).json({ message: 'Заказ не найден' })
    }

    if (order.paymentStatus === 'success') {
      return res.status(418).json({ status: 'was payed' })
    }

    await prisma.orderPay.delete({ where: { id: orderId } })

    res.json({ status: 'success' })
  } catch (err) {
    next(err)
  }
}

// ─── POST /create-sertificate — generate or retrieve a certificate ────────────
// Body: { student_id: number, course_id: number }
// Returns: { course_number: string }
function generateCertificateNumber() {
  const prefix = 'EDUC25'
  const digits = String(Math.floor(Math.random() * 100000)).padStart(5, '0')
  return `${prefix}${digits}1`
}

async function createCertificate(req, res, next) {
  try {
    const { student_id, course_id } = req.body

    if (!student_id || !course_id) {
      return res.status(422).json({
        message: 'Invalid fields',
        errors: {
          ...(!student_id ? { student_id: ['Обязательное поле'] } : {}),
          ...(!course_id ? { course_id: ['Обязательное поле'] } : {}),
        },
      })
    }

    const order = await prisma.orderPay.findFirst({
      where: {
        userId: parseInt(student_id),
        courseId: parseInt(course_id),
        paymentStatus: 'success',
      },
      include: { certificate: true },
    })

    if (!order) {
      return res.status(404).json({ message: 'Оплаченный заказ не найден' })
    }

    let certificate = order.certificate
    if (!certificate) {
      certificate = await prisma.certificate.create({
        data: {
          orderId: order.id,
          certificateNumber: generateCertificateNumber(),
        },
      })
    }

    res.json({ course_number: certificate.certificateNumber })
  } catch (err) {
    next(err)
  }
}

// ─── POST /check-sertificate — validate a certificate number ──────────────────
// Body: { sertikate_number: string }
// Returns: { status: "success" | "failed" }
// Certificate numbers ending in "1" are valid; all others are invalid.
async function checkCertificate(req, res, next) {
  try {
    const { sertikate_number } = req.body

    if (!sertikate_number) {
      return res.status(422).json({
        message: 'Invalid fields',
        errors: { sertikate_number: ['Обязательное поле'] },
      })
    }

    const isValid = String(sertikate_number).endsWith('1')
    res.json({ status: isValid ? 'success' : 'failed' })
  } catch (err) {
    next(err)
  }
}

module.exports = {
  listCourses,
  getCourseWithLessons,
  buyCourse,
  paymentWebhook,
  getOrders,
  cancelOrder,
  createCertificate,
  checkCertificate,
}
