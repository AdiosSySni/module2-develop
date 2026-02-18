import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { getUserCourse, getUserCourses, buyCourse, getOrders } from '../../api/userClient'
import StudentLayout from '../../components/StudentLayout'

const STATUS_LABEL = {
  success: { text: 'Вы записаны', cls: 'badge-success' },
  pending: { text: 'Ожидает оплаты', cls: 'badge-warning' },
  failed:  { text: 'Ошибка оплаты', cls: 'badge-danger' },
}

export default function StudentCourseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state } = useLocation()

  const [course, setCourse] = useState(state?.course || null)
  const [lessons, setLessons] = useState([])
  const [existingOrder, setExistingOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [buying, setBuying] = useState(false)
  const [buyError, setBuyError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [lessonsRes, ordersRes] = await Promise.all([
        getUserCourse(id),
        getOrders(),
      ])
      setLessons(lessonsRes.data.data || [])

      const orders = ordersRes.data.data || []
      const found = orders.find((o) => o.course.id === Number(id))
      setExistingOrder(found || null)

      // If course info wasn't passed via navigation state, fetch from catalog
      if (!course) {
        const catalogRes = await getUserCourses(1)
        const found = (catalogRes.data.data || []).find((c) => c.id === Number(id))
        setCourse(found || null)
      }
    } catch {
      navigate('/student/courses')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => { load() }, [load])

  const handleBuy = async () => {
    setBuying(true)
    setBuyError('')
    try {
      const res = await buyCourse(id)
      const url = new URL(res.data.pay_url)
      const orderId = url.searchParams.get('order_id')
      const amount  = url.searchParams.get('amount')
      navigate('/student/payment', { state: { orderId: Number(orderId), amount } })
    } catch (err) {
      const msg = err.response?.data?.errors?.course?.[0]
        || err.response?.data?.message
        || 'Не удалось оформить запись'
      setBuyError(msg)
    } finally {
      setBuying(false)
    }
  }

  const handlePayExisting = (order) => {
    navigate('/student/payment', {
      state: { orderId: order.id, amount: order.course.price },
    })
  }

  if (loading) {
    return <StudentLayout><div className="loading">Загрузка...</div></StudentLayout>
  }

  const statusInfo = existingOrder ? STATUS_LABEL[existingOrder.payment_status] : null

  return (
    <StudentLayout>
      <div className="page-header">
        <h1 className="page-title">{course?.name || 'Курс'}</h1>
        <button className="btn btn-secondary" onClick={() => navigate('/student/courses')}>
          ← Назад
        </button>
      </div>

      {/* Course info */}
      {course && (
        <div className="card course-info-grid" style={{ marginBottom: 24 }}>
          {course.img && (
            <div className="course-cover-wrap">
              <img src={course.img} alt={course.name} className="course-cover" />
            </div>
          )}
          <div className="course-details">
            {course.description && (
              <div className="detail-row">
                <span className="detail-label">Описание:</span>
                <span>{course.description}</span>
              </div>
            )}
            <div className="detail-row">
              <span className="detail-label">Длительность:</span>
              <span>{course.hours} ч.</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Стоимость:</span>
              <span>{course.price} ₽</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Даты:</span>
              <span>{course.start_date} — {course.end_date}</span>
            </div>

            {/* Enrollment action */}
            <div style={{ marginTop: 12 }}>
              {statusInfo ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <span className={`badge ${statusInfo.cls}`}>{statusInfo.text}</span>
                  {existingOrder.payment_status === 'pending' && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handlePayExisting(existingOrder)}
                    >
                      Оплатить
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {buyError && <div className="alert alert-error">{buyError}</div>}
                  <button
                    className="btn btn-primary"
                    onClick={handleBuy}
                    disabled={buying}
                  >
                    {buying ? 'Оформление...' : `Купить курс за ${course.price} ₽`}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lessons */}
      <div className="section-header">
        <h2 className="section-title">
          Уроки <span className="badge">{lessons.length}</span>
        </h2>
      </div>

      {lessons.length === 0 ? (
        <div className="empty-state">Уроки ещё не добавлены.</div>
      ) : (
        <div className="lessons-list">
          {lessons.map((lesson, index) => (
            <div key={lesson.id} className="lesson-card">
              <div className="lesson-num">{index + 1}</div>
              <div className="lesson-body">
                <h3 className="lesson-title">{lesson.name}</h3>
                <p className="lesson-content">{lesson.description}</p>
                {lesson.video_link && (
                  <a
                    href={lesson.video_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lesson-video-link"
                  >
                    🎬 SuperTube видео
                  </a>
                )}
                <div className="lesson-meta">⏱ {lesson.hours} ч.</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </StudentLayout>
  )
}
