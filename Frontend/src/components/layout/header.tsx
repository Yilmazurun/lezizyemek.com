import { useState, useRef, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { PanelLeftIcon, HeartIcon, LogOut, Search } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/auth/authContext"
import api from "@/lib/axios"

type SearchResult = {
  _id: string
  title: string
  slug: string
  image: string
}

export default function Header() {
  const navigate = useNavigate()
  const { isAuth, logout, user } = useAuth()
  const [showDropdown, setShowDropdown] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const searchTimeoutRef = useRef<number | null>(null)

  // Kullanıcı adının baş harfini al
  const getInitials = (name: string | undefined) => {
    if (!name) return "U"
    return name.charAt(0).toUpperCase()
  }

  // Arama fonksiyonu
  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([])
      setShowSearchResults(false)
      return
    }

    setIsSearching(true)
    try {
      const res = await api.get(`/api/recipes/search?q=${encodeURIComponent(query.trim())}`)
      if (res.data.success) {
        setSearchResults(res.data.recipes || [])
        setShowSearchResults(true)
      }
    } catch (err) {
      console.error("Arama hatası:", err)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  // Debounce ile arama
  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    
    // Önceki timeout'u temizle
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    // Yeni timeout oluştur (500ms bekle)
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(value)
    }, 500)
  }

  // Dropdown dışına tıklandığında kapat
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false)
      }
    }

    if (showDropdown || showSearchResults) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [showDropdown, showSearchResults])

  // Tarif detay sayfasına git
  const handleRecipeClick = (slug: string) => {
    setSearchQuery("")
    setSearchResults([])
    setShowSearchResults(false)
    navigate(`/tarif/${slug}`)
  }

  const handleLogout = async () => {
    setShowDropdown(false)
    navigate("/homePage", { replace: true })
    await logout()
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Left */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="-ml-2"
            onClick={() => window.dispatchEvent(new Event("toggle-sidebar"))}
          >
            <PanelLeftIcon />
          </Button>

          <a href="/homePage" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold">
              L
            </div>
            <span className="hidden font-semibold sm:inline">LezizYemek</span>
          </a>
        </div>

        {/* Center */}
        <div className="flex-1 flex justify-center px-4">
          <div className="w-full max-w-xl relative" ref={searchRef}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input 
                placeholder="Tarif ara..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => {
                  if (searchResults.length > 0) {
                    setShowSearchResults(true)
                  }
                }}
                className="pl-10"
              />
            </div>

            {/* Arama Sonuçları Dropdown */}
            {showSearchResults && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-md shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
                {isSearching ? (
                  <div className="p-4 text-center text-gray-500 text-sm">Aranıyor...</div>
                ) : searchResults.length > 0 ? (
                  <div className="py-2">
                    {searchResults.map((recipe) => (
                      <button
                        key={recipe._id}
                        onClick={() => handleRecipeClick(recipe.slug)}
                        className="w-full text-left px-4 py-3 cursor-pointer hover:bg-gray-100 flex items-center gap-3 transition-colors"
                      >
                        {recipe.image && (
                          <img
                            src={recipe.image.startsWith("http") ? recipe.image : `http://localhost:3000${recipe.image}`}
                            alt={recipe.title}
                            className="w-12 h-12 object-cover rounded"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none"
                            }}
                          />
                        )}
                        <span className="text-sm font-medium text-gray-900 flex-1">
                          {recipe.title}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : searchQuery.trim() ? (
                  <div className="p-4 text-center text-gray-500 text-sm">
                    Sonuç bulunamadı
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {isAuth && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="hidden sm:inline-flex"
              onClick={() => navigate("/favoriler")}
            >
              <HeartIcon />
              Favoriler
            </Button>
          )}

          <Button
            onClick={() => navigate("/tarif-olustur")}
            className="bg-orange-600 hover:bg-orange-500"
          >
            Tarif Oluştur
          </Button>

          {/* Avatar */}
          <div className="relative" ref={dropdownRef}>
            <div
              onClick={() => {
                if (isAuth) {
                  setShowDropdown(!showDropdown)
                } else {
                  navigate("/login")
                }
              }}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Avatar>
                <AvatarFallback className="bg-orange-600 text-white font-semibold">
                  {getInitials(user?.name)}
                </AvatarFallback>
              </Avatar>

              {isAuth && user && (
                <span className="hidden sm:inline text-sm font-medium">
                  {user.name}
                </span>
              )}
            </div>

            {/* Dropdown Menu */}
            {isAuth && showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                <div className="py-1">
                  <button
                    onClick={() => {
                      navigate("/profile")
                      setShowDropdown(false)
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Profil
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Çıkış Yap
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
