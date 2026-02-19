import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getLesson, createLesson, updateLesson } from '../api/client'
import Layout from '../components/Layout'
import FormField from '../components/FormField'

const SUPERTUBE_URL_REGEX = /^https:\/\/super-tube\.cc\/video\/v\d+$/

const INITIAL_FORM_STATE = { title: '', content: '', video_url: '', duration: '' }

export default function LessonFormPage() {
  const { id: courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const isEdit = !!lessonId

  const [form, setForm] = useState(INITIAL_FORM_STATE)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)

  useEffect(() => {
    if (!isEdit) return
    getLesson(lessonId)
      .then((response) => {
        const lessonData = response.data
        setForm({
          title: lessonData.title || '',
          content: lessonData.content || '',
          video_url: lessonData.video_url || '',
          duration: lessonData.duration || '',
        })
      })
      .catch(() => navigate(`/admin/courses/${courseId}`))
      .finally(() => setFetching(false))
  }, [lessonId, isEdit, courseId, navigate])

  const handleInputChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' })
  }

  const validate = () => {
    const validationErrors = {}
    if (!form.title) validationErrors.title = 'Заголовок обязателен'
    else if (form.title.length > 50) validationErrors.title = 'Максимум 50 символов'
    if (!form.content) validationErrors.content = 'Содержание обязательно'
    if (form.video_url && !SUPERTUBE_URL_REGEX.test(form.video_url))
      validationErrors.video_url = 'Формат: https://super-tube.cc/video/v23189'
    if (!form.duration) validationErrors.duration = 'Длительность обязательна'
    else if (!Number.isInteger(Number(form.duration)) || Number(form.duration) < 1 || Number(form.duration) > 4)
      validationErrors.duration = 'Целое число от 1 до 4'
    return validationErrors
  }

  const submit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length) { setErrors(validationErrors); return }

    const payload = {
      title: form.title,
      content: form.content,
      duration: Number(form.duration),
      ...(form.video_url ? { video_url: form.video_url } : {}),
    }

    setLoading(true)
    try {
      if (isEdit) {
        await updateLesson(lessonId, payload)
      } else {
        await createLesson(courseId, payload)
      }
      navigate(`/admin/courses/${courseId}`)
    } catch (err) {
      if (err.response?.status === 422) {
        const responseData = err.response.data
        if (responseData?.errors) {
          setErrors(Object.fromEntries(
            Object.entries(responseData.errors).map(([key, value]) => [
              key,
              Array.isArray(value) ? value[0] : value,
            ])
          ))
        }
      } else {
        alert(err.response?.data?.message || 'Произошла ошибка')
      }
    } finally {
      setLoading(false)
    }
  }

  if (fetching) return <Layout><div className="loading">Загрузка...</div></Layout>

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">{isEdit ? 'Редактировать урок' : 'Добавить урок'}</h1>
        <button className="btn btn-secondary" onClick={() => navigate(`/admin/courses/${courseId}`)}>
          ← Назад к курсу
        </button>
      </div>

      <div className="card">
        <form onSubmit={submit} noValidate>
          <FormField label="Заголовок" error={errors.title} required>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleInputChange}
              maxLength={50}
              className={`input ${errors.title ? 'input-error' : ''}`}
              placeholder="Заголовок урока (макс. 50 символов)"
            />
          </FormField>

          <FormField label="Текстовое содержание" error={errors.content} required>
            <textarea
              name="content"
              value={form.content}
              onChange={handleInputChange}
              rows={6}
              className={`input textarea ${errors.content ? 'input-error' : ''}`}
              placeholder="Введите содержание урока..."
            />
          </FormField>

          <FormField label="Видеоссылка SuperTube" error={errors.video_url}>
            <input
              type="url"
              name="video_url"
              value={form.video_url}
              onChange={handleInputChange}
              className={`input ${errors.video_url ? 'input-error' : ''}`}
              placeholder="https://super-tube.cc/video/v23189"
            />
            <span className="field-hint">Необязательно. Формат: https://super-tube.cc/video/v…</span>
          </FormField>

          <FormField label="Длительность (часов)" error={errors.duration} required>
            <input
              type="number"
              name="duration"
              value={form.duration}
              onChange={handleInputChange}
              min={1}
              max={4}
              className={`input input-sm ${errors.duration ? 'input-error' : ''}`}
              placeholder="1 – 4"
            />
          </FormField>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(`/admin/courses/${courseId}`)}
            >
              Отмена
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Сохранение...' : isEdit ? 'Сохранить изменения' : 'Добавить урок'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  )
}
