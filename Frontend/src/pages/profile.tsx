import { useNavigate } from "react-router-dom"
import { useAuth } from "@/auth/authContext"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"


export default function Profile() {
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  
  // Kullanıcı adının baş harfini al
  const getInitials = (name: string | undefined) => {
    if (!name) return "K"
    return name.charAt(0).toUpperCase()
  }

  const handleLogout = async () => {
    navigate("/homePage", { replace: true })  //protected yapıdan dolayı ilk yönlendirme sonra çıkış yaptırmak lazım yoksa hata veriyo
    await logout()
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-6">Profil</h1>
        
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <Avatar className="w-12 h-12">
              <AvatarFallback className="bg-orange-600 text-white text-lg font-semibold">
                {getInitials(user?.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm text-gray-600">Ad Soyad</p>
              <p className="text-lg font-semibold text-gray-900">
                {user?.name || "Kullanıcı"}
              </p>
            </div>
          </div>

          <div className="pt-6 border-t">
            <Button
              onClick={handleLogout}
              variant="outline"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Çıkış Yap
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}