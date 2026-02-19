const { Router } = require('express')
const { register, unifiedLogin } = require('../controllers/authController')

const router = Router()

// ─── Unified auth ─────────────────────────────────────────────────────────────
router.post('/auth', unifiedLogin)

// ─── User registration ────────────────────────────────────────────────────────
router.post('/registr', register)

module.exports = router
