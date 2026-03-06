import { Navigate, useLocation } from "react-router-dom"
import type { ReactNode } from "react"
import { useAuth } from "./authContext"

type ProtectedRouteProps = {   //bu component'e dışardan ne gelceğini söylemek için
  children: ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuth, loading } = useAuth()
  const location = useLocation() //kullanıcın o an hangi url'de olduğunu gösteriyo

  if (loading) return <div>Loading...</div>

  if (!isAuth) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  return <>{children}</>
}
