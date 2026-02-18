import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import FormField from '../components/FormField'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleInputChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const validationErrors = {}
    if (!form.email) validationErrors.email = 'Поле обязательно для заполнения'
    if (!form.password) validationErrors.password = 'Поле обязательно для заполнения'
    return validationErrors
  }

  const submit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length) { setErrors(validationErrors); return }

    setLoading(true)
    setErrors({})
    setServerError('')

    try {
      await login(form.email, form.password)
      navigate('/courses', { replace: true })
    } catch (err) {
      const responseData = err.response?.data
      if (err.response?.status === 422 && responseData?.errors) {
        setErrors(Object.fromEntries(
          Object.entries(responseData.errors).map(([key, value]) => [
            key,
            Array.isArray(value) ? value[0] : value,
          ])
        ))
      } else {
        setServerError(responseData?.message || 'Неверный email или пароль')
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
          <p className="login-subtitle">Вход в административную панель</p>
        </div>

        <form onSubmit={submit} noValidate>
          {serverError && (
            <div className="alert alert-error">{serverError}</div>
          )}

          <FormField label="Email" error={errors.email} required>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleInputChange}
              className={`input ${errors.email ? 'input-error' : ''}`}
              placeholder="admin@edu.com"
              autoComplete="email"
            />
          </FormField>

          <FormField label="Пароль" error={errors.password} required>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleInputChange}
              className={`input ${errors.password ? 'input-error' : ''}`}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </FormField>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>
      </div>
    </div>
  )
}
