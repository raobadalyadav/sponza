"use client"

import type React from "react"

import { useState, useCallback, useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner" // Assuming a toast library for notifications
import {
  LayoutDashboard,
  BarChart2,
  FileText,
  Target,
  Wallet,
  MessageSquare,
  Bell,
  Settings,
  User,
  Calendar,
  LogOut,
  Menu,
  X,
  ChevronDown,
  DollarSign,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Placeholder for MobileBottomNav (implement as needed)
const MobileBottomNav = ({
  userRole,
  unreadMessages,
  unreadNotifications,
}: {
  userRole: string
  unreadMessages: number
  unreadNotifications: number
}) => (
  <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-2">
    {/* Implement mobile navigation items here */}
    <nav className="flex justify-around">
      <Link href="/dashboard/influencer" className="flex flex-col items-center">
        <LayoutDashboard className="h-6 w-6" />
        <span className="text-xs">Dashboard</span>
      </Link>
      <Link href="/dashboard/influencer/messages" className="flex flex-col items-center">
        <MessageSquare className="h-6 w-6" />
        {unreadMessages > 0 && (
          <Badge className="absolute top-0 right-0 bg-red-500 text-white text-xs animate-pulse">
            {unreadMessages > 9 ? "9+" : unreadMessages}
          </Badge>
        )}
        <span className="text-xs">Messages</span>
      </Link>
      <Link href="/dashboard/influencer/campaigns" className="flex flex-col items-center">
        <Target className="h-6 w-6" />
        <span className="text-xs">Campaigns</span>
      </Link>
      <Link href="/dashboard/influencer/notifications" className="flex flex-col items-center">
        <Bell className="h-6 w-6" />
        {unreadNotifications > 0 && (
          <Badge className="absolute top-0 right-0 bg-red-500 text-white text-xs animate-pulse">
            {unreadNotifications > 9 ? "9+" : unreadNotifications}
          </Badge>
        )}
        <span className="text-xs">Notifications</span>
      </Link>
      <Link href="/dashboard/influencer/profile" className="flex flex-col items-center">
        <User className="h-6 w-6" />
        <span className="text-xs">Profile</span>
      </Link>
      {/* Add more items as needed */}
    </nav>
  </div>
)

interface SidebarItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number | null
}

const sidebarItems: SidebarItem[] = [
  { title: "Dashboard", href: "/dashboard/influencer", icon: LayoutDashboard },
  { title: "Applications", href: "/dashboard/influencer/applications", icon: FileText },
  { title: "Campaigns", href: "/dashboard/influencer/campaigns", icon: Target },
  { title: "Earnings", href: "/dashboard/influencer/earnings", icon: DollarSign },
  { title: "Invitations", href: "/dashboard/influencer/invitations", icon: MessageSquare },
  { title: "Calendar", href: "/dashboard/influencer/calendar", icon: Calendar },
  { title: "Wallet", href: "/dashboard/influencer/wallet", icon: Wallet },
  { title: "Messages", href: "/dashboard/influencer/messages", icon: MessageSquare, badge: 0 },
  { title: "Notifications", href: "/dashboard/influencer/notifications", icon: Bell, badge: 0 },
  { title: "Analytics", href: "/dashboard/influencer/analytics", icon: BarChart2 },
  { title: "Referrals", href: "/dashboard/influencer/referrals", icon: BarChart2 },
  { title: "Profile", href: "/dashboard/influencer/profile", icon: User },
  { title: "Settings", href: "/dashboard/influencer/settings", icon: Settings },
]

interface UserData {
  name: string
  email: string
  photo?: string
  profilePicture?: string
}

export default function InfluencerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const [userData, setUserData] = useState<UserData | null>(null) // Fix user state type

  const fetchUserData = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me")
      if (!response.ok) throw new Error("Failed to fetch user data")
      const data = await response.json()
      setUserData(data.user) // Fix the setter syntax
    } catch (error) {
      console.error("Failed to fetch user data:", error)
      toast.error("Failed to load user data")
    }
  }, [])

  // Fetch unread counts
  const fetchUnreadCounts = useCallback(async () => {
    try {
      const [messagesRes, notificationsRes] = await Promise.all([
        fetch("/api/influencer/messages/unread-count", { cache: "no-store" }),
        fetch("/api/influencer/notifications?unread=true", { cache: "no-store" }),
      ])

      if (!messagesRes.ok) throw new Error("Failed to fetch unread messages")
      if (!notificationsRes.ok) throw new Error("Failed to fetch notifications")

      const messagesData = await messagesRes.json()
      const notificationsData = await notificationsRes.json()

      setUnreadMessages(messagesData.count || 0)
      setUnreadNotifications(notificationsData.unreadCount || 0)
    } catch (error) {
      console.error("Failed to fetch unread counts:", error)
      toast.error("Failed to load notifications or messages")
    }
  }, [])

  // Polling with visibility detection
  useEffect(() => {
    fetchUserData()
    fetchUnreadCounts()
    let interval: NodeJS.Timeout

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearInterval(interval)
      } else {
        fetchUnreadCounts()
        interval = setInterval(fetchUnreadCounts, 30000)
      }
    }

    if (!document.hidden) {
      interval = setInterval(fetchUnreadCounts, 30000)
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      clearInterval(interval)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [fetchUnreadCounts, fetchUserData])

  // Enhanced logout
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col bg-white border-r shadow-lg transition-all duration-300",
          isSidebarCollapsed ? "md:w-16" : "md:w-64",
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="h-16 flex items-center justify-center border-b">
            <Link href="/dashboard/influencer" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              {!isSidebarCollapsed && <span className="text-xl font-bold text-gray-900">Sponza</span>}
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Sidebar navigation">
            {sidebarItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
              const badge =
                item.title === "Messages"
                  ? unreadMessages
                  : item.title === "Notifications"
                    ? unreadNotifications
                    : item.badge

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200",
                    isActive ? "bg-green-100 text-green-900" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  {!isSidebarCollapsed && <span className="ml-3">{item.title}</span>}
                  {!isSidebarCollapsed && badge !== null && badge !== undefined && badge > 0 && (
                    <Badge className="ml-auto bg-red-500 text-white text-xs animate-pulse">
                      {badge > 9 ? "9+" : badge}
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
                    <AvatarImage src="/logo.png" alt="User avatar" />
                    <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
                      U
                    </AvatarFallback>
                  </Avatar>
                  {!isSidebarCollapsed && (
                    <div className="flex-1 text-left">
                      <div className="text-sm font-medium">{userData?.name}</div>
                      <div className="text-xs text-gray-500">{userData?.photo}</div>
                    </div>
                  )}
                  {!isSidebarCollapsed && <ChevronDown className="h-4 w-4" aria-hidden="true" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/influencer/profile">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/influencer/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="outline"
              className="w-full mt-2 bg-transparent"
              onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
              aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isSidebarCollapsed ? "→" : "←"}
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden">
        <div className="flex items-center justify-between bg-white px-4 py-3 shadow-sm">
          <Button variant="ghost" size="sm" onClick={() => setMobileSidebarOpen(true)} aria-label="Open sidebar">
            <Menu className="h-6 w-6" aria-hidden="true" />
          </Button>
          <Link href="/dashboard/influencer" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Sponza</span>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" aria-label="User menu">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="/placeholder.svg" alt="User avatar" />
                  <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-500 text-white">U</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href="/dashboard/influencer/profile">Profile</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/influencer/settings">Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg transform transition-transform duration-300">
            <div className="flex items-center justify-between p-4 border-b">
              <Link href="/dashboard/influencer" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">S</span>
                </div>
                <span className="text-xl font-bold text-gray-900">Sponza</span>
              </Link>
              <Button variant="ghost" size="sm" onClick={() => setMobileSidebarOpen(false)} aria-label="Close sidebar">
                <X className="h-6 w-6" aria-hidden="true" />
              </Button>
            </div>
            <nav className="mt-4 space-y-1 px-2" aria-label="Mobile sidebar navigation">
              {sidebarItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                const badge =
                  item.title === "Messages"
                    ? unreadMessages
                    : item.title === "Notifications"
                      ? unreadNotifications
                      : item.badge

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={cn(
                      "flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200",
                      isActive ? "bg-green-100 text-green-900" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon className="mr-3 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                    {item.title}
                    {badge !== null && badge !== undefined && badge > 0 && (
                      <Badge className="ml-auto bg-red-500 text-white text-xs animate-pulse">
                        {badge > 9 ? "9+" : badge}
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
          isSidebarCollapsed ? "md:ml-16" : "md:ml-64",
        )}
      >
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        userRole="influencer"
        unreadMessages={unreadMessages}
        unreadNotifications={unreadNotifications}
      />
    </div>
  )
}
