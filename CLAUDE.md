# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A course management platform with two distinct parts:
- **`server/`** — Express.js REST API with Prisma ORM + MySQL
- **`client/`** — React + Vite admin SPA (no TypeScript)

There are two separate user roles:
- **Admin** — manages courses, lessons, and views enrollments via the SPA at `/edu-courses/admin/`
- **User/Student** — registers, browses courses, buys them via the SPA at `/edu-courses/student/`

---

## Commands

### Server (`cd server`)
```bash
npm run dev          # Start with --watch (auto-reload)
npm run db:push      # Push schema changes to MySQL (npx prisma db push)
npm run db:seed      # Seed admin + 3 demo users + demo course
npm run db:studio    # Open Prisma Studio UI
```

### Client (`cd client`)
```bash
npm run dev          # Vite dev server (port 5173, proxies /school-api → localhost:8000)
npm run build        # Production build
npm run preview      # Preview production build
```

### Full reset (after schema changes)
```bash
cd server && npm run db:push && npm run db:seed
```

---

## Server Architecture

### Entry points
- `src/server.js` — connects Prisma, starts Express on `PORT` (default 8000)
- `src/app.js` — configures middleware and mounts routers
- `src/db.js` — singleton `PrismaClient` instance

### Route mounting in `app.js`
```
/school-api              → authRouter   (/auth unified login, /registr)
/school-api/admin        → coursesRouter, lessonsRouter, enrollmentsRouter, studentsRouter
/school-api              → userRouter   (user REST API)
/school-api/uploads      → static file serving from server/uploads/
```

### Authentication
Two separate middlewares in `src/middleware/auth.js`:
- `authenticate` — validates admin JWT, sets `req.admin`, used by all `/admin/*` routes
- `authenticateUser` — validates user JWT, sets `req.user`, used by user routes

Both return `403 { message: 'Forbidden for you' }` on failure.

### Controllers
| File | Purpose |
|------|---------|
| `authController.js` | `unifiedLogin` (tries admin→user, returns `{ token, role }`), `register` (user) |
| `coursesController.js` | Admin CRUD for courses |
| `lessonsController.js` | Admin CRUD for lessons; deletion blocked if any `OrderPay` exists for the course |
| `enrollmentsController.js` | Admin list of enrollments (uses `orderPay` model, returns `student`-keyed response for client compat) |
| `studentsController.js` | Admin certificate generation per student |
| `userController.js` | Full user REST API (listCourses, getCourseWithLessons, buyCourse, paymentWebhook, getOrders, cancelOrder, checkCertificate) |

### File uploads
Course cover images are handled by `multer` in `routes/courses.js`. Only JPG accepted, max 2 MB, stored as `mpic_<uuid>.jpg` in `server/uploads/`.

---

## Database Schema (Prisma)

Key models in `server/prisma/schema.prisma`:

- **`Admin`** — `{ id, email, password }` — admin panel login only
- **`User`** — `{ id, email unique, name?, password, createdAt }` — student accounts
- **`Course`** — `{ id, title VarChar(50), description Text, duration Int, price Decimal, startDate VarChar(10), endDate VarChar(10), cover String? }` — dates stored as `dd-mm-yyyy` strings
- **`Lesson`** — `{ id, courseId, title, content Text, videoUrl?, position Int }` — ordered lessons
- **`OrderPay`** — `{ id, userId, courseId, paymentStatus StatusPay, enrolledAt }` — replaces old `Enrollment` model
- **`Certificate`** — `{ id, orderId unique, number String unique, issuedAt }` — linked to `OrderPay`

**`StatusPay` enum**: `pending | success | failed`

Course dates are `VarChar(10)` stored as `"dd-mm-yyyy"`. The `parseCourseDate()` helper in `userController.js` converts them to JS `Date` for enrollment date validation.

---

## User REST API Endpoints

All require `Authorization: Bearer <userToken>` except webhook and check-certificate.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/school-api/registr` | Register (password: min 3 chars, uppercase, lowercase, digit, one of `_#!%`) |
| POST | `/school-api/auth` | Unified login → `{ token, role: 'admin'|'user' }` |
| GET | `/school-api/courses` | Paginated list → `{ data, pagination: { total, current, per_page } }` |
| GET | `/school-api/courses/:id` | Course detail with lessons |
| POST | `/school-api/courses/:id/buy` | Enroll → `{ pay_url }` (blocked if course already started) |
| GET | `/school-api/orders` | User's orders |
| DELETE | `/school-api/orders/:id` | Cancel order (418 if already paid) |
| POST | `/school-api/payment-webhook` | `{ order_id, status: "success|failed" }` → 204 |
| POST | `/school-api/check-sertificate` | `{ sertikate_number }` → `{ status: "success|failed" }` |

---

## Client Architecture

React SPA served at base path `/edu-courses/`. Two sections: admin (`/admin/*`) and student (`/student/*`).

- **`src/api/client.js`** — Axios instance for admin. Attaches `admin_token`. On 403 → redirects to `/edu-courses/login`.
- **`src/api/userClient.js`** — Axios instance for students. Attaches `user_token`. On 403 → redirects to `/edu-courses/login`.
- **`src/contexts/AuthContext.jsx`** — Admin auth: `isAuth`, `loginWithToken`, `logout`
- **`src/contexts/StudentAuthContext.jsx`** — Student auth: `isAuth`, `loginWithToken`, `logout`. Both providers are mounted at root level in `main.jsx`.
- **`src/App.jsx`** — Route definitions. Public: `/login`, `/register`. Admin: `/admin/*`. Student: `/student/*`.

### Pages
| Page | Route | Purpose |
|------|-------|---------|
| `UnifiedLoginPage` | `/login` | Single login form for admin + student (role returned by server) |
| `UnifiedRegisterPage` | `/register` | Student registration |
| `CoursesPage` | `/admin/courses` | Paginated course list |
| `CourseFormPage` | `/admin/courses/create`, `/admin/courses/:id/edit` | Create/edit course |
| `CourseDetailPage` | `/admin/courses/:id` | Course info + lesson list |
| `LessonFormPage` | `/admin/courses/:id/lessons/create`, `…/:lessonId/edit` | Create/edit lesson |
| `StudentsPage` | `/admin/students` | Enrollment list with course filter |
| `CertificatePage` | `/admin/students/:studentId/certificate` | Print certificate |
| `StudentCoursesPage` | `/student/courses` | Student course catalog |
| `StudentCourseDetailPage` | `/student/courses/:id` | Course detail + buy button |
| `PaymentPage` | `/student/payment` | Card payment simulation |
| `CabinetPage` | `/student/cabinet` | Student's orders |

### Client proxy
Vite dev server proxies `/school-api/*` → `localhost:8000` so no CORS issues in development.

---

## Environment Variables

**`server/.env`** (from `.env.example`):
```
DATABASE_URL="mysql://root:password@localhost:3306/course_admin"
JWT_SECRET=your-secret
PORT=8000
```

**`client/.env`**:
```
VITE_API_BASE=http://localhost:8000/school-api
VITE_API_PROXY_TARGET=http://localhost:8000
```

---

## Demo Data (seed)

- **Admin**: `admin@example.com` / `admin123`
- **Users**: `ivan@student.com`, `maria@student.com`, `alexey@student.com` — all password `Test#123`
- Demo course with dates `01-09-2026` / `30-11-2026` (future dates so buy endpoint works)

---

## Key Conventions

- Course update uses `POST /courses/:id` with `_method=PUT` in FormData (method override for multipart)
- Admin enrollment/certificate responses use `student` and `student_id` field names (even though DB model is `User`) for client backward compatibility
- Payment status values: `pending`, `success`, `failed` (not `paid`)
- Postman collection at `server/postman/EduCourse.postman_collection.json` covers all endpoints with `adminToken` and `userToken` collection variables
