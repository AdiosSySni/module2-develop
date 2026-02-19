import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getStudentCertificate } from '../api/client'
import Layout from '../components/Layout'

export default function CertificatePage() {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getStudentCertificate(studentId)
      .then((res) => setData(res.data))
      .catch(() => setError('Не удалось загрузить данные сертификата'))
      .finally(() => setLoading(false))
  }, [studentId])

  if (loading) return <Layout><div className="loading">Загрузка...</div></Layout>
  if (error) return (
    <Layout>
      <div className="alert alert-error">{error}</div>
      <button className="btn btn-secondary" onClick={() => navigate('/admin/students')}>← Назад</button>
    </Layout>
  )

  return (
    <Layout>
      <div className="page-header no-print">
        <h1 className="page-title">Сертификат студента</h1>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/admin/students')}>
            ← Назад
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            🖨 Печать
          </button>
        </div>
      </div>

      <div className="certificate-wrapper">
        <div className="certificate" id="certificate-print">
          <div className="cert-watermark">EduCourse</div>

          <div className="cert-header">
            <div className="cert-logo">🎓</div>
            <div className="cert-org">EduCourse</div>
            <div className="cert-org-sub">Образовательная платформа</div>
          </div>

          <div className="cert-title-block">
            <div className="cert-label">СЕРТИФИКАТ</div>
            <div className="cert-label-sub">об успешном прохождении курса</div>
          </div>

          <div className="cert-recipient">
            <div className="cert-recipient-label">Настоящим подтверждается, что</div>
            <div className="cert-name">{data.student?.name || '—'}</div>
            <div className="cert-email">{data.student?.email || ''}</div>
          </div>

          <div className="cert-course-block">
            <div className="cert-course-label">успешно завершил(а) курс</div>
            <div className="cert-course-name">«{data.course?.title || '—'}»</div>
            {data.course?.duration && (
              <div className="cert-course-meta">Продолжительность: {data.course.duration} ч.</div>
            )}
          </div>

          <div className="cert-footer">
            <div className="cert-date-block">
              <div className="cert-date-label">Дата выдачи</div>
              <div className="cert-date">{data.issued_at || new Date().toLocaleDateString('ru-RU')}</div>
            </div>

            <div className="cert-seal">
              <div className="cert-seal-circle">
                <span>✓</span>
              </div>
            </div>

            <div className="cert-number-block">
              <div className="cert-number-label">Номер сертификата</div>
              <div className="cert-number">{data.certificate_number || '—'}</div>
            </div>
          </div>

          <div className="cert-border-top" />
          <div className="cert-border-bottom" />
        </div>
      </div>
    </Layout>
  )
}
