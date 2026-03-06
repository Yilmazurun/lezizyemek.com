import { createContext, useContext, useEffect, useState } from "react"
import type { ReactNode, Dispatch, SetStateAction } from "react"
import api from "@/lib/axios"

type User = {
  id: string
  name: string
  email: string
  isAdmin?: boolean
}

type AuthContextType = {
  isAuth: boolean
  setIsAuth: Dispatch<SetStateAction<boolean>>
  loading: boolean
  user: User | null
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isAuth, setIsAuth] = useState(false)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    api.get("/auth/me")
      .then((res) => {
        setIsAuth(true)
        if (res.data?.user) {
          setUser(res.data.user)
        }
      })
      .catch((err) => {
        if (err.response?.status !== 401) {
          console.error("Auth check error:", err)
        }
        setIsAuth(false)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const refreshUser = async () => {
    try {
      const res = await api.get("/auth/me")
      if (res.data?.user) {
        setUser(res.data.user)
        setIsAuth(true)
      }
    } catch (err) {
      setIsAuth(false)
      setUser(null)
    }
  }

  const logout = async () => {
    try {
      await api.post("/auth/logout")
      setIsAuth(false)
      setUser(null)
      // Rememberme email'ini de temizle
      localStorage.removeItem("remember_email")
    } catch (error) {
      console.error("Logout error:", error)
      setIsAuth(false)
      setUser(null)
      localStorage.removeItem("remember_email")
    }
  }

  return (
    <AuthContext.Provider value={{ isAuth, setIsAuth, loading, user, logout, refreshUser }}>
      {children} 
    </AuthContext.Provider> 
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return context
}
