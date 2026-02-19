import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403) {
      localStorage.removeItem('admin_token')
      window.location.href = '/edu-courses/login'
    }
    return Promise.reject(error)
  }
)

export default client

// ─── Auth ────────────────────────────────────────────────────────────────────
export const adminLogin = (data) =>
  client.post('/auth', data)

export const unifiedLogin = (data) =>
  client.post('/auth', data)

// ─── Courses ─────────────────────────────────────────────────────────────────
export const getCourses = (page = 1) =>
  client.get('/admin/courses', { params: { page } })

export const getCourse = (id) =>
  client.get(`/admin/courses/${id}`)

export const createCourse = (formData) =>
  client.post('/admin/courses', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updateCourse = (id, formData) => {
  formData.append('_method', 'PUT')
  return client.post(`/admin/courses/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const deleteCourse = (id) =>
  client.delete(`/admin/courses/${id}`)

// ─── Lessons ─────────────────────────────────────────────────────────────────
export const getLessons = (courseId) =>
  client.get(`/admin/courses/${courseId}/lessons`)

export const getLesson = (id) =>
  client.get(`/admin/lessons/${id}`)

export const createLesson = (courseId, data) =>
  client.post(`/admin/courses/${courseId}/lessons`, data)

export const updateLesson = (id, data) =>
  client.put(`/admin/lessons/${id}`, data)

export const deleteLesson = (id) =>
  client.delete(`/admin/lessons/${id}`)

// ─── Enrollments / Students ───────────────────────────────────────────────────
export const getEnrollments = (courseId = '') =>
  client.get('/admin/enrollments', { params: courseId ? { course_id: courseId } : {} })

export const getStudentCertificate = (studentId) =>
  client.get(`/admin/students/${studentId}/certificate`)
