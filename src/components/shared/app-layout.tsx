'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore, useSidebarStore } from '@/store'
import { AppSidebar } from './app-sidebar'
import { cn } from '@/lib/utils'

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const { isAuthenticated, isLoading, setLoading, login } = useAuthStore()
  const { isCollapsed } = useSidebarStore()
  const router = useRouter()

  // Check for existing auth in localStorage on mount
  useEffect(() => {
    const checkAuth = () => {
      try {
        const stored = localStorage.getItem('chms-auth')
        if (stored) {
          const { state } = JSON.parse(stored)
          if (state?.user && state?.isAuthenticated) {
            login(state.user)
            setLoading(false)
            return
          }
        }
      } catch (e) {
        console.error('Auth check error:', e)
      }
      setLoading(false)
    }
    
    checkAuth()
  }, [setLoading, login])

  // Redirect to login if not authenticated (after loading is complete)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isLoading, isAuthenticated, router])

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  // Don't render anything if not authenticated (redirect is in progress)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar />
      <main
        className={cn(
          'min-h-screen transition-all duration-300',
          'lg:pl-[68px]', // Default collapsed width
          !isCollapsed && 'lg:pl-64' // Expanded width
        )}
      >
        <div className="container mx-auto p-4 lg:p-6 pt-16 lg:pt-6">
          {children}
        </div>
      </main>
    </div>
  )
}
