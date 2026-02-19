const { Router } = require('express')
const { authenticate } = require('../middleware/auth')
const { list } = require('../controllers/enrollmentsController')

const router = Router()

router.get('/orders', authenticate, list)

module.exports = router
