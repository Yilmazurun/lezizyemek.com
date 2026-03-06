import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/sidebar"
import Header from "@/components/layout/header"
import Footer from "./footer"
import { Outlet } from "react-router-dom"

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <div className="flex flex-1">
        <SidebarProvider>
          <AppSidebar />

          <main className="flex-1">
            <Outlet />  
            <Footer />
          </main>
        </SidebarProvider>
      </div>

    </div>
  )
}
