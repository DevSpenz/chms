'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAuthStore, useSidebarStore, canAccessModule } from '@/store'
import {
  LayoutDashboard,
  Users,
  UserCheck,
  DollarSign,
  Calendar,
  Video,
  Settings,
  ChevronLeft,
  LogOut,
  Church,
  Menu,
  UserCog,
  UsersRound,
  ClipboardCheck,
  Bell,
  Briefcase,
  Package,
  FileText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

const navigation = [
  {
    name: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
    module: 'dashboard',
  },
  {
    name: 'Visitors',
    href: '/visitors',
    icon: Users,
    module: 'visitors',
  },
  {
    name: 'Follow-ups',
    href: '/follow-ups',
    icon: Bell,
    module: 'visitors',
  },
  {
    name: 'Members',
    href: '/members',
    icon: UserCheck,
    module: 'members',
  },
  {
    name: 'Cell Groups',
    href: '/cell-groups',
    icon: UsersRound,
    module: 'cell-groups',
  },
  {
    name: 'Attendance',
    href: '/attendance',
    icon: ClipboardCheck,
    module: 'attendance',
  },
  {
    name: 'HR',
    href: '/hr',
    icon: Briefcase,
    module: 'hr',
  },
  {
    name: 'Finance',
    href: '/finance',
    icon: DollarSign,
    module: 'finance',
  },
  {
    name: 'Operations',
    href: '/operations',
    icon: Package,
    module: 'operations',
  },
  {
    name: 'Reports',
    href: '/reports',
    icon: FileText,
    module: 'reports',
  },
  {
    name: 'Events',
    href: '/events',
    icon: Calendar,
    module: 'events',
  },
  {
    name: 'Media',
    href: '/media',
    icon: Video,
    module: 'media',
  },
]

interface SidebarContentProps {
  isCollapsed: boolean
  pathname: string
  user: { id: string; name: string; email: string; role: string } | null
  filteredNav: typeof navigation
  close: () => void
  setCollapsed: (collapsed: boolean) => void
  handleLogout: () => void
}

function SidebarContent({ 
  isCollapsed, 
  pathname, 
  user, 
  filteredNav, 
  close, 
  setCollapsed, 
  handleLogout 
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b">
        {!isCollapsed && (
          <Link href="/" className="flex items-center gap-2">
            <Church className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">CHMS</span>
          </Link>
        )}
        {isCollapsed && (
          <Church className="h-6 w-6 text-primary mx-auto" />
        )}
        <Button
          variant="ghost"
          size="icon"
          className="hidden lg:flex"
          onClick={() => setCollapsed(!isCollapsed)}
        >
          <ChevronLeft
            className={cn(
              'h-4 w-4 transition-transform',
              isCollapsed && 'rotate-180'
            )}
          />
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-2">
          {filteredNav.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/' && pathname.startsWith(item.href))
            return (
              <TooltipProvider key={item.name} delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      onClick={() => close()}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        isCollapsed && 'justify-center px-2'
                      )}
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      {!isCollapsed && <span>{item.name}</span>}
                    </Link>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent side="right">
                      {item.name}
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
            )
          })}
        </nav>

        {user?.role === 'ADMIN' && (
          <>
            <Separator className="my-4" />
            <nav className="space-y-2">
              <TooltipProvider delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href="/settings"
                      onClick={() => close()}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        pathname === '/settings'
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        isCollapsed && 'justify-center px-2'
                      )}
                    >
                      <Settings className="h-5 w-5 shrink-0" />
                      {!isCollapsed && <span>Settings</span>}
                    </Link>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent side="right">
                      Settings
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      href="/users"
                      onClick={() => close()}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        pathname === '/users'
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        isCollapsed && 'justify-center px-2'
                      )}
                    >
                      <UserCog className="h-5 w-5 shrink-0" />
                      {!isCollapsed && <span>Users</span>}
                    </Link>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent side="right">
                      Users
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
            </nav>
          </>
        )}
      </ScrollArea>

      {/* User section */}
      <div className="border-t p-4">
        {user ? (
          <div className={cn('flex items-center gap-3', isCollapsed && 'justify-center')}>
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            )}
            {!isCollapsed && (
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>
        ) : (
          <Link href="/login">
            <Button className="w-full" size="sm">
              Sign In
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}

export function AppSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuthStore()
  const { isCollapsed, setCollapsed, isOpen, close } = useSidebarStore()

  const filteredNav = navigation.filter((item) => {
    if (!user) return false
    return canAccessModule(user.role, item.module)
  })

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  const sidebarProps = {
    isCollapsed,
    pathname,
    user,
    filteredNav,
    close,
    setCollapsed,
    handleLogout,
  }

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setCollapsed(!isCollapsed)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden lg:flex fixed left-0 top-0 z-40 h-screen flex-col border-r bg-background transition-all duration-300',
          isCollapsed ? 'w-[68px]' : 'w-64'
        )}
      >
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Mobile sidebar */}
      <div
        className={cn(
          'fixed inset-0 z-50 lg:hidden transition-opacity',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
      >
        <div
          className="fixed inset-0 bg-black/50"
          onClick={close}
        />
        <aside
          className={cn(
            'fixed left-0 top-0 z-50 h-screen w-64 bg-background transition-transform',
            isOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <SidebarContent {...sidebarProps} />
        </aside>
      </div>
    </>
  )
}
