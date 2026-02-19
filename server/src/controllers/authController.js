const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const prisma = require('../db')

// ─── Admin login ──────────────────────────────────────────────────────────────
async function login(req, res, next) {
  try {
    const { email, password } = req.body
    const errors = {}

    if (!email) errors.email = ['Поле email обязательно']
    if (!password) errors.password = ['Поле password обязательно']
    if (Object.keys(errors).length) {
      return res.status(422).json({ message: 'Ошибка валидации', errors })
    }

    const admin = await prisma.admin.findUnique({ where: { email } })
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(422).json({
        message: 'Ошибка валидации',
        errors: { email: ['Неверный email или пароль'] },
      })
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    )

    res.json({ token })
  } catch (err) {
    next(err)
  }
}

// ─── User registration ────────────────────────────────────────────────────────
// POST /registr
// Body: { email, password }
// Validation:
//   email — required, valid format, unique
//   password — required, min 3 chars, at least one uppercase, lowercase, digit, special (_#!%)
async function register(req, res, next) {
  try {
    const { email, password } = req.body
    const errors = {}

    if (!email) {
      errors.email = ['Email обязателен']
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = ['Некорректный формат email']
    } else {
      const existingUser = await prisma.user.findUnique({ where: { email } })
      if (existingUser) errors.email = ['Email уже занят']
    }

    if (!password) {
      errors.password = ['Пароль обязателен']
    } else if (password.length < 3) {
      errors.password = ['Пароль должен содержать минимум 3 символа']
    } else if (
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password) ||
      !/[_#!%]/.test(password)
    ) {
      errors.password = [
        'Пароль должен содержать минимум одну заглавную и строчную букву, цифру и спецсимвол (_#!%)',
      ]
    }

    if (Object.keys(errors).length) {
      return res.status(422).json({ message: 'Invalid fields', errors })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    await prisma.user.create({ data: { email, password: passwordHash } })

    res.status(201).json({ success: true })
  } catch (err) {
    next(err)
  }
}

// ─── User login ───────────────────────────────────────────────────────────────
// POST /auth
// Body: { email, password }
async function userLogin(req, res, next) {
  try {
    const { email, password } = req.body
    const errors = {}

    if (!email) errors.email = ['Email обязателен']
    if (!password) errors.password = ['Пароль обязателен']
    if (Object.keys(errors).length) {
      return res.status(422).json({ message: 'Invalid data', errors })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(422).json({
        message: 'Invalid data',
        errors: { email: ['Invalid data'] },
      })
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    )

    res.json({ token })
  } catch (err) {
    next(err)
  }
}

// ─── Unified login ────────────────────────────────────────────────────────────
// POST /auth — tries admin first, then user; returns { token, role: 'admin'|'user' }
async function unifiedLogin(req, res, next) {
  try {
    const { email, password } = req.body
    const errors = {}

    if (!email) errors.email = ['Email обязателен']
    if (!password) errors.password = ['Пароль обязателен']
    if (Object.keys(errors).length) {
      return res.status(422).json({ message: 'Ошибка валидации', errors })
    }

    // Try admin first
    const admin = await prisma.admin.findUnique({ where: { email } })
    if (admin && (await bcrypt.compare(password, admin.password))) {
      const token = jwt.sign(
        { id: admin.id, email: admin.email },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      )
      return res.json({ token, role: 'admin' })
    }

    // Try user
    const user = await prisma.user.findUnique({ where: { email } })
    if (user && (await bcrypt.compare(password, user.password))) {
      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      )
      return res.json({ token, role: 'user' })
    }

    return res.status(422).json({
      message: 'Ошибка валидации',
      errors: { email: ['Неверный email или пароль'] },
    })
  } catch (err) {
    next(err)
  }
}

module.exports = { login, register, userLogin, unifiedLogin }
