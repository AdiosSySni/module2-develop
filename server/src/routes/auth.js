const { Router } = require('express')
const { login, register, userLogin } = require('../controllers/authController')

const router = Router()

// ─── Admin auth ───────────────────────────────────────────────────────────────
router.post('/admin/login', login)

// ─── User auth ────────────────────────────────────────────────────────────────
router.post('/registr', register)
router.post('/auth', userLogin)

module.exports = router
