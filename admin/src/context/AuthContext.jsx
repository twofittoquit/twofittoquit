import { createContext, useContext, useEffect, useState } from 'react'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { auth } from '../config/firebase.js'

const AuthContext = createContext()
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'

const fetchAdmin = async (firebaseUser) => {
  try {
    const token = await firebaseUser.getIdToken()
    const res = await fetch(`${BACKEND_URL}/api/auth/admin-check`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return null
    const data = await res.json()
    return data.success ? data.admin : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const data = await fetchAdmin(user)
        if (data) {
          setAdmin({ ...data, uid: user.uid, email: user.email })
        } else {
          await signOut(auth)
          setAdmin(null)
        }
      } else {
        setAdmin(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const login = async (email, password) => {
    const result = await signInWithEmailAndPassword(auth, email, password)
    const data = await fetchAdmin(result.user)
    if (!data) {
      await signOut(auth)
      throw new Error('Not authorized as admin')
    }
    setAdmin({ ...data, uid: result.user.uid, email: result.user.email })
    return result
  }

  const logout = async () => {
    await signOut(auth)
  }

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
