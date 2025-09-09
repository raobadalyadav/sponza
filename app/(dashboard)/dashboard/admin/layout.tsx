"use client"

import { useState, useCallback, useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import {
  LayoutDashboard,
  Users,
  Target,
  BarChart3,
  Settings,
  Shield,
  Bell,
  LogOut,
  Menu,
  X,
  Sparkles,
  FileText,
  DollarSign,
  MessageSquare,
  AlertTriangle,
  UserPlus,
  Wallet,
  Gift,
  TrendingUp,
  Database,
  ChevronDown,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface User {
  name: string
  email: string
  profilePicture?: string
  role: string
}

interface SidebarItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

const sidebarItems: SidebarItem[] = [
  { title: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
  { title: "Users", href: "/dashboard/admin/users", icon: Users },
  { title: "Campaigns", href: "/dashboard/admin/campaigns", icon: Target },
  { title: "Wallet & Payments", href: "/dashboard/admin/wallet", icon: Wallet },
  { title: "Invitations", href: "/dashboard/admin/invitations", icon: UserPlus },
  { title: "Analytics", href: "/dashboard/admin/analytics", icon: BarChart3 },
  { title: "Transactions", href: "/dashboard/admin/transactions", icon: DollarSign },
  { title: "Referrals", href: "/dashboard/admin/referrals", icon: Gift },
  { title: "AI Insights", href: "/dashboard/admin/ai-insights", icon: Sparkles },
  { title: "AI Moderation", href: "/dashboard/admin/ai-moderation", icon: Shield },
  { title: "AI Training", href: "/dashboard/admin/ai-training", icon: AlertTriangle },
  { title: "AI Feedback", href: "/dashboard/admin/ai-feedback", icon: MessageSquare },
  { title: "AI Settings", href: "/dashboard/admin/ai-settings", icon: Settings },
  { title: "Blogs", href: "/dashboard/admin/blogs", icon: FileText },
  { title: "Platform Settings", href: "/dashboard/admin/platform-settings", icon: Database },
  { title: "Activity Logs", href: "/dashboard/admin/logs", icon: FileText },
  { title: "Reports", href: "/dashboard/admin/reports", icon: TrendingUp },
]

const mobileNavigation: SidebarItem[] = [
  { title: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
  { title: "Users", href: "/dashboard/admin/users", icon: Users },
  { title: "Campaigns", href: "/dashboard/admin/campaigns", icon: Target },
  { title: "Wallet", href: "/dashboard/admin/wallet", icon: Wallet },
  { title: "Settings", href: "/dashboard/admin/platform-settings", icon: Settings },
]

interface AdminLayoutProps {
  children: React.ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const pathname = usePathname()
  const router = useRouter()

  const fetchUserData = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", { credentials: "include" })
      if (!response.ok) throw new Error("Failed to fetch user data")
      const data = await response.json()
      if (data.user.role !== "admin") {
        toast.error("Access denied: Admin role required")
        router.push("/dashboard")
        return
      }
      setUser(data.user)
    } catch (error) {
      console.error("Failed to fetch user data:", error)
      toast.error("Failed to load user data")
      router.push("/auth/login")
    }
  }, [router])

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications?unread=true", {
        credentials: "include",
        cache: "no-store",
      })
      if (!response.ok) throw new Error("Failed to fetch notifications")
      const data = await response.json()
      setUnreadNotifications(data.unreadCount || 0)
    } catch (error) {
      console.error("Failed to fetch notifications:", error)
      toast.error("Failed to load notifications")
    }
  }, [])

  useEffect(() => {
    fetchUserData()
    fetchNotifications()
    let interval: NodeJS.Timeout

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearInterval(interval)
      } else {
        fetchNotifications()
        interval = setInterval(fetchNotifications, 30000)
      }
    }

    if (!document.hidden) {
      interval = setInterval(fetchNotifications, 30000)
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      clearInterval(interval)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [fetchUserData, fetchNotifications])

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" })
      if (!response.ok) throw new Error("Logout failed")
      toast.success("Logged out successfully")
      router.push("/auth/login")
    } catch (error) {
      console.error("Logout failed:", error)
      toast.error("Failed to log out. Please try again.")
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:fixed md:inset-y-0 md:flex md:flex-col bg-white border-r shadow-lg transition-all duration-300",
          isSidebarCollapsed ? "md:w-16" : "md:w-80"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="h-16 flex items-center justify-center border-b">
            <Link href="/dashboard/admin" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              {!isSidebarCollapsed && (
                <div>
                  <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    Sponza Admin
                  </span>
                  <div className="text-xs text-slate-500 font-medium">Control Panel</div>
                </div>
              )}
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-3 py-6 overflow-y-auto max-h-[calc(100vh-200px)]" aria-label="Sidebar navigation">
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200",
                    isActive
                      ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/25"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  <item.icon
                    className={cn("h-5 w-5 flex-shrink-0", isActive ? "text-white" : "text-slate-400", !isSidebarCollapsed && "mr-3")}
                  />
                  {!isSidebarCollapsed && <span>{item.title}</span>}
                  {item.title === "AI Feedback" && !isSidebarCollapsed && unreadNotifications > 0 && (
                    <Badge className="ml-auto bg-red-500 text-white text-xs animate-pulse">
                      {unreadNotifications > 9 ? "9+" : unreadNotifications}
                    </Badge>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* User Menu & Collapse Button */}
          <div className="border-t p-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start" aria-label="User menu">
                  <Avatar className="h-8 w-8 mr-3">
                    <AvatarImage src={user.profilePicture || "/placeholder.svg"} alt="Admin" />
                    <AvatarFallback className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                      {user.name?.charAt(0) || "A"}
                    </AvatarFallback>
                  </Avatar>
                  {!isSidebarCollapsed && (
                    <div className="flex-1 text-left">
                      <div className="text-sm font-medium">{user.name}</div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </div>
                  )}
                  {!isSidebarCollapsed && <ChevronDown className="h-4 w-4" aria-hidden="true" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name || "Admin"}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    <Badge variant="outline" className="w-fit text-xs">
                      Administrator
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/admin/platform-settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Platform Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/admin/logs">
                    <FileText className="mr-2 h-4 w-4" />
                    Activity Logs
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="outline"
              className="w-full mt-2"
              onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
              aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isSidebarCollapsed ? "→" : "←"}
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/60">
        <div className="flex items-center justify-between px-4 py-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </Button>
          <Link href="/dashboard/admin" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Sponza Admin
              </span>
              <div className="text-xs text-slate-500 font-medium">Control Panel</div>
            </div>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" aria-label="User menu">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.profilePicture || "/placeholder.svg"} alt="Admin" />
                  <AvatarFallback className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                    {user.name?.charAt(0) || "A"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href="/dashboard/admin/platform-settings">Platform Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/admin/logs">Activity Logs</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-80 bg-white shadow-lg transform transition-transform duration-300">
            <div className="flex items-center justify-between p-4 border-b">
              <Link href="/dashboard/admin" className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-lg">S</span>
                </div>
                <div>
                  <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    Sponza Admin
                  </span>
                  <div className="text-xs text-slate-500 font-medium">Control Panel</div>
                </div>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Close sidebar"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </Button>
            </div>
            <nav className="mt-4 space-y-1 px-4" aria-label="Mobile sidebar navigation">
              {sidebarItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={cn(
                      "flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200",
                      isActive
                        ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/25"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <item.icon className={cn("mr-3 h-5 w-5", isActive ? "text-white" : "text-slate-400")} />
                    {item.title}
                    {item.title === "AI Feedback" && unreadNotifications > 0 && (
                      <Badge className="ml-auto bg-red-500 text-white text-xs animate-pulse">
                        {unreadNotifications > 9 ? "9+" : unreadNotifications}
                      </Badge>
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main
        className={cn(
          "flex-1 p-4 md:p-8 pb-20 md:pb-8 transition-all duration-300",
          isSidebarCollapsed ? "md:ml-16" : "md:ml-80"
        )}
      >
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-200/60 z-40">
        <div className="flex justify-around py-2">
          {mobileNavigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center px-3 py-2 text-xs font-medium rounded-lg transition-all duration-200",
                  isActive ? "text-purple-600 bg-purple-50" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <item.icon className={cn("h-5 w-5 mb-1", isActive ? "text-purple-600" : "text-slate-400")} />
                {item.title}
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
