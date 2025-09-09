"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Target,
  BarChart3,
  MessageSquare,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  Briefcase,
  Search,
  User,
  Plus,
  Wallet,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface User {
  name: string;
  email: string;
  profilePicture?: string;
}

interface SidebarItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | null;
  description?: string;
}

interface LayoutProps {
  children: React.ReactNode;
}

const sidebarItems: SidebarItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard/brand",
    icon: LayoutDashboard,
  },
  {
    title: "Campaigns",
    href: "/dashboard/brand/campaigns",
    icon: Target,
  },
  {
    title: "Messages",
    href: "/dashboard/brand/messages",
    icon: MessageSquare,
    badge: 0,
  },
  {
    title: "Discover",
    href: "/dashboard/brand/discover",
    icon: Search,
  },
  {
    title: "Applications",
    href: "/dashboard/brand/applications",
    icon: Briefcase,
  },
  {
    title: "Invitations",
    href: "/dashboard/brand/invite",
    icon: Plus,
  },
  {
    title: "Analytics",
    href: "/dashboard/brand/analytics",
    icon: BarChart3,
  },
  {
    title: "subscriptions",
    href: "/dashboard/brand/subscription",
    icon: Target,
  },
  {
    title: "Wallet",
    href: "/dashboard/brand/wallet",
    icon: Wallet,
  },
  {
    title: "Notifications",
    href: "/dashboard/brand/notifications",
    icon: Bell,
    badge: 0,
  },
  {
    title: "Profile",
    href: "/dashboard/brand/profile",
    icon: User,
  },
  {
    title: "Settings",
    href: "/dashboard/brand/settings",
    icon: Settings,
  },
];

const MobileBottomNav = ({
  unreadMessages,
  unreadNotifications,
}: {
  unreadMessages: number;
  unreadNotifications: number;
}) => {
  const pathname = usePathname();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-2">
      <nav className="flex justify-around">
        {sidebarItems
          .filter((item) =>
            [
              "Dashboard",
              "Campaigns",
              "Messages",
              "Notifications",
              "Profile",
            ].includes(item.title)
          )
          .map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const badge =
              item.title === "Messages"
                ? unreadMessages
                : item.title === "Notifications"
                ? unreadNotifications
                : null;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center py-2 text-xs relative",
                  isActive ? "text-blue-600" : "text-gray-600"
                )}
              >
                <item.icon
                  className={cn(
                    "h-6 w-6 mb-1",
                    isActive ? "text-blue-600" : "text-gray-400"
                  )}
                />
                <span>{item.title}</span>
                {badge && badge > 0 && (
                  <Badge className="absolute -top-1 -right-1 bg-red-600 text-white text-xs animate-pulse">
                    {badge > 9 ? "9+" : badge}
                  </Badge>
                )}
              </Link>
            );
          })}
      </nav>
    </div>
  );
};

export default function EnhancedBrandLayout({ children }: LayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const fetchUserData = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (!response.ok) throw new Error("Failed to fetch user data");
      const data = await response.json();
      setUser(data.user);
    } catch (error) {
      console.error("Failed to fetch user data:", error);
      toast.error("Failed to load user data");
    }
  }, []);

  const fetchUnreadCounts = useCallback(async () => {
    try {
      const [messagesRes, notificationsRes] = await Promise.all([
        fetch("/api/brand/messages", { cache: "no-store" }),
        fetch("/api/brand/notifications?unread=true", { cache: "no-store" }),
      ]);

      if (!messagesRes.ok) throw new Error("Failed to fetch unread messages");
      if (!notificationsRes.ok)
        throw new Error("Failed to fetch notifications");

      const messagesData = await messagesRes.json();
      const notificationsData = await notificationsRes.json();

      setUnreadMessages(messagesData.count || 0);
      setUnreadNotifications(notificationsData.unreadCount || 0);
    } catch (error) {
      console.error("Failed to fetch unread counts:", error);
      toast.error("Failed to load notifications or messages");
    }
  }, []);

  useEffect(() => {
    fetchUserData();
    fetchUnreadCounts();

    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchUnreadCounts();
      }
    }, 30000);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchUnreadCounts();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchUserData, fetchUnreadCounts]);

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      toast.success("Logged out successfully");
      router.push("/auth/login");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Failed to log out. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex md:fixed md:inset-y-0 md:w-64 md:flex-col bg-white border-r shadow-lg transition-all duration-300",
          isSidebarCollapsed ? "md:w-16" : "md:w-64"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="h-16 flex items-center justify-center border-b">
            <Link
              href="/dashboard/brand"
              className="flex items-center space-x-2"
            >
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              {!isSidebarCollapsed && (
                <span className="text-xl font-bold text-gray-900">Sponza</span>
              )}
            </Link>
          </div>

          {/* Navigation */}
          <nav
            className="flex-1 space-y-1 px-3 py-4"
            aria-label="Sidebar navigation"
          >
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(item.href + "/");
              const badge =
                item.title === "Messages"
                  ? unreadMessages
                  : item.title === "Notifications"
                  ? unreadNotifications
                  : item.badge;

              return (
                <div key={item.href} className="relative group">
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200",
                      isActive
                        ? "bg-blue-100 text-blue-900"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon
                      className="h-5 w-5 flex-shrink-0"
                      aria-hidden="true"
                    />
                    {!isSidebarCollapsed && (
                      <span className="ml-3">{item.title}</span>
                    )}
                    {!isSidebarCollapsed &&
                      typeof badge === "number" &&
                      badge > 0 && (
                        <Badge className="ml-auto bg-red-600 text-white text-xs animate-pulse">
                          {badge > 9 ? "9+" : badge}
                        </Badge>
                      )}
                  </Link>
                  {item.description && isSidebarCollapsed && (
                    <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 rounded bg-slate-900 text-white text-xs opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                      {item.description}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* User Menu & Collapse Button */}
          <div className="border-t p-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  aria-label="User menu"
                >
                  <Avatar className="h-8 w-8 mr-3">
                    <AvatarImage
                      src={user?.profilePicture}
                      alt={user?.name || "Brand"}
                    />
                    <AvatarFallback className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                      {user?.name?.[0] || "B"}
                    </AvatarFallback>
                  </Avatar>
                  {!isSidebarCollapsed && (
                    <div className="flex-1 text-left">
                      <div className="text-sm font-medium">
                        {user?.name || "Brand"}
                      </div>
                      <div className="text-xs text-gray-500">Brand</div>
                    </div>
                  )}
                  {!isSidebarCollapsed && (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/brand/profile">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/brand/settings">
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
              className="w-full mt-2"
              onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
              aria-label={
                isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
            >
              {isSidebarCollapsed ? "→" : "←"}
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden">
        <div className="flex items-center justify-between bg-white px-4 py-3 shadow-sm">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </Button>
          <Link href="/dashboard/brand" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Sponza</span>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" aria-label="User menu">
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={user?.profilePicture}
                    alt={user?.name || "Brand"}
                  />
                  <AvatarFallback className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                    {user?.name?.[0] || "B"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href="/dashboard/brand/profile">Profile</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/brand/settings">Settings</Link>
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
              <Link
                href="/dashboard/brand"
                className="flex items-center space-x-2"
              >
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">S</span>
                </div>
                <span className="text-xl font-bold text-gray-900">Sponza</span>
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
            <nav
              className="mt-4 space-y-1 px-2"
              aria-label="Mobile sidebar navigation"
            >
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                const badge =
                  item.title === "Messages"
                    ? unreadMessages
                    : item.title === "Notifications"
                    ? unreadNotifications
                    : item.badge;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={cn(
                      "flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200",
                      isActive
                        ? "bg-blue-100 text-blue-900"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon
                      className="mr-3 h-5 w-5 flex-shrink-0"
                      aria-hidden="true"
                    />
                    {item.title}
                    {typeof badge === "number" && badge > 0 && (
                      <Badge className="ml-auto bg-red-600 text-white text-xs animate-pulse">
                        {badge > 9 ? "9+" : badge}
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t">
              <Button
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                onClick={() => {
                  setMobileSidebarOpen(false);
                  router.push("/dashboard/brand/campaigns/create");
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Campaign
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main
        className={cn(
          "flex-1 p-4 md:p-8 pb-20 md:pb-8 transition-all duration-300",
          isSidebarCollapsed ? "md:ml-16" : "md:ml-64"
        )}
      >
        {children}
      </main>

      <MobileBottomNav
        unreadMessages={unreadMessages}
        unreadNotifications={unreadNotifications}
      />
    </div>
  );
}
