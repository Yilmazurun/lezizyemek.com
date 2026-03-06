import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import api from "@/lib/axios"
import { useAuth } from "@/auth/authContext"

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setIsAuth, refreshUser } = useAuth()

  const from = (location.state as any)?.from?.pathname || "/"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState("")

  
  useEffect(() => {
    const savedEmail = localStorage.getItem("remember_email")
    if (savedEmail) {
      setEmail(savedEmail)
      setRemember(true)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
        const response = await api.post("/auth/login", {
          email,
          password,
          rememberMe: remember   
        })

        // Response kontrolü
        if (response.data && response.data.success) {
          if (remember) {
            localStorage.setItem("remember_email", email)
          } else {
            localStorage.removeItem("remember_email")
          }

          setIsAuth(true)
          // Kullanıcı bilgilerini güncelle
          await refreshUser()
          navigate(from, { replace: true })
        } else {
          setError("Giriş başarısız")
        }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || "Email veya şifre hatalı"
      setError(errorMessage)
      console.error("Login error:", err)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">
          Giriş Yap
        </h1>

        {error && (
          <p className="text-red-500 text-sm mb-4">{error}</p>
        )}

        <div className="mb-4">
          <label className="block text-sm mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm mb-1">Şifre</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring"
            required
          />
        </div>

        <div className="flex items-center gap-2 mb-6">
          <input
            type="checkbox"
            checked={remember}
            onChange={e => setRemember(e.target.checked)}
          />
          <span className="text-sm">Beni hatırla</span>
        </div>

        <button
          type="submit"
          className="w-full bg-gray-900 text-white py-2 rounded-lg hover:bg-gray-800 transition"
        >
          Giriş Yap
        </button>
            <p className="text-sm text-center mt-4">
        Hesabın yok mu?{" "}
        <span
            onClick={() => navigate("/register")}
            className="text-blue-600 cursor-pointer hover:underline"
        >
            Kayıt Ol
        </span>
        </p>

      </form>
    </div>
  )
}
