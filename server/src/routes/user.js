const { Router } = require('express')
const { authenticateUser } = require('../middleware/auth')
const {
  listCourses,
  getCourseWithLessons,
  buyCourse,
  paymentWebhook,
  getOrders,
  cancelOrder,
  createCertificate,
  checkCertificate,
} = require('../controllers/userController')

const router = Router()

// ─── Courses (authenticated) ──────────────────────────────────────────────────
router.get('/courses', authenticateUser, listCourses)
router.get('/courses/:id', authenticateUser, getCourseWithLessons)
router.post('/courses/:id/buy', authenticateUser, buyCourse)

// ─── Orders (authenticated) ───────────────────────────────────────────────────
router.get('/orders', authenticateUser, getOrders)
router.get('/orders/:id', authenticateUser, cancelOrder)

// ─── Payment webhook (no auth — called by payment system) ────────────────────
router.post('/payment-webhook', paymentWebhook)

// ─── Certificate creation (public) ────────────────────────────────────────────
router.post('/create-sertificate', createCertificate)

// ─── Certificate validation (public) ──────────────────────────────────────────
router.post('/check-sertificate', checkCertificate)

module.exports = router
