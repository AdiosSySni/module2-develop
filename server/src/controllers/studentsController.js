const prisma = require('../db')

function formatDate(date) {
  if (!date) return null
  const dateObject = new Date(date)
  return `${String(dateObject.getDate()).padStart(2, '0')}.${String(dateObject.getMonth() + 1).padStart(2, '0')}.${dateObject.getFullYear()}`
}

function generateCertificateNumber() {
  const prefix = 'EDUC25'
  const digits = String(Math.floor(Math.random() * 100000)).padStart(5, '0')
  return `${prefix}${digits}1`
}

// GET /admin/students/:studentId/certificate
// Generates or retrieves certificate for user with a paid (success) order
async function getCertificate(req, res, next) {
  try {
    const userId = parseInt(req.params.studentId)

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) return res.status(404).json({ message: 'Студент не найден' })

    const order = await prisma.orderPay.findFirst({
      where: { userId, paymentStatus: 'success' },
      include: { course: true, certificate: true },
      orderBy: { enrolledAt: 'desc' },
    })

    if (!order) {
      return res.status(404).json({ message: 'Нет оплаченных курсов у данного студента' })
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

    res.json({
      // Keep "student" key for CertificatePage.jsx client compatibility
      student: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      course: {
        id: order.course.id,
        title: order.course.title,
        duration: order.course.duration,
      },
      issued_at: formatDate(certificate.issuedAt),
      certificate_number: certificate.certificateNumber,
    })
  } catch (err) {
    next(err)
  }
}

module.exports = { getCertificate }
