import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "@/lib/axios"
import { HomePageNavMenu } from "@/components/nav_menu"

export default function Favoriler() {
  const navigate = useNavigate()
  const [recipes, setRecipes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await api.get("/api/recipes/favorites")
        if (res.data.success) {
          setRecipes(res.data.recipes || [])
        }
      } catch (err) {
        console.error("Favoriler yüklenirken hata:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchFavorites()
  }, [])

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">Yükleniyor...</div>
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

  return (
    <>
      <div className="w-full flex justify-center">
        <HomePageNavMenu />
      </div>

      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Favorilerim</h1>

        {recipes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">Henüz favori tarifiniz yok</p>
            <button
              onClick={() => navigate("/homePage/tarifler")}
              className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-500"
            >
              Tarifleri Keşfet
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {recipes.map((item: any, index: number) => (
              <div
                key={item.slug || `${item._id}-${index}` || `recipe-${index}`}
                onClick={() => item.slug && navigate(`/tarif/${item.slug}`)}
                className="h-100 flex flex-col overflow-hidden border border-gray-400 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
              >
                {/* Üstte resim (60%) */}
                <div className="h-[60%] w-full overflow-hidden flex items-center justify-center">
                  <img
                    src={getImageUrl(item.image)}
                    alt={item.title}
                    className="w-full h-full object-cover border border-gray-400 rounded-lg"
                  />
                </div>

                <div className="h-[1%]"></div>

                {/* Tarif Başlığı */}
                <div className="h-[20%] bg-blue-100 flex items-center justify-center border border-gray-400 rounded-lg px-2 text-center text-sm font-semibold">
                  {item.title}
                </div>

                <div className="h-[1%]"></div>

                {/* Tarif Bilgileri */}
                <div className="h-[10%] bg-white flex items-center justify-center border border-gray-400 rounded-lg text-xs text-gray-600">
                  {item.porsiyon} . {item.sure}
                </div>

                {/* Yazar Bilgisi */}
                {item.author && (
                  <div className="h-[8%] bg-gray-50 flex items-center justify-center border border-gray-400 rounded-lg text-xs text-gray-500 mt-1">
                    👤 {item.author.name || item.author.email}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

