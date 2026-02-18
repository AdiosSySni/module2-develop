import { Navigate } from 'react-router-dom'
import { useStudentAuth } from '../contexts/StudentAuthContext'

export default function StudentPrivateRoute({ children }) {
  const { isAuth } = useStudentAuth()
  return isAuth ? children : <Navigate to="/student/login" replace />
}
