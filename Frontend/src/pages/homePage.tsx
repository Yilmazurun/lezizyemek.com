import { HomePageNavMenu } from "@/components/nav_menu"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { fetchRecipes, fetchRecentRecipes, fetchStats } from "@/lib/api"
import { useAuth } from "@/auth/authContext"
import { CATEGORIES } from "@/constants/categories"
import { Button } from "@/components/ui/button"
import { ChefHat, TrendingUp, Clock, Users, Heart, BookOpen, Search, Star } from "lucide-react"

export default function Home() {
  const navigate = useNavigate()
  const [popularRecipes, setPopularRecipes] = useState<any[]>([])
  const [recentRecipes, setRecentRecipes] = useState<any[]>([])
  const [featuredRecipe, setFeaturedRecipe] = useState<any>(null)
  const [stats, setStats] = useState({ totalRecipes: 0, totalUsers: 0, totalSaves: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        // Popüler tarifler (en çok kaydedilenler)
        const popular = await fetchRecipes()
        setPopularRecipes(popular.slice(0, 6))
        
        // En popüler tarif = günün tarifi
        if (popular.length > 0) {
          setFeaturedRecipe(popular[0])
        }

        // Yeni eklenen tarifler
        const recent = await fetchRecentRecipes()
        setRecentRecipes(recent.slice(0, 6))

        // İstatistikler: sadece admin için ayrı effect yükleyecek
      } catch (err) {
        console.error("Veri yüklenirken hata:", err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // kullanıcı ziyareti kaydet
  useEffect(() => {
    const record = async () => {
      try {
        await fetch("http://localhost:3000/api/metrics/visit", { method: "POST", credentials: "include" })
      } catch (err) {
        //
      }
    }
    record()
  }, [])

  const { user } = useAuth()

  useEffect(() => {
    const loadStats = async () => {
      if (!user?.isAdmin) return
      try {
        const statistics = await fetchStats()
        setStats(statistics)
      } catch (err) {
        console.error("İstatistik yüklenirken hata:", err)
      }
    }
    loadStats()
  }, [user])

  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return ""
    if (imagePath.startsWith("http")) return imagePath
    if (imagePath.startsWith("/images/")) {
      return `http://localhost:3000${imagePath}`
    }
    return imagePath
  }

  if (loading) {
    return (
      <>
        <div className="w-full flex justify-center">
          <HomePageNavMenu />
        </div>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-gray-500">Yükleniyor...</div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="w-full flex justify-center">
        <HomePageNavMenu />
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Leziz Yemek Tarifleri
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-orange-100">
            Binlerce lezzetli tarif keşfedin ve kendi tariflerinizi paylaşın
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => navigate("/tarif-olustur")}
              className="bg-white text-orange-600 hover:bg-orange-50 cursor-pointer text-lg px-8 py-6"
              size="lg"
            >
              <ChefHat className="w-5 h-5 mr-2" />
              Tarif Oluştur
            </Button>
            <Button
              onClick={() => navigate("/homePage/tarifler")}
              variant="outline"
              className="border-white text-black hover:bg-orange-50 cursor-pointer text-lg px-8 py-6"
              size="lg"
            >
              <Search className="w-5 h-5 mr-2" />
              Tarifleri Keşfet
            </Button>
          </div>
        </div>
      </div>

      {/* İstatistikler (sadece admin) */}
      {user?.isAdmin && (
        <div className="bg-gray-50 py-8">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg p-6 shadow-md text-center">
                <BookOpen className="w-10 h-10 mx-auto mb-3 text-orange-600" />
                <div className="text-3xl font-bold text-gray-800">{stats.totalRecipes}</div>
                <div className="text-gray-600 mt-1">Toplam Tarif</div>
              </div>
              <div className="bg-white rounded-lg p-6 shadow-md text-center">
                <Users className="w-10 h-10 mx-auto mb-3 text-orange-600" />
                <div className="text-3xl font-bold text-gray-800">{stats.totalUsers}</div>
                <div className="text-gray-600 mt-1">Kullanıcı</div>
              </div>
              <div className="bg-white rounded-lg p-6 shadow-md text-center">
                <Heart className="w-10 h-10 mx-auto mb-3 text-orange-600" />
                <div className="text-3xl font-bold text-gray-800">{stats.totalSaves}</div>
                <div className="text-gray-600 mt-1">Toplam Kayıt</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Günün Tarifi */}
      {featuredRecipe && (
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="flex items-center gap-2 mb-6">
            <Star className="w-6 h-6 text-orange-600" />
            <h2 className="text-3xl font-bold text-gray-800">Günün Tarifi</h2>
          </div>
          <div
            onClick={() => navigate(`/tarif/${featuredRecipe.slug}`)}
            className="bg-white rounded-lg shadow-lg overflow-hidden cursor-pointer hover:shadow-xl transition-shadow"
          >
            <div className="grid md:grid-cols-2 gap-0">
              <div className="h-64 md:h-96 overflow-hidden">
                <img
                  src={getImageUrl(featuredRecipe.image)}
                  alt={featuredRecipe.title}
                  className="w-full h-full object-cover"
                  
                />
              </div>
              <div className="p-8 flex flex-col justify-center">
                <h3 className="text-3xl font-bold mb-4 text-gray-800">{featuredRecipe.title}</h3>
                <div className="flex flex-wrap gap-4 text-gray-600 mb-4">
                  {featuredRecipe.porsiyon && <span>🍽️ {featuredRecipe.porsiyon}</span>}
                  {featuredRecipe.sure && <span>⏱️ {featuredRecipe.sure}</span>}
                  {featuredRecipe.kategori && <span>📁 {featuredRecipe.kategori}</span>}
                  {featuredRecipe.SaveCount > 0 && (
                    <span className="text-orange-600 font-semibold">
                      💾 {featuredRecipe.SaveCount} kayıt
                    </span>
                  )}
                </div>
                {featuredRecipe.author && (
                  <div className="text-sm text-gray-500 mb-4">
                    👤 {featuredRecipe.author.name || featuredRecipe.author.email}
                  </div>
                )}
                <Button
                  onClick={(e) => {
                    e.stopPropagation()
                    navigate(`/tarif/${featuredRecipe.slug}`)
                  }}
                  className="bg-orange-600 hover:bg-orange-500 w-fit"
                >
                  Tarifi Gör
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Popüler Tarifler */}
      {popularRecipes.length > 0 && (
        <div className="bg-gray-50 py-12">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-6 h-6 text-orange-600" />
              <h2 className="text-3xl font-bold text-gray-800">Popüler Tarifler</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularRecipes.map((recipe: any) => (
                <div
                  key={recipe._id}
                  onClick={() => navigate(`/tarif/${recipe.slug}`)}
                  className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                >
                  <div className="h-48 overflow-hidden">
                    <img
                      src={getImageUrl(recipe.image)}
                      alt={recipe.title}
                      className="w-full h-full object-cover"
                      
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-2">{recipe.title}</h3>
                    <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                      {recipe.porsiyon && <span>{recipe.porsiyon}</span>}
                      {recipe.sure && <span>• {recipe.sure}</span>}
                    </div>
                    {recipe.SaveCount > 0 && (
                      <div className="mt-2 text-sm text-orange-600 font-semibold">
                        💾 {recipe.SaveCount} kayıt
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Button
                onClick={() => navigate("/homePage/tarifler")}
                variant="outline"
                className="border-orange-600 text-orange-600 hover:bg-orange-50"
              >
                Tüm Tarifleri Gör
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Yeni Eklenen Tarifler */}
      {recentRecipes.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="flex items-center gap-2 mb-6">
            <Clock className="w-6 h-6 text-orange-600" />
            <h2 className="text-3xl font-bold text-gray-800">Yeni Eklenen Tarifler</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentRecipes.map((recipe: any) => (
              <div
                key={recipe._id}
                onClick={() => navigate(`/tarif/${recipe.slug}`)}
                className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
              >
                <div className="h-48 overflow-hidden">
                  <img
                    src={getImageUrl(recipe.image)}
                    alt={recipe.title}
                    className="w-full h-full object-cover"
                    
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{recipe.title}</h3>
                  <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                    {recipe.porsiyon && <span>{recipe.porsiyon}</span>}
                    {recipe.sure && <span>• {recipe.sure}</span>}
                    {recipe.kategori && <span>• {recipe.kategori}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kategorilere Göre Hızlı Erişim */}
      <div className="bg-gray-50 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Kategoriler</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => navigate(`/homePage/tarifler?kategori=${encodeURIComponent(category)}`)}
                className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow text-center hover:bg-orange-50 border-2 border-transparent hover:border-orange-300"
              >
                <div className="text-4xl mb-2">🍽️</div>
                <div className="font-semibold text-gray-800">{category}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Özellikler */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Neden Bizi Seçmelisiniz?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ChefHat className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Kolay Tarif Paylaşımı</h3>
            <p className="text-gray-600">
              Kendi tariflerinizi kolayca oluşturun ve binlerce kullanıcıyla paylaşın
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Favorilere Ekleme</h3>
            <p className="text-gray-600">
              Beğendiğiniz tarifleri favorilerinize ekleyin ve istediğiniz zaman erişin
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Kategori Bazlı Arama</h3>
            <p className="text-gray-600">
              Kategorilere göre tarifleri filtreleyin ve aradığınızı hızlıca bulun
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
