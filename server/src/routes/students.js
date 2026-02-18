const { Router } = require('express')
const { authenticate } = require('../middleware/auth')
const { getCertificate } = require('../controllers/studentsController')

const router = Router()

router.get('/students/:studentId/certificate', authenticate, getCertificate)

module.exports = router
