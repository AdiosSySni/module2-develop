import axios from 'axios'

const userClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
})

userClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('user_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

userClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403) {
      localStorage.removeItem('user_token')
      window.location.href = '/course-admin/student/login'
    }
    return Promise.reject(error)
  }
)

export default userClient

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const userRegister = (data) =>
  userClient.post('/registr', data)

export const userLogin = (data) =>
  userClient.post('/auth', data)

// ─── Courses ──────────────────────────────────────────────────────────────────
export const getUserCourses = (page = 1) =>
  userClient.get('/courses', { params: { page } })

export const getUserCourse = (id) =>
  userClient.get(`/courses/${id}`)

export const buyCourse = (id) =>
  userClient.post(`/courses/${id}/buy`)

// ─── Orders ───────────────────────────────────────────────────────────────────
export const getOrders = () =>
  userClient.get('/orders')

export const deleteOrder = (id) =>
  userClient.delete(`/orders/${id}`)

// ─── Payment & Certificate ────────────────────────────────────────────────────
export const sendWebhook = (orderId, status) =>
  userClient.post('/payment-webhook', { order_id: orderId, status })
