import { useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "@/lib/axios"
import { useAuth } from "@/auth/authContext"

export default function Register() {
  const navigate = useNavigate()
  const { refreshUser } = useAuth()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      //kaydolsun 
      await api.post("/auth/register", { name, email, password })

      //ve otomatik giriş yapsın
      await api.post("/auth/login", { email, password })
      
      await refreshUser()
      navigate("/")
    } catch {
      setError("Kayıt başarısız")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-md"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">
          Kayıt Ol
        </h1>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <input
          placeholder="Ad Soyad"
          className="w-full mb-3 border p-2 rounded"
          value={name}
          onChange={e => setName(e.target.value)}
        />

        <input
          placeholder="Email"
          className="w-full mb-3 border p-2 rounded"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Şifre"
          className="w-full mb-6 border p-2 rounded"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        <button className="w-full bg-gray-900 text-white py-2 rounded">
          Kayıt Ol
        </button>
      </form>
    </div>
  )
}
