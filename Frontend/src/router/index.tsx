import { createBrowserRouter } from "react-router-dom"
import Layout from "@/components/layout/layout"
import Home from "@/pages/homePage"
import HomeTarifler from "@/pages/homeTarifler"
import HomeListeler from "@/pages/homeListeler"
import TarifOlustur from "@/pages/tarifOlustur"
import TarifDetay from "@/pages/tarifDetay"
import Favoriler from "@/pages/favoriler"
import Support from "@/pages/support"
import About from "@/pages/about"
import Profile from "@/pages/profile"
import Login from "@/pages/login"
import AdminPending from "@/pages/adminPending"
import ProtectedRoute from "@/auth/protectedRoute"
import Register from "@/pages/register"
import HomeDuyurular from "@/pages/homeDuyurular"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { path: "", element: <Home /> },
      { path: "homePage", element: <Home /> },
      { path: "homePage/tarifler", element: <HomeTarifler /> },
      { path: "homePage/listeler", element: <HomeListeler /> },
      { path: "homePage/duyurular", element: <HomeDuyurular /> },
      { path: "tarif/:slug", element: <TarifDetay /> },
      

      // korumalı sayfalar
      {
        path: "tarif-olustur",
        element: (
          <ProtectedRoute>
            <TarifOlustur />
          </ProtectedRoute>
        ),
      },
      {
        path: "favoriler",
        element: (
          <ProtectedRoute>
            <Favoriler />
          </ProtectedRoute>
        ),
      },

      { path: "support", element: <Support /> },
      { path: "about", element: <About /> },

      {
        path: "profile",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
    
      {
        path: "admin/pending",
        element: (
          <ProtectedRoute>
            <AdminPending />
          </ProtectedRoute>
        ),
      },
    ],
  },

  // Login layout dışı
  {
    path: "/login",
    element: <Login />,
  },
  { path: "register", element: <Register /> }

])
