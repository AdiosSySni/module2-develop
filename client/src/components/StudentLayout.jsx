import { NavLink, useNavigate } from 'react-router-dom'
import { useStudentAuth } from '../contexts/StudentAuthContext'

export default function StudentLayout({ children }) {
  const { logout } = useStudentAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/student/login')
  }

  return (
    <div className="student-layout">
      <header className="student-navbar">
        <div className="student-navbar-brand">
          <span>🎓</span> EduCourse
        </div>
        <nav className="student-navbar-nav">
          <NavLink
            to="/student/courses"
            className={({ isActive }) => `student-nav-link ${isActive ? 'active' : ''}`}
          >
            Каталог курсов
          </NavLink>
          <NavLink
            to="/student/cabinet"
            className={({ isActive }) => `student-nav-link ${isActive ? 'active' : ''}`}
          >
            Мои курсы
          </NavLink>
        </nav>
        <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
          Выйти
        </button>
      </header>
      <main className="student-main">
        {children}
      </main>
    </div>
  )
}
