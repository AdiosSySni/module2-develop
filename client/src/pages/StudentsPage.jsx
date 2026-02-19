import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getOrders, getCourses } from '../api/client'
import Layout from '../components/Layout'

const STATUS_MAP = {
  pending: { label: 'Ожидает оплаты', cls: 'badge-warning' },
  success: { label: 'Оплачено', cls: 'badge-success' },
  failed: { label: 'Ошибка оплаты', cls: 'badge-danger' },
}

export default function StudentsPage() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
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

  const loadOrders = useCallback(async () => {
    setLoading(true)
    try {
      const ordersResponse = await getOrders(courseFilter)
      setOrders(ordersResponse.data.data || ordersResponse.data)
    } catch {
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [courseFilter])

  useEffect(() => { loadOrders() }, [loadOrders])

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
      ) : orders.length === 0 ? (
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
              {orders.map((order) => {
                const status = STATUS_MAP[order.payment_status] || {
                  label: order.payment_status,
                  cls: 'badge-secondary',
                }
                return (
                  <tr key={order.id}>
                    <td>{order.student?.email || order.email}</td>
                    <td>{order.student?.name || order.name || '—'}</td>
                    <td>{order.course?.title || order.course_title || '—'}</td>
                    <td>{order.enrolled_at || order.created_at || '—'}</td>
                    <td>
                      <span className={`badge ${status.cls}`}>{status.label}</span>
                    </td>
                    <td>
                      {order.payment_status === 'success' ? (
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() =>
                            navigate(`/admin/students/${order.student?.id || order.student_id}/certificate`)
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
