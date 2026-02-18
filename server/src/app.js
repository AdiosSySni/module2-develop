require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')

const authRouter = require('./routes/auth')
const coursesRouter = require('./routes/courses')
const lessonsRouter = require('./routes/lessons')
const enrollmentsRouter = require('./routes/enrollments')
const studentsRouter = require('./routes/students')
const userRouter = require('./routes/user')
const { errorHandler } = require('./middleware/errorHandler')

const app = express()

// Ensure uploads dir exists
const uploadsDir = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Static uploads
app.use('/school-api/uploads', express.static(uploadsDir))

// ─── Auth routes (admin login + user register/login) ─────────────────────────
// Mounted at /school-api so paths resolve to:
//   POST /school-api/admin/login    — admin login
//   POST /school-api/registr        — user registration
//   POST /school-api/auth           — user login
app.use('/school-api', authRouter)

// ─── Admin routes ─────────────────────────────────────────────────────────────
app.use('/school-api/admin', coursesRouter)
app.use('/school-api/admin', lessonsRouter)
app.use('/school-api/admin', enrollmentsRouter)
app.use('/school-api/admin', studentsRouter)

// ─── User (student) REST API routes ──────────────────────────────────────────
// GET  /school-api/courses
// GET  /school-api/courses/:id
// POST /school-api/courses/:id/buy
// GET  /school-api/orders
// DELETE /school-api/orders/:id
// POST /school-api/payment-webhook
// POST /school-api/check-sertificate
app.use('/school-api', userRouter)

app.use(errorHandler)

module.exports = app
