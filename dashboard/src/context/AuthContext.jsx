import { createContext, useContext, useEffect, useState } from 'react'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { auth } from '../config/firebase.js'

const AuthContext = createContext()
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')

  const fetchUserData = async (firebaseUser) => {
    try {
      const token = await firebaseUser.getIdToken()
      const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (data.success) {
        return data.user
      }
      return null
    } catch {
      return null
    }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const sessionId = localStorage.getItem('sessionId')
        const data = await fetchUserData(firebaseUser)

        if (!data) {
          await signOut(auth)
          localStorage.removeItem('sessionId')
          setUser(null)
          setUserData(null)
          setLoading(false)
          return
        }

        if (data.activeSessionId && sessionId && data.activeSessionId !== sessionId) {
          await signOut(auth)
          localStorage.removeItem('sessionId')
          setUser(null)
          setUserData(null)
          setLoading(false)
          setSessionError('You have been logged out. Another device is currently logged in.')
          return
        }

        if (!data.hasAccess) {
          setSessionError('Your access has expired or been revoked.')
        }

        setUserData(data)
        setUser(firebaseUser)
      } else {
        setUser(null)
        setUserData(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const login = async (email, password) => {
    setSessionError('')
    const result = await signInWithEmailAndPassword(auth, email, password)
    const token = await result.user.getIdToken()

    const sessionId = `session_${Date.now()}_${Math.random().toString(36).slice(2)}`
    localStorage.setItem('sessionId', sessionId)

    await fetch(`${BACKEND_URL}/api/auth/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ sessionId })
    })

    return result
  }

  const logout = async () => {
    if (user) {
      try {
        const token = await user.getIdToken()
        await fetch(`${BACKEND_URL}/api/auth/session`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })
      } catch {}
    }
    localStorage.removeItem('sessionId')
    await signOut(auth)
  }

  return (
    <AuthContext.Provider value={{ user, userData, loading, login, logout, sessionError }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
