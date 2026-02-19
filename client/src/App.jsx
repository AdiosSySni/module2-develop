import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { useStudentAuth } from './contexts/StudentAuthContext'
import PrivateRoute from './components/PrivateRoute'
import StudentPrivateRoute from './components/StudentPrivateRoute'
import UnifiedLoginPage        from './pages/UnifiedLoginPage'
import UnifiedRegisterPage     from './pages/UnifiedRegisterPage'
import CoursesPage             from './pages/CoursesPage'
import CourseFormPage          from './pages/CourseFormPage'
import CourseDetailPage        from './pages/CourseDetailPage'
import LessonFormPage          from './pages/LessonFormPage'
import StudentsPage            from './pages/StudentsPage'
import CertificatePage         from './pages/CertificatePage'
import StudentCoursesPage      from './pages/student/StudentCoursesPage'
import StudentCourseDetailPage from './pages/student/StudentCourseDetailPage'
import PaymentPage             from './pages/student/PaymentPage'
import CabinetPage             from './pages/student/CabinetPage'

export default function App() {
  const { isAuth: isAdmin } = useAuth()
  const { isAuth: isStudent } = useStudentAuth()

  return (
    <Routes>
      {/* ─── Public routes ──────────────────────────────────────────────────── */}
      <Route
        path="/login"
        element={
          isAdmin   ? <Navigate to="/admin/courses"   replace /> :
          isStudent ? <Navigate to="/student/courses" replace /> :
          <UnifiedLoginPage />
        }
      />
      <Route
        path="/register"
        element={
          isStudent ? <Navigate to="/student/courses" replace /> :
          <UnifiedRegisterPage />
        }
      />

      {/* ─── Admin routes ───────────────────────────────────────────────────── */}
      <Route path="/admin/courses"         element={<PrivateRoute><CoursesPage /></PrivateRoute>} />
      <Route path="/admin/courses/create"  element={<PrivateRoute><CourseFormPage /></PrivateRoute>} />
      <Route path="/admin/courses/:id"     element={<PrivateRoute><CourseDetailPage /></PrivateRoute>} />
      <Route path="/admin/courses/:id/edit" element={<PrivateRoute><CourseFormPage /></PrivateRoute>} />
      <Route path="/admin/courses/:id/lessons/create" element={<PrivateRoute><LessonFormPage /></PrivateRoute>} />
      <Route path="/admin/courses/:id/lessons/:lessonId/edit" element={<PrivateRoute><LessonFormPage /></PrivateRoute>} />
      <Route path="/admin/students"        element={<PrivateRoute><StudentsPage /></PrivateRoute>} />
      <Route path="/admin/students/:studentId/certificate" element={<PrivateRoute><CertificatePage /></PrivateRoute>} />

      {/* ─── Student routes ─────────────────────────────────────────────────── */}
      <Route path="/student/courses"     element={<StudentPrivateRoute><StudentCoursesPage /></StudentPrivateRoute>} />
      <Route path="/student/courses/:id" element={<StudentPrivateRoute><StudentCourseDetailPage /></StudentPrivateRoute>} />
      <Route path="/student/payment"     element={<StudentPrivateRoute><PaymentPage /></StudentPrivateRoute>} />
      <Route path="/student/cabinet"     element={<StudentPrivateRoute><CabinetPage /></StudentPrivateRoute>} />

      {/* ─── Catch-all ──────────────────────────────────────────────────────── */}
      <Route
        path="*"
        element={
          isAdmin   ? <Navigate to="/admin/courses"   replace /> :
          isStudent ? <Navigate to="/student/courses" replace /> :
          <Navigate to="/login" replace />
        }
      />
    </Routes>
  )
}
