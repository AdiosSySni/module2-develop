const { Router } = require('express')
const { authenticate } = require('../middleware/auth')
const { getLesson, updateLesson, deleteLesson } = require('../controllers/lessonsController')

const router = Router()

router.get('/lessons/:id', authenticate, getLesson)
router.put('/lessons/:id', authenticate, updateLesson)
router.delete('/lessons/:id', authenticate, deleteLesson)

module.exports = router
