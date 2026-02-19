import { createContext, useContext, useState, useCallback } from 'react'
import { adminLogin } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token'))

  const login = useCallback(async (email, password) => {
    const loginResponse = await adminLogin({ email, password })
    const authToken = loginResponse.data.token
    localStorage.setItem('admin_token', authToken)
    setToken(authToken)
    return loginResponse.data
  }, [])

  const loginWithToken = useCallback((authToken) => {
    localStorage.setItem('admin_token', authToken)
    setToken(authToken)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('admin_token')
    setToken(null)
  }, [])

  return (
    <AuthContext.Provider value={{ token, isAuth: !!token, login, loginWithToken, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
