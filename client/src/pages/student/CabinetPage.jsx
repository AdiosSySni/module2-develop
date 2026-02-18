import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getOrders, deleteOrder, buyCourse } from '../../api/userClient'
import StudentLayout from '../../components/StudentLayout'

const STATUS_MAP = {
  success: { label: 'Оплачено',         cls: 'badge-success' },
  pending: { label: 'Ожидает оплаты',   cls: 'badge-warning' },
  failed:  { label: 'Ошибка оплаты',    cls: 'badge-danger'  },
}

export default function CabinetPage() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(null) // orderId being processed

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getOrders()
      setOrders(res.data.data || [])
    } catch {
      setError('Не удалось загрузить заказы')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadOrders() }, [loadOrders])

  // Pending order: navigate to payment using existing order.id (no new API call)
  const handlePay = (order) => {
    navigate('/student/payment', {
      state: { orderId: order.id, amount: order.course.price },
    })
  }

  // Cancel any non-success order
  const handleCancel = async (order) => {
    setActionLoading(order.id)
    setError('')
    try {
      await deleteOrder(order.id)
      await loadOrders()
    } catch (err) {
      if (err.response?.status === 418) {
        setError('Нельзя отменить оплаченный заказ')
      } else {
        setError('Не удалось отменить заказ')
      }
    } finally {
      setActionLoading(null)
    }
  }

  // Failed order: cancel → rebuy → navigate to payment
  const handleRetry = async (order) => {
    setActionLoading(order.id)
    setError('')
    try {
      await deleteOrder(order.id)
      const res = await buyCourse(order.course.id)
      const url = new URL(res.data.pay_url)
      navigate('/student/payment', {
        state: {
          orderId: Number(url.searchParams.get('order_id')),
          amount:  url.searchParams.get('amount'),
        },
      })
    } catch (err) {
      if (err.response?.status === 418) {
        setError('Нельзя отменить оплаченный заказ')
      } else {
        const msg = err.response?.data?.errors?.course?.[0]
          || err.response?.data?.message
          || 'Не удалось повторить оплату'
        setError(msg)
        await loadOrders()
      }
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <StudentLayout>
      <div className="page-header">
        <h1 className="page-title">Мои курсы</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading">Загрузка...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <p>У вас пока нет записей на курсы.</p>
          <button className="btn btn-primary" onClick={() => navigate('/student/courses')}>
            Перейти к каталогу
          </button>
        </div>
      ) : (
        <div className="cabinet-orders">
          {orders.map((order) => {
            const status = STATUS_MAP[order.payment_status] || {
              label: order.payment_status,
              cls: 'badge-secondary',
            }
            const isProcessing = actionLoading === order.id

            return (
              <div key={order.id} className="card cabinet-order-card">
                <div className="cabinet-order-body">
                  {order.course.img && (
                    <img
                      src={order.course.img}
                      alt={order.course.name}
                      className="cabinet-course-img"
                    />
                  )}
                  <div className="cabinet-order-info">
                    <div className="cabinet-course-title">{order.course.name}</div>
                    <div className="cabinet-course-meta">
                      <span>⏱ {order.course.hours} ч.</span>
                      <span>{order.course.start_date} — {order.course.end_date}</span>
                      <span>{order.course.price} ₽</span>
                    </div>
                  </div>
                  <div className="cabinet-order-status">
                    <span className={`badge ${status.cls}`}>{status.label}</span>
                  </div>
                </div>

                {order.payment_status !== 'success' && (
                  <div className="cabinet-order-actions">
                    {order.payment_status === 'pending' && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handlePay(order)}
                        disabled={isProcessing}
                      >
                        Оплатить
                      </button>
                    )}
                    {order.payment_status === 'failed' && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleRetry(order)}
                        disabled={isProcessing}
                      >
                        {isProcessing ? 'Обработка...' : 'Повторить оплату'}
                      </button>
                    )}
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleCancel(order)}
                      disabled={isProcessing}
                    >
                      Отменить
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </StudentLayout>
  )
}
