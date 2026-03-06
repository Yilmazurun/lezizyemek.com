import { Home, Search, Settings, User } from "lucide-react"
import { useAuth } from "@/auth/authContext"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export function AppSidebar() {
  const { user } = useAuth()

  const items = [
    { title: "Ana Sayfa", url: "/homePage", icon: Home },
    { title: "Destek", url: "/support", icon: Search },
    ...(user?.isAdmin ? [{ title: "Admin", url: "/admin/pending", icon: User }] : []), // sadece admin için
  ]

  return (
    <Sidebar>
      <SidebarContent className="pt-14">
        <SidebarGroup>
          <SidebarGroupLabel className="flex justify-between">Application
              {/* <SidebarTrigger /> */}
          </SidebarGroupLabel>
          
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}