import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { sendWebhook } from '../../api/userClient'
import StudentLayout from '../../components/StudentLayout'
import FormField from '../../components/FormField'

const VALID_CARD = '8888000000001111'

export default function PaymentPage() {
  const { state } = useLocation()
  const navigate = useNavigate()

  const [cardNumber, setCardNumber] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!state?.orderId) {
      navigate('/student/cabinet', { replace: true })
    }
  }, [state, navigate])

  if (!state?.orderId) return null

  const digits = cardNumber.replace(/\s/g, '')
  const isValidFormat = /^\d{16}$/.test(digits)

  const handleCardChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16)
    setCardNumber(raw.replace(/(.{4})/g, '$1 ').trim())
    setError('')
  }

  const handlePay = async () => {
    if (!isValidFormat) { setError('Введите корректный 16-значный номер карты'); return }
    if (digits !== VALID_CARD) { setError('Неверный номер карты'); return }

    setLoading(true)
    try {
      await sendWebhook(state.orderId, 'success')
      navigate('/student/cabinet', { replace: true })
    } catch {
      setError('Ошибка при проведении оплаты. Попробуйте ещё раз.')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async () => {
    setLoading(true)
    try {
      await sendWebhook(state.orderId, 'failed')
    } catch {
      // ignore — proceed to cabinet regardless
    } finally {
      navigate('/student/cabinet', { replace: true })
    }
  }

  return (
    <StudentLayout>
      <div className="payment-page">
        <div className="card">
          <h1 className="page-title" style={{ marginBottom: 6 }}>Оплата курса</h1>
          <p className="text-muted" style={{ marginBottom: 24 }}>
            К оплате: <strong>{state.amount} ₽</strong>
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <FormField label="Номер карты" required>
            <input
              type="text"
              inputMode="numeric"
              value={cardNumber}
              onChange={handleCardChange}
              className={`input ${error ? 'input-error' : ''}`}
              placeholder="0000 0000 0000 0000"
              maxLength={19}
            />
            <span className="field-hint">Введите 16 цифр карты для оплаты</span>
          </FormField>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
              disabled={loading}
            >
              Отменить оплату
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handlePay}
              disabled={loading || !isValidFormat}
            >
              {loading ? 'Обработка...' : 'Оплатить'}
            </button>
          </div>
        </div>
      </div>
    </StudentLayout>
  )
}
