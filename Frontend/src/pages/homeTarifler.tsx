import { HomePageNavMenu } from "@/components/nav_menu";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { fetchRecipes, fetchRecipesByCategory } from "../lib/api";

export default function HomeTarifler(){
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const [recipes, setRecipes] = useState([])
    const [loading, setLoading] = useState(true)
    const category = searchParams.get("kategori")
    
    useEffect(()=>{
        setLoading(true)
        if (category) {
            // Kategoriye göre tarifleri getir
            fetchRecipesByCategory(category)
                .then(setRecipes)
                .catch(err => {
                    console.error("Kategori tarifleri yüklenirken hata:", err)
                    setRecipes([])
                })
                .finally(() => setLoading(false))
        } else {
            // Tüm tarifleri getir
            fetchRecipes()
                .then(setRecipes)
                .catch(err => {
                    console.error("Tarifler yüklenirken hata:", err)
                    setRecipes([])
                })
                .finally(() => setLoading(false))
        }
    }, [category])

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
    
    return(
        <>
            <div className="w-full flex justify-center">
                <HomePageNavMenu />
            </div>

            <div className="max-w-6xl mx-auto px-6">

            {category && ( 
                <div className="mt-4 mb-4">
                    <h2 className="text-2xl font-bold text-gray-800">
                        {category} Kategorisi
                    </h2>
                    <p className="text-gray-600 mt-1">
                        {recipes.length} tarif bulundu
                    </p>
                </div>
            )}

            {loading ? (
                <div className="text-center py-8 text-gray-500">Yükleniyor...</div>
            ) : recipes.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    {category ? `${category} kategorisinde tarif bulunamadı.` : "Henüz tarif eklenmemiş."}
                </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                {recipes.map((item: any, index: number) => (
                    <div
                            key={item.slug || `${item._id}-${index}` || `recipe-${index}`}
                            onClick={() => item.slug && navigate(`/tarif/${item.slug}`)}
                            className="flex flex-col overflow-hidden border border-gray-400 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
                        >
                            <div className="w-full overflow-hidden">
                                <div className="aspect-[16/9] w-full overflow-hidden rounded-lg">
                                    <img
                                        src={getImageUrl(item.image)}
                                        alt={item.title}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>

                            <div className="mt-3 text-center text-sm font-semibold px-2">
                                {item.title}
                            </div>

                            <div className="mt-2 bg-white flex items-center justify-center border border-gray-400 rounded-lg text-xs text-gray-600 py-2">
                                {item.porsiyon} · {item.sure}
                            </div>

                            {item.author && (
                                <div className="mt-2 bg-gray-50 flex items-center justify-center border border-gray-400 rounded-lg text-xs text-gray-500 py-1">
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