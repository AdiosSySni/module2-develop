import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useStudentAuth } from '../contexts/StudentAuthContext'
import { unifiedLogin } from '../api/client'
import FormField from '../components/FormField'

export default function UnifiedLoginPage() {
  const { loginWithToken: setAdminToken } = useAuth()
  const { loginWithToken: setStudentToken } = useStudentAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' })
  }

  const validate = () => {
    const errs = {}
    if (!form.email) errs.email = 'Поле обязательно'
    if (!form.password) errs.password = 'Поле обязательно'
    return errs
  }

  const submit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    setErrors({})
    try {
      const res = await unifiedLogin({ email: form.email, password: form.password })
      const { token, role } = res.data
      if (role === 'admin') {
        setAdminToken(token)
        navigate('/admin/courses', { replace: true })
      } else {
        setStudentToken(token)
        navigate('/student/courses', { replace: true })
      }
    } catch (err) {
      const data = err.response?.data
      if (err.response?.status === 422 && data?.errors) {
        setErrors(Object.fromEntries(
          Object.entries(data.errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
        ))
      } else {
        setErrors({ email: data?.message || 'Неверный email или пароль' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <span className="login-logo">🎓</span>
          <h1 className="login-title">EduCourse</h1>
          <p className="login-subtitle">Войдите в аккаунт</p>
        </div>

        <form onSubmit={submit} noValidate>
          <FormField label="Email" error={errors.email} required>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className={`input ${errors.email ? 'input-error' : ''}`}
              placeholder="user@example.com"
              autoComplete="email"
            />
          </FormField>

          <FormField label="Пароль" error={errors.password} required>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className={`input ${errors.password ? 'input-error' : ''}`}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </FormField>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
          Нет аккаунта?{' '}
          <Link to="/register">Зарегистрироваться</Link>
        </p>
      </div>
    </div>
  )
}
