import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getCourse, getLessons, deleteLesson } from '../api/client'
import Layout from '../components/Layout'

export default function CourseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteLessonId, setDeleteLessonId] = useState(null)

  const loadCourseData = useCallback(async () => {
    try {
      const [courseResponse, lessonsResponse] = await Promise.all([getCourse(id), getLessons(id)])
      setCourse(courseResponse.data)
      setLessons(lessonsResponse.data.data || lessonsResponse.data)
    } catch {
      navigate('/admin/courses')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => { loadCourseData() }, [loadCourseData])

  const confirmDeleteLesson = async () => {
    try {
      await deleteLesson(deleteLessonId)
      setDeleteLessonId(null)
      const lessonsResponse = await getLessons(id)
      setLessons(lessonsResponse.data.data || lessonsResponse.data)
    } catch (err) {
      alert(err.response?.data?.message || 'Не удалось удалить урок')
      setDeleteLessonId(null)
    }
  }

  if (loading) return <Layout><div className="loading">Загрузка...</div></Layout>
  if (!course) return null

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">{course.title}</h1>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/admin/courses')}>
            ← Назад
          </button>
          <button className="btn btn-secondary" onClick={() => navigate(`/admin/courses/${id}/edit`)}>
            Редактировать
          </button>
        </div>
      </div>

      {/* Course Info */}
      <div className="card course-info-grid">
        {course.cover_url && (
          <div className="course-cover-wrap">
            <img src={course.cover_url} alt={course.title} className="course-cover" />
          </div>
        )}
        <div className="course-details">
          <div className="detail-row">
            <span className="detail-label">Описание:</span>
            <span>{course.description || '—'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Длительность:</span>
            <span>{course.duration} ч.</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Цена:</span>
            <span>{parseFloat(course.price).toFixed(2)} ₽</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Дата начала:</span>
            <span>{course.start_date}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Дата окончания:</span>
            <span>{course.end_date}</span>
          </div>
        </div>
      </div>

      {/* Lessons */}
      <div className="section-header">
        <h2 className="section-title">
          Уроки
          <span className="badge">{lessons.length} / 5</span>
        </h2>
        {lessons.length < 5 && (
          <Link to={`/admin/courses/${id}/lessons/create`} className="btn btn-primary">
            + Добавить урок
          </Link>
        )}
      </div>

      {lessons.length === 0 ? (
        <div className="empty-state">
          <p>Уроков ещё нет.</p>
          <Link to={`/admin/courses/${id}/lessons/create`} className="btn btn-primary">
            Добавить первый урок
          </Link>
        </div>
      ) : (
        <div className="lessons-list">
          {lessons.map((lesson, index) => (
            <div key={lesson.id} className="lesson-card">
              <div className="lesson-num">{index + 1}</div>
              <div className="lesson-body">
                <h3 className="lesson-title">{lesson.title}</h3>
                <p className="lesson-content">{lesson.content}</p>
                {lesson.video_url && (
                  <a
                    href={lesson.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lesson-video-link"
                  >
                    🎬 SuperTube видео
                  </a>
                )}
                <div className="lesson-meta">
                  <span>⏱ {lesson.duration} ч.</span>
                </div>
              </div>
              <div className="lesson-actions">
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => navigate(`/admin/courses/${id}/lessons/${lesson.id}/edit`)}
                >
                  Изменить
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => setDeleteLessonId(lesson.id)}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteLessonId && (
        <div className="modal-overlay" onClick={() => setDeleteLessonId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Удалить урок?</h2>
            <p className="modal-text">
              Удаление урока невозможно при наличии активных записей студентов на курс.
            </p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setDeleteLessonId(null)}>
                Отмена
              </button>
              <button className="btn btn-danger" onClick={confirmDeleteLesson}>
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
