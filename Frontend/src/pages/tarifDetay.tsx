import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Bookmark, BookmarkCheck } from "lucide-react"
import api from "@/lib/axios"
import { useAuth } from "@/auth/authContext"

export default function TarifDetay() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { isAuth, user } = useAuth()
  const [recipe, setRecipe] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [checkingSaved, setCheckingSaved] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const res = await api.get(`/api/recipes/${slug}`)
        setRecipe(res.data)
      } catch (err) {
        console.error("Tarif yüklenirken hata:", err)
      } finally {
        setLoading(false)
      }
    }

    const checkSaved = async () => {
      if (!isAuth || !slug) return
      
      setCheckingSaved(true)
      try {
        const res = await api.get(`/api/recipes/${slug}/check`)
        setIsSaved(res.data.isSaved)
      } catch (err) {
        console.error("Kayıt kontrolü hatası:", err)
      } finally {
        setCheckingSaved(false)
      }
    }

    if (slug) {
      fetchRecipe()
      if (isAuth) {
        checkSaved()
      }
    }
  }, [slug, isAuth])

  if (loading) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="text-center">Yükleniyor...</div>
      </div>
    )
  }

  const handleDelete = async () => {
    if (!recipe) return
    const ok = window.confirm("Bu tarifi silmek istediğinize emin misiniz? Bu işlem geri alınamaz.")
    if (!ok) return

    setDeleting(true)
    try {
      const res = await api.delete(`/api/recipes/${recipe._id}`)
      if (res.data?.success) {
        alert("Tarif başarıyla silindi")
        navigate("/homePage/tarifler")
        return
      }
      alert(res.data?.error || "Silme işlemi başarısız")
    } catch (err: any) {
      console.error("Silme hatası:", err)
      if (err.response?.status === 401) {
        alert("Giriş yapmanız gerekiyor")
        navigate("/login")
      } else if (err.response?.status === 403) {
        alert("Bu işlemi yapmak için yetkiniz yok")
      } else {
        alert(err.response?.data?.error || "Silme sırasında bir hata oluştu")
      }
    } finally {
      setDeleting(false)
    }
  }
  const handleSave = async () => {
    if (!slug || saving || checkingSaved || !isAuth) {
      console.log("Kaydetme engellendi:", { slug, saving, isSaved, isAuth })
      return
    }

    setSaving(true)
    try {
      if (!isSaved) {
        // save
        console.log("Kaydetme isteği gönderiliyor:", slug)
        const res = await api.post(`/api/recipes/${slug}/save`)
        console.log("Kaydetme yanıtı:", res.data)
        if (res.data.success && recipe) {
          setRecipe({ ...recipe, SaveCount: res.data.saveCount })
          setIsSaved(true)
        }
      } else {
        // unsave
        console.log("Kaydetme kaldırma isteği gönderiliyor:", slug)
        const res = await api.post(`/api/recipes/${slug}/unsave`)
        console.log("Kaydetme kaldırma yanıtı:", res.data)
        if (res.data.success && recipe) {
          setRecipe({ ...recipe, SaveCount: res.data.saveCount })
          setIsSaved(false)
        }
      }
    } catch (err: any) {
      console.error("Kaydetme hatası:", err)
      console.error("Hata detayları:", err.response?.data)
      if (err.response?.data?.alreadySaved) {
        setIsSaved(true)
      } else if (err.response?.status === 401) {
        alert("Giriş yapmanız gerekiyor")
        navigate("/login")
      } else {
        alert(err.response?.data?.error || "Kaydetme sırasında bir hata oluştu")
      }
    } finally {
      setSaving(false)
    }
  }

  if (!recipe) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Tarif bulunamadı</h1>
          <button
            onClick={() => navigate("/homePage/tarifler")}
            className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-500"
          >
            Tariflere Dön
          </button>
        </div>
      </div>
    )
  }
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

  const canDelete = !!user && (user.isAdmin || user.id === recipe.author?._id || user.id === recipe.author)

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-blue-600 cursor-pointer hover:underline"
      >
        ← Geri
      </button>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Tarif Görseli */}
        <div className="w-full h-96 overflow-hidden">
          <img
            src={getImageUrl(recipe.image)}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6">
          {/* Başlık ve Bilgiler */}
          <div className="mb-6">
            <div className="flex items-start justify-between mb-4">
              <h1 className="text-3xl font-bold flex-1">{recipe.title}</h1>
              {canDelete && (
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-3 py-2  bg-red-600 text-white rounded-lg hover:bg-red-500 ml-4 disabled:opacity-50"
                >
                  {deleting ? "Siliniyor..." : "Sil"}
                </button>
              )}
              {isAuth && (
                <button
                  onClick={handleSave}
                  disabled={saving || checkingSaved}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ml-4 ${
                    isSaved
                      ? "bg-green-600 text-white hover:bg-green-500"
                      : "bg-orange-600 text-white hover:bg-orange-500"
                  }`}
                >
                  {saving ? (
                    <>
                      <BookmarkCheck className="w-5 h-5" />
                      <span>Kaydediliyor...</span>
                    </>
                  ) : isSaved ? (
                    <>
                      <BookmarkCheck className="w-5 h-5" />
                      <span>Kaydedildi</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-5 h-5" />
                      <span>Kaydet</span>
                    </>
                  )}
                </button>
              )}
            </div>
            
            <div className="flex flex-wrap gap-4 text-gray-600 mb-4">
              <span>🍽️ {recipe.porsiyon}</span>
              <span>⏱️ {recipe.sure}</span>
              {recipe.kategori && <span>📁 {recipe.kategori}</span>}
              {recipe.SaveCount > 0 && (
                <span className="text-orange-600 font-semibold">
                  💾 {recipe.SaveCount} kayıt
                </span>
              )}
            </div>

            {/* Yazar Bilgisi */}
            {recipe.author && (
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                <span>👤 Tarif:</span>
                <span className="font-semibold text-gray-700">
                  {recipe.author.name || recipe.author.email}
                </span>
              </div>
            )}
          </div>

          {/* Malzemeler */}
          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-3">Malzemeler</h2>
            <ul className="list-disc list-inside space-y-2">
              {recipe.malzemeler?.map((malzeme: string, index: number) => (
                <li key={index} className="text-gray-700">
                  {malzeme}
                </li>
              ))}
            </ul>
          </div>

          {/* Yapılış Adımları */}
          <div>
            <h2 className="text-2xl font-semibold mb-3">Yapılış Adımları</h2>
            <ol className="space-y-4">
              {recipe.steps?.map((step: string, index: number) => (
                <li key={index} className="flex gap-3">
                  <span className="flex-shrink-0 w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold">
                    {index + 1}
                  </span>
                  <span className="text-gray-700 flex-1">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}

