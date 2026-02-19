import { createContext, useContext, useState, useCallback } from 'react'
import { userLogin } from '../api/userClient'

const StudentAuthContext = createContext(null)

export function StudentAuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('user_token'))

  const login = useCallback(async (email, password) => {
    const res = await userLogin({ email, password })
    const authToken = res.data.token
    localStorage.setItem('user_token', authToken)
    setToken(authToken)
  }, [])

  const loginWithToken = useCallback((authToken) => {
    localStorage.setItem('user_token', authToken)
    setToken(authToken)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('user_token')
    setToken(null)
  }, [])

  return (
    <StudentAuthContext.Provider value={{ token, isAuth: !!token, login, loginWithToken, logout }}>
      {children}
    </StudentAuthContext.Provider>
  )
}

export const useStudentAuth = () => useContext(StudentAuthContext)
