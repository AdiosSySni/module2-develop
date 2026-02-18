import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { StudentAuthProvider } from './contexts/StudentAuthContext'
import PrivateRoute from './components/PrivateRoute'
import StudentPrivateRoute from './components/StudentPrivateRoute'
import LoginPage        from './pages/LoginPage'
import CoursesPage      from './pages/CoursesPage'
import CourseFormPage   from './pages/CourseFormPage'
import CourseDetailPage from './pages/CourseDetailPage'
import LessonFormPage   from './pages/LessonFormPage'
import StudentsPage     from './pages/StudentsPage'
import CertificatePage  from './pages/CertificatePage'
import RegisterPage              from './pages/student/RegisterPage'
import StudentLoginPage          from './pages/student/StudentLoginPage'
import StudentCoursesPage        from './pages/student/StudentCoursesPage'
import StudentCourseDetailPage   from './pages/student/StudentCourseDetailPage'
import PaymentPage               from './pages/student/PaymentPage'
import CabinetPage               from './pages/student/CabinetPage'

export default function App() {
  const { isAuth } = useAuth()

  return (
    <Routes>
      {/* ─── Admin routes ─────────────────────────────────────────────────── */}
      <Route path="/login" element={isAuth ? <Navigate to="/courses" replace /> : <LoginPage />} />

      <Route path="/courses" element={<PrivateRoute><CoursesPage /></PrivateRoute>} />
      <Route path="/courses/create" element={<PrivateRoute><CourseFormPage /></PrivateRoute>} />
      <Route path="/courses/:id" element={<PrivateRoute><CourseDetailPage /></PrivateRoute>} />
      <Route path="/courses/:id/edit" element={<PrivateRoute><CourseFormPage /></PrivateRoute>} />
      <Route path="/courses/:id/lessons/create" element={<PrivateRoute><LessonFormPage /></PrivateRoute>} />
      <Route path="/courses/:id/lessons/:lessonId/edit" element={<PrivateRoute><LessonFormPage /></PrivateRoute>} />

      <Route path="/students" element={<PrivateRoute><StudentsPage /></PrivateRoute>} />
      <Route path="/students/:studentId/certificate" element={<PrivateRoute><CertificatePage /></PrivateRoute>} />

      {/* ─── Student routes ───────────────────────────────────────────────── */}
      <Route path="/student/*" element={
        <StudentAuthProvider>
          <Routes>
            <Route path="register" element={<RegisterPage />} />
            <Route path="login"    element={<StudentLoginPage />} />
            <Route path="courses"  element={<StudentPrivateRoute><StudentCoursesPage /></StudentPrivateRoute>} />
            <Route path="courses/:id" element={<StudentPrivateRoute><StudentCourseDetailPage /></StudentPrivateRoute>} />
            <Route path="payment"  element={<StudentPrivateRoute><PaymentPage /></StudentPrivateRoute>} />
            <Route path="cabinet"  element={<StudentPrivateRoute><CabinetPage /></StudentPrivateRoute>} />
            <Route path="*"        element={<Navigate to="courses" replace />} />
          </Routes>
        </StudentAuthProvider>
      } />

      <Route path="*" element={<Navigate to={isAuth ? '/courses' : '/login'} replace />} />
    </Routes>
  )
}
