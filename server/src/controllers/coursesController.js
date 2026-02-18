const path = require('path')
const fs = require('fs')
const prisma = require('../db')

const PER_PAGE = 5

function validateCourse(body, file, isUpdate = false) {
  const errors = {}
  const { title, description, duration, price, start_date, end_date } = body

  if (!title) {
    errors.title = ['Поле title обязательно']
  } else if (title.length > 30) {
    errors.title = ['Поле title не должно превышать 30 символов']
  }

  if (description && description.length > 100) {
    errors.description = ['Поле description не должно превышать 100 символов']
  }

  const durationNumber = parseInt(duration)
  if (!duration && duration !== 0) {
    errors.duration = ['Поле duration обязательно']
  } else if (isNaN(durationNumber) || durationNumber < 1 || durationNumber > 10) {
    errors.duration = ['Продолжительность должна быть числом от 1 до 10']
  }

  if (!price) {
    errors.price = ['Поле price обязательно']
  } else if (!/^\d+\.\d{2}$/.test(String(price))) {
    errors.price = ['Формат цены: число с двумя знаками после точки (например 150.00)']
  } else if (parseFloat(price) < 100) {
    errors.price = ['Цена должна быть не менее 100.00']
  }

  if (!start_date) {
    errors.start_date = ['Поле start_date обязательно']
  } else if (!/^\d{2}-\d{2}-\d{4}$/.test(start_date)) {
    errors.start_date = ['Формат даты: дд-мм-гггг']
  }

  if (!end_date) {
    errors.end_date = ['Поле end_date обязательно']
  } else if (!/^\d{2}-\d{2}-\d{4}$/.test(end_date)) {
    errors.end_date = ['Формат даты: дд-мм-гггг']
  }

  if (!isUpdate && !file) {
    errors.cover = ['Обложка курса обязательна']
  }

  return errors
}

function formatCourse(course) {
  const courseObject = {
    id: course.id,
    title: course.title,
    description: course.description,
    duration: course.duration,
    price: parseFloat(course.price).toFixed(2),
    start_date: course.startDate,
    end_date: course.endDate,
    cover_url: course.cover ? `/school-api/uploads/${course.cover}` : null,
    created_at: course.createdAt,
    updated_at: course.updatedAt,
  }
  if (course.lessons) courseObject.lessons = course.lessons.map(formatLesson)
  if (course._count !== undefined) courseObject.lessons_count = course._count.lessons
  return courseObject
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

async function list(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const total = await prisma.course.count()
    const courses = await prisma.course.findMany({
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      orderBy: { id: 'desc' },
      include: { _count: { select: { lessons: true } } },
    })
    res.json({
      data: courses.map(formatCourse),
      meta: {
        current_page: page,
        last_page: Math.ceil(total / PER_PAGE) || 1,
        per_page: PER_PAGE,
        total,
      },
    })
  } catch (err) {
    next(err)
  }
}

async function show(req, res, next) {
  try {
    const course = await prisma.course.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { lessons: { orderBy: { position: 'asc' } } },
    })
    if (!course) return res.status(404).json({ message: 'Курс не найден' })
    res.json(formatCourse(course))
  } catch (err) {
    next(err)
  }
}

async function create(req, res, next) {
  try {
    const errors = validateCourse(req.body, req.file, false)
    if (Object.keys(errors).length) {
      if (req.file) fs.unlinkSync(req.file.path)
      return res.status(422).json({ message: 'Ошибка валидации', errors })
    }

    const { title, description, duration, price, start_date, end_date } = req.body
    const course = await prisma.course.create({
      data: {
        title,
        description: description || null,
        duration: parseInt(duration),
        price: parseFloat(price),
        startDate: start_date,
        endDate: end_date,
        cover: req.file ? req.file.filename : null,
      },
    })
    res.status(201).json(formatCourse(course))
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path)
    next(err)
  }
}

async function update(req, res, next) {
  try {
    const id = parseInt(req.params.id)
    const existingCourse = await prisma.course.findUnique({ where: { id } })
    if (!existingCourse) {
      if (req.file) fs.unlinkSync(req.file.path)
      return res.status(404).json({ message: 'Курс не найден' })
    }

    const errors = validateCourse(req.body, req.file, true)
    if (Object.keys(errors).length) {
      if (req.file) fs.unlinkSync(req.file.path)
      return res.status(422).json({ message: 'Ошибка валидации', errors })
    }

    const { title, description, duration, price, start_date, end_date } = req.body
    let coverFilename = existingCourse.cover

    if (req.file) {
      if (existingCourse.cover) {
        const existingCoverPath = path.join(__dirname, '../../uploads', existingCourse.cover)
        if (fs.existsSync(existingCoverPath)) fs.unlinkSync(existingCoverPath)
      }
      coverFilename = req.file.filename
    }

    const course = await prisma.course.update({
      where: { id },
      data: {
        title,
        description: description || null,
        duration: parseInt(duration),
        price: parseFloat(price),
        startDate: start_date,
        endDate: end_date,
        cover: coverFilename,
      },
    })
    res.json(formatCourse(course))
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path)
    next(err)
  }
}

async function destroy(req, res, next) {
  try {
    const id = parseInt(req.params.id)
    const course = await prisma.course.findUnique({
      where: { id },
      include: { _count: { select: { orders: true } } },
    })
    if (!course) return res.status(404).json({ message: 'Курс не найден' })

    if (course._count.orders > 0) {
      return res.status(422).json({
        message: 'Невозможно удалить курс: есть записанные пользователи',
      })
    }

    if (course.cover) {
      const coverFilePath = path.join(__dirname, '../../uploads', course.cover)
      if (fs.existsSync(coverFilePath)) fs.unlinkSync(coverFilePath)
    }

    await prisma.course.delete({ where: { id } })
    res.json({ message: 'Курс удалён' })
  } catch (err) {
    next(err)
  }
}

module.exports = { list, show, create, update, destroy }
