import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUserCourses } from '../../api/userClient'
import StudentLayout from '../../components/StudentLayout'
import Pagination from '../../components/Pagination'

export default function StudentCoursesPage() {
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCourses = useCallback(async (page = 1) => {
    setLoading(true)
    setError('')
    try {
      const res = await getUserCourses(page)
      setCourses(res.data.data || [])
      // Student API: pagination.current / pagination.total (total = total pages)
      setCurrentPage(res.data.pagination?.current || 1)
      setLastPage(res.data.pagination?.total || 1)
    } catch {
      setError('Не удалось загрузить курсы')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadCourses(1) }, [loadCourses])

  return (
    <StudentLayout>
      <div className="page-header">
        <h1 className="page-title">Каталог курсов</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading">Загрузка...</div>
      ) : courses.length === 0 ? (
        <div className="empty-state">Курсы пока не добавлены.</div>
      ) : (
        <>
          <div className="courses-grid">
            {courses.map((course) => (
              <div key={course.id} className="course-card">
                {course.img ? (
                  <img src={course.img} alt={course.name} className="course-card-img" />
                ) : (
                  <div className="course-card-img-placeholder">📚</div>
                )}
                <div className="course-card-body">
                  <div className="course-card-title">{course.name}</div>
                  {course.description && (
                    <div className="course-card-meta">{course.description}</div>
                  )}
                  <div className="course-card-meta">
                    <span>⏱ {course.hours} ч.</span>
                    <span>📅 {course.start_date} – {course.end_date}</span>
                  </div>
                  <div className="course-card-price">{course.price} ₽</div>
                </div>
                <div className="course-card-footer">
                  <button
                    className="btn btn-primary btn-full"
                    onClick={() => navigate(`/student/courses/${course.id}`, { state: { course } })}
                  >
                    Подробнее
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            lastPage={lastPage}
            onPageChange={loadCourses}
          />
        </>
      )}
    </StudentLayout>
  )
}
