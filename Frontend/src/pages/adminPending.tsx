import { useEffect, useState } from "react"
import api from "@/lib/axios"
import { useAuth } from "@/auth/authContext"

type Recipe = {
  _id: string
  title: string
  image: string
  porsiyon: string
  sure: string
  kategori: string
  malzemeler: string[]
  steps: string[]
  author: { name: string; email: string }
}

export default function AdminPending() {
  const { user } = useAuth()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [visitorCount, setVisitorCount] = useState<number | null>(null)
  const [onlineCount, setOnlineCount] = useState<number | null>(null)
  const [activeAuthCount, setActiveAuthCount] = useState<number | null>(null)
  const [anonRecentCount, setAnonRecentCount] = useState<number | null>(null)

  useEffect(() => {
    if (!user?.isAdmin) return
    fetchPending()
    fetchMetrics()
  }, [user])

  const fetchPending = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get("api/recipes/pending")
      setRecipes(res.data.recipes || [])
    } catch (err: any) {
      console.error(err)
      setError(err?.response?.data?.error || "Yükleme hatası")
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (id: string) => {
    try {
      await api.post(`api/recipes/${id}/approve`)
      fetchPending()
    } catch (err) {
      console.error(err)
      alert("Onay sırasında hata oluştu")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Bu tarifi reddetmek istediğinize emin misiniz?")) return
    try {
      await api.post(`api/recipes/${id}/delete`)
      fetchPending()
    } catch (err) {
      console.error(err)
      alert("Reddetme sırasında hata oluştu")
    }
  }

  const fetchMetrics = async () => {
    try {
      const res = await api.get("/api/metrics/admin")
      if (res.data?.success) {
        setVisitorCount(res.data.visitorCount ?? 0)
        setOnlineCount(res.data.onlineCount ?? 0)
        setActiveAuthCount(res.data.activeAuthCount ?? 0)
        setAnonRecentCount(res.data.anonRecentCount ?? 0)
      }
    } catch (err) {
      console.error("Metrics fetch error:", err)
    }
  }

  if (!user?.isAdmin) return <div>Yetkisiz erişim</div>

  const MetricsPanel = () => (
    <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-white rounded-lg p-4 shadow-md text-center">
        <div className="text-sm text-gray-600">Ziyaretçi (benzersiz IP)</div>
        <div className="text-2xl font-bold text-gray-800">{visitorCount ?? "--"}</div>
      </div>
      <div className="bg-white rounded-lg p-4 shadow-md text-center">
        <div className="text-sm text-gray-600">Şu An Çevrimiçi Kullanıcı (Toplam)</div>
        <div className="text-2xl font-bold text-gray-800">{onlineCount ?? "--"}</div>
        <div className="mt-2 text-sm text-gray-500">
          <div>Oturum Açmış: {activeAuthCount ?? "--"}</div>
          <div>Anonim: {anonRecentCount ?? "--"}</div>
        </div>
      </div>
    </div>
  )

  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return ""
    // Eğer zaten tam URL ise olduğu gibi döndür
    if (imagePath.startsWith("http")) return imagePath
    // Eğer /images/ ile başlıyorsa base URL ekle
    if (imagePath.startsWith("/images/")) {
      return `http://localhost:3000${imagePath}`
    }
    // Diğer durumlarda direkt döndür
    return imagePath
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <MetricsPanel />
      <h1 className="text-3xl font-bold mb-6">Bekleyen Tarifler</h1>
      {loading && <div className="text-center py-8">Yükleniyor...</div>}
      {error && <div className="text-red-500 bg-red-50 p-4 rounded mb-4">{error}</div>}
      {!loading && recipes.length === 0 && (
        <div className="text-center py-8 text-gray-500">Bekleyen tarif yok</div>
      )}
      
      <div className="space-y-6">
        {recipes.map((r) => (
          <div key={r._id} className="bg-white border rounded-lg shadow-md overflow-hidden">
            {/* Görsel */}
            {r.image && (
              <div className="w-full h-64 overflow-hidden bg-gray-200">
                <img
                  src={getImageUrl(r.image)}
                  alt={r.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://via.placeholder.com/800x400?text=Görsel+Yüklenemedi"
                  }}
                />
              </div>
            )}

            <div className="p-6">
              {/* Başlık ve Yazar */}
              <div className="mb-4">
                <h2 className="text-2xl font-bold mb-2">{r.title}</h2>
                <div className="text-sm text-gray-600">
                  <span className="font-semibold">Gönderen:</span> {r.author?.name || "Bilinmiyor"} ({r.author?.email || "Bilinmiyor"})
                </div>
              </div>

              {/* Bilgiler */}
              <div className="flex flex-wrap gap-4 text-gray-600 mb-4 pb-4 border-b">
                {r.porsiyon && <span>🍽️ <span className="font-semibold">Porsiyon:</span> {r.porsiyon}</span>}
                {r.sure && <span>⏱️ <span className="font-semibold">Süre:</span> {r.sure}</span>}
                {r.kategori && <span>📁 <span className="font-semibold">Kategori:</span> {r.kategori}</span>}
              </div>

              {/* Malzemeler */}
              {r.malzemeler && r.malzemeler.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-xl font-semibold mb-2">Malzemeler</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {r.malzemeler.map((malzeme, index) => (
                      <li key={index}>{malzeme}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Yapılış Adımları */}
              {r.steps && r.steps.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-xl font-semibold mb-2">Yapılış Adımları</h3>
                  <ol className="space-y-2">
                    {r.steps.map((step, index) => (
                      <li key={index} className="flex gap-3">
                        <span className="flex-shrink-0 w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </span>
                        <span className="text-gray-700 flex-1">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Butonlar */}
              <div className="mt-6 pt-4 border-t flex gap-3">
                <button
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
                  onClick={() => handleApprove(r._id)}
                >
                  ✓ Onayla
                </button>
                <button
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
                  onClick={() => handleDelete(r._id)}
                >
                  ✗ Reddet
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
