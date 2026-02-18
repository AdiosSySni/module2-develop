const { Router } = require('express')
const multer = require('multer')
const path = require('path')
const { v4: uuidv4 } = require('uuid')
const { authenticate } = require('../middleware/auth')
const { list, show, create, update, destroy } = require('../controllers/coursesController')
const { getLessonsForCourse, createLesson } = require('../controllers/lessonsController')

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'))
  },
  filename: (req, file, cb) => {
    cb(null, `mpic_${uuidv4()}.jpg`)
  },
})

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'image/jpeg') {
      cb(null, true)
    } else {
      const err = new Error('Только JPG файлы')
      err.code = 'INVALID_FILE_TYPE'
      cb(err, false)
    }
  },
  limits: { fileSize: 2 * 1024 * 1024 },
})

const router = Router()

router.get('/courses', authenticate, list)
router.post('/courses', authenticate, upload.single('cover'), create)
router.get('/courses/:id', authenticate, show)
// POST /courses/:id handles _method=PUT from FormData (used for course update with file upload)
router.post('/courses/:id', authenticate, upload.single('cover'), update)
router.delete('/courses/:id', authenticate, destroy)

router.get('/courses/:id/lessons', authenticate, getLessonsForCourse)
router.post('/courses/:id/lessons', authenticate, createLesson)

module.exports = router
