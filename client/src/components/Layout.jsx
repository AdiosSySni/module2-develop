import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Layout({ children }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">🎓</span>
          <span className="brand-name">EduCourse</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/admin/courses" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">📚</span>
            Курсы
          </NavLink>
          <NavLink to="/admin/students" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">👥</span>
            Студенты и записи
          </NavLink>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          <span>↩</span> Выйти
        </button>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  )
}
