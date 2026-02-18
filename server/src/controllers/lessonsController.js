const prisma = require('../db')

const SUPERTUBE_URL_REGEX = /^https:\/\/super-tube\.cc\/video\/v\d+$/

function validateLesson(body) {
  const errors = {}
  const { title, content, video_url, duration } = body

  if (!title) {
    errors.title = ['Поле title обязательно']
  } else if (title.length > 50) {
    errors.title = ['Поле title не должно превышать 50 символов']
  }

  if (!content) {
    errors.content = ['Поле content обязательно']
  }

  if (video_url && !SUPERTUBE_URL_REGEX.test(video_url)) {
    errors.video_url = ['URL должен быть в формате https://super-tube.cc/video/vNNNNNN']
  }

  const durationNumber = parseInt(duration)
  if (!duration && duration !== 0) {
    errors.duration = ['Поле duration обязательно']
  } else if (isNaN(durationNumber) || durationNumber < 1 || durationNumber > 4) {
    errors.duration = ['Продолжительность урока должна быть от 1 до 4 часов']
  }

  return errors
}

function formatLesson(lesson) {
  return {
    id: lesson.id,
    course_id: lesson.courseId,
    title: lesson.title,
    content: lesson.content,
    video_url: lesson.videoUrl,
    duration: lesson.duration,
    position: lesson.position,
    created_at: lesson.createdAt,
    updated_at: lesson.updatedAt,
  }
}

async function getLessonsForCourse(req, res, next) {
  try {
    const courseId = parseInt(req.params.id)
    const course = await prisma.course.findUnique({ where: { id: courseId } })
    if (!course) return res.status(404).json({ message: 'Курс не найден' })

    const lessons = await prisma.lesson.findMany({
      where: { courseId },
      orderBy: { position: 'asc' },
    })
    res.json(lessons.map(formatLesson))
  } catch (err) {
    next(err)
  }
}

async function createLesson(req, res, next) {
  try {
    const courseId = parseInt(req.params.id)
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { _count: { select: { lessons: true } } },
    })
    if (!course) return res.status(404).json({ message: 'Курс не найден' })

    if (course._count.lessons >= 5) {
      return res.status(422).json({
        message: 'Курс не может содержать более 5 уроков',
        errors: {},
      })
    }

    const errors = validateLesson(req.body)
    if (Object.keys(errors).length) {
      return res.status(422).json({ message: 'Ошибка валидации', errors })
    }

    const lastLesson = await prisma.lesson.findFirst({
      where: { courseId },
      orderBy: { position: 'desc' },
    })
    const position = lastLesson ? lastLesson.position + 1 : 1

    const { title, content, video_url, duration } = req.body
    const lesson = await prisma.lesson.create({
      data: {
        courseId,
        title,
        content,
        videoUrl: video_url || null,
        duration: parseInt(duration),
        position,
      },
    })
    res.status(201).json(formatLesson(lesson))
  } catch (err) {
    next(err)
  }
}

async function getLesson(req, res, next) {
  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: parseInt(req.params.id) },
    })
    if (!lesson) return res.status(404).json({ message: 'Урок не найден' })
    res.json(formatLesson(lesson))
  } catch (err) {
    next(err)
  }
}

async function updateLesson(req, res, next) {
  try {
    const id = parseInt(req.params.id)
    const existingLesson = await prisma.lesson.findUnique({ where: { id } })
    if (!existingLesson) return res.status(404).json({ message: 'Урок не найден' })

    const errors = validateLesson(req.body)
    if (Object.keys(errors).length) {
      return res.status(422).json({ message: 'Ошибка валидации', errors })
    }

    const { title, content, video_url, duration } = req.body
    const lesson = await prisma.lesson.update({
      where: { id },
      data: {
        title,
        content,
        videoUrl: video_url || null,
        duration: parseInt(duration),
      },
    })
    res.json(formatLesson(lesson))
  } catch (err) {
    next(err)
  }
}

async function deleteLesson(req, res, next) {
  try {
    const id = parseInt(req.params.id)
    const lesson = await prisma.lesson.findUnique({ where: { id } })
    if (!lesson) return res.status(404).json({ message: 'Урок не найден' })

    // Check no active orders exist for this lesson's course
    const activeOrdersCount = await prisma.orderPay.count({
      where: { courseId: lesson.courseId },
    })
    if (activeOrdersCount > 0) {
      return res.status(422).json({
        message: 'Невозможно удалить урок: есть активные записи студентов на курс',
      })
    }

    await prisma.lesson.delete({ where: { id } })
    res.json({ message: 'Урок удалён' })
  } catch (err) {
    next(err)
  }
}

module.exports = { getLessonsForCourse, createLesson, getLesson, updateLesson, deleteLesson }
