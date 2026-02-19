import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getEnrollments, getCourses } from '../api/client'
import Layout from '../components/Layout'

const STATUS_MAP = {
  pending: { label: 'Ожидает оплаты', cls: 'badge-warning' },
  success: { label: 'Оплачено', cls: 'badge-success' },
  failed: { label: 'Ошибка оплаты', cls: 'badge-danger' },
}

export default function StudentsPage() {
  const navigate = useNavigate()
  const [enrollments, setEnrollments] = useState([])
  const [courses, setCourses] = useState([])
  const [courseFilter, setCourseFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadAllCourses() {
      try {
        let page = 1
        const all = []
        while (true) {
          const res = await getCourses(page)
          all.push(...(res.data.data || []))
          const lastPage = res.data.meta?.last_page || 1
          if (page >= lastPage) break
          page++
        }
        setCourses(all)
      } catch {
        // filter dropdown stays empty on error
      }
    }
    loadAllCourses()
  }, [])

  const loadEnrollments = useCallback(async () => {
    setLoading(true)
    try {
      const enrollmentsResponse = await getEnrollments(courseFilter)
      setEnrollments(enrollmentsResponse.data.data || enrollmentsResponse.data)
    } catch {
      setEnrollments([])
    } finally {
      setLoading(false)
    }
  }, [courseFilter])

  useEffect(() => { loadEnrollments() }, [loadEnrollments])

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">Студенты и записи</h1>
      </div>

      <div className="filter-bar">
        <label className="filter-label">Фильтр по курсу:</label>
        <select
          className="input select-sm"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
        >
          <option value="">Все курсы</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>{course.title}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading">Загрузка...</div>
      ) : enrollments.length === 0 ? (
        <div className="empty-state">Записей не найдено.</div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Имя</th>
                <th>Курс</th>
                <th>Дата записи</th>
                <th>Статус оплаты</th>
                <th>Сертификат</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((enrollment) => {
                const status = STATUS_MAP[enrollment.payment_status] || {
                  label: enrollment.payment_status,
                  cls: 'badge-secondary',
                }
                return (
                  <tr key={enrollment.id}>
                    <td>{enrollment.student?.email || enrollment.email}</td>
                    <td>{enrollment.student?.name || enrollment.name || '—'}</td>
                    <td>{enrollment.course?.title || enrollment.course_title || '—'}</td>
                    <td>{enrollment.enrolled_at || enrollment.created_at || '—'}</td>
                    <td>
                      <span className={`badge ${status.cls}`}>{status.label}</span>
                    </td>
                    <td>
                      {enrollment.payment_status === 'success' ? (
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() =>
                            navigate(`/admin/students/${enrollment.student?.id || enrollment.student_id}/certificate`)
                          }
                        >
                          🖨 Распечатать
                        </button>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  )
}
