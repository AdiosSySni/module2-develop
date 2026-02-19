import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getCourse, createCourse, updateCourse } from '../api/client'
import Layout from '../components/Layout'
import FormField from '../components/FormField'

const INITIAL_FORM_STATE = {
  title: '',
  description: '',
  duration: '',
  price: '',
  start_date: '',
  end_date: '',
}

export default function CourseFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const fileRef = useRef(null)

  const [form, setForm] = useState(INITIAL_FORM_STATE)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)
  const [preview, setPreview] = useState(null)
  const [existingCover, setExistingCover] = useState(null)

  useEffect(() => {
    if (!isEdit) return
    getCourse(id)
      .then((response) => {
        const courseData = response.data
        setForm({
          title: courseData.title || '',
          description: courseData.description || '',
          duration: courseData.duration || '',
          price: courseData.price || '',
          start_date: courseData.start_date || '',
          end_date: courseData.end_date || '',
        })
        setExistingCover(courseData.cover_url || null)
      })
      .catch(() => navigate('/admin/courses'))
      .finally(() => setFetching(false))
  }, [id, isEdit, navigate])

  const handleInputChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' })
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setPreview(URL.createObjectURL(file))
    if (errors.cover) setErrors({ ...errors, cover: '' })
  }

  const validate = () => {
    const validationErrors = {}
    if (!form.title) validationErrors.title = 'Название обязательно'
    else if (form.title.length > 30) validationErrors.title = 'Максимум 30 символов'
    if (form.description && form.description.length > 100)
      validationErrors.description = 'Максимум 100 символов'
    if (!form.duration) validationErrors.duration = 'Длительность обязательна'
    else if (!Number.isInteger(Number(form.duration)) || Number(form.duration) > 10)
      validationErrors.duration = 'Целое число не более 10'
    if (!form.price) validationErrors.price = 'Цена обязательна'
    else if (!/^\d+\.\d{2}$/.test(form.price) || Number(form.price) < 100)
      validationErrors.price = 'Формат: хх.хх, минимум 100'
    if (!form.start_date) validationErrors.start_date = 'Дата начала обязательна'
    else if (!/^\d{2}-\d{2}-\d{4}$/.test(form.start_date))
      validationErrors.start_date = 'Формат: дд-мм-гггг'
    if (!form.end_date) validationErrors.end_date = 'Дата окончания обязательна'
    else if (!/^\d{2}-\d{2}-\d{4}$/.test(form.end_date))
      validationErrors.end_date = 'Формат: дд-мм-гггг'
    if (!isEdit && !fileRef.current?.files[0])
      validationErrors.cover = 'Обложка обязательна при создании'
    return validationErrors
  }

  const applyServerErrors = (responseData) => {
    if (responseData?.errors) {
      setErrors(Object.fromEntries(
        Object.entries(responseData.errors).map(([key, value]) => [
          key,
          Array.isArray(value) ? value[0] : value,
        ])
      ))
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length) { setErrors(validationErrors); return }

    const formData = new FormData()
    Object.entries(form).forEach(([key, value]) => value !== '' && formData.append(key, value))
    if (fileRef.current?.files[0]) formData.append('cover', fileRef.current.files[0])

    setLoading(true)
    try {
      if (isEdit) {
        await updateCourse(id, formData)
      } else {
        await createCourse(formData)
      }
      navigate('/admin/courses')
    } catch (err) {
      if (err.response?.status === 422) {
        applyServerErrors(err.response.data)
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
        <h1 className="page-title">{isEdit ? 'Редактировать курс' : 'Создать курс'}</h1>
        <button className="btn btn-secondary" onClick={() => navigate('/courses')}>
          ← Назад
        </button>
      </div>

      <div className="card">
        <form onSubmit={submit} noValidate encType="multipart/form-data">
          <div className="form-grid">
            <FormField label="Название курса" error={errors.title} required>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleInputChange}
                maxLength={30}
                className={`input ${errors.title ? 'input-error' : ''}`}
                placeholder="Название (макс. 30 символов)"
              />
            </FormField>

            <FormField label="Описание" error={errors.description}>
              <textarea
                name="description"
                value={form.description}
                onChange={handleInputChange}
                maxLength={100}
                rows={3}
                className={`input textarea ${errors.description ? 'input-error' : ''}`}
                placeholder="Описание курса (макс. 100 символов)"
              />
            </FormField>

            <div className="form-row">
              <FormField label="Длительность (часов)" error={errors.duration} required>
                <input
                  type="number"
                  name="duration"
                  value={form.duration}
                  onChange={handleInputChange}
                  min={1}
                  max={10}
                  className={`input ${errors.duration ? 'input-error' : ''}`}
                  placeholder="1 – 10"
                />
              </FormField>

              <FormField label="Цена (₽)" error={errors.price} required>
                <input
                  type="text"
                  name="price"
                  value={form.price}
                  onChange={handleInputChange}
                  className={`input ${errors.price ? 'input-error' : ''}`}
                  placeholder="100.00"
                />
              </FormField>
            </div>

            <div className="form-row">
              <FormField label="Дата начала" error={errors.start_date} required>
                <input
                  type="text"
                  name="start_date"
                  value={form.start_date}
                  onChange={handleInputChange}
                  className={`input ${errors.start_date ? 'input-error' : ''}`}
                  placeholder="дд-мм-гггг"
                />
              </FormField>

              <FormField label="Дата окончания" error={errors.end_date} required>
                <input
                  type="text"
                  name="end_date"
                  value={form.end_date}
                  onChange={handleInputChange}
                  className={`input ${errors.end_date ? 'input-error' : ''}`}
                  placeholder="дд-мм-гггг"
                />
              </FormField>
            </div>

            <FormField
              label="Обложка курса (JPG, макс. 2 МБ)"
              error={errors.cover}
              required={!isEdit}
            >
              <div className="file-upload-area">
                {(preview || existingCover) && (
                  <img
                    src={preview || existingCover}
                    alt="Превью"
                    className="cover-preview"
                  />
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/jpg"
                  onChange={handleFileChange}
                  className={`input ${errors.cover ? 'input-error' : ''}`}
                />
                <p className="file-hint">
                  Формат: JPG/JPEG · Макс. размер: 2000 КБ<br />
                  Миниатюра автоматически конвертируется до 300×300 пикселей
                </p>
              </div>
            </FormField>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/courses')}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Сохранение...' : isEdit ? 'Сохранить изменения' : 'Создать курс'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  )
}
