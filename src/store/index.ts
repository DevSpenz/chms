import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, UserRole } from '@/types'

// ============================================
// CURRENCY CONFIG
// ============================================

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  KES: { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling', locale: 'en-KE' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
  GHS: { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi', locale: 'en-GH' },
  NGN: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', locale: 'en-NG' },
  ZAR: { code: 'ZAR', symbol: 'R', name: 'South African Rand', locale: 'en-ZA' },
  UGX: { code: 'UGX', symbol: 'USh', name: 'Ugandan Shilling', locale: 'en-UG' },
  TZS: { code: 'TZS', symbol: 'TSh', name: 'Tanzanian Shilling', locale: 'en-TZ' },
} as const

export type CurrencyCode = keyof typeof CURRENCIES

export interface CurrencyInfo {
  code: CurrencyCode
  symbol: string
  name: string
  locale: string
}

// ============================================
// CURRENCY STORE
// ============================================

interface CurrencyState {
  currency: CurrencyCode
  setCurrency: (currency: CurrencyCode) => void
  getCurrencyInfo: () => CurrencyInfo
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currency: 'USD',
      setCurrency: (currency) => set({ currency }),
      getCurrencyInfo: () => CURRENCIES[get().currency],
    }),
    {
      name: 'chms-currency',
    }
  )
)

// ============================================
// AUTH STORE
// ============================================

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (user: User) => void
  logout: () => void
  setLoading: (loading: boolean) => void
  updateUser: (user: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      login: (user) => set({ user, isAuthenticated: true, isLoading: false }),
      logout: () => set({ user: null, isAuthenticated: false, isLoading: false }),
      setLoading: (loading) => set({ isLoading: loading }),
      updateUser: (userData) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        })),
    }),
    {
      name: 'chms-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
)

// ============================================
// SIDEBAR STORE
// ============================================

interface SidebarState {
  isOpen: boolean
  isCollapsed: boolean
  toggle: () => void
  setCollapsed: (collapsed: boolean) => void
  open: () => void
  close: () => void
}

export const useSidebarStore = create<SidebarState>((set) => ({
  isOpen: true,
  isCollapsed: false,
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  setCollapsed: (collapsed) => set({ isCollapsed: collapsed }),
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}))

// ============================================
// NOTIFICATION STORE
// ============================================

interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
}

interface NotificationState {
  notifications: Notification[]
  addNotification: (notification: Omit<Notification, 'id'>) => void
  removeNotification: (id: string) => void
  clearNotifications: () => void
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  addNotification: (notification) => {
    const id = Date.now().toString()
    set((state) => ({
      notifications: [...state.notifications, { ...notification, id }],
    }))
    // Auto remove after duration
    if (notification.duration !== 0) {
      setTimeout(() => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }))
      }, notification.duration || 5000)
    }
  },
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
  clearNotifications: () => set({ notifications: [] }),
}))

// ============================================
// MODAL STORE
// ============================================

interface ModalState {
  activeModal: string | null
  modalData: Record<string, unknown> | null
  openModal: (modalId: string, data?: Record<string, unknown>) => void
  closeModal: () => void
}

export const useModalStore = create<ModalState>((set) => ({
  activeModal: null,
  modalData: null,
  openModal: (modalId, data = {}) => set({ activeModal: modalId, modalData: data }),
  closeModal: () => set({ activeModal: null, modalData: null }),
}))

// ============================================
// ROLE PERMISSIONS
// ============================================

export const rolePermissions: Record<UserRole, string[]> = {
  ADMIN: [
    'manage_users',
    'manage_visitors',
    'manage_members',
    'manage_finance',
    'manage_events',
    'manage_media',
    'view_reports',
    'manage_settings',
  ],
  DISTRICT_LEADER: [
    'manage_visitors',
    'manage_members',
    'view_finance',
    'manage_events',
    'view_media',
    'view_reports',
  ],
  CELL_LEADER: [
    'manage_visitors',
    'manage_members',
    'view_finance',
    'view_events',
    'view_media',
  ],
  FINANCE_OFFICER: [
    'manage_finance',
    'view_reports',
    'view_members',
  ],
  HR_MANAGER: [
    'manage_users',
    'manage_members',
    'view_reports',
  ],
  MEMBER: [
    'view_events',
    'view_media',
    'view_own_profile',
  ],
}

export function hasPermission(role: UserRole, permission: string): boolean {
  return rolePermissions[role]?.includes(permission) ?? false
}

export function canAccessModule(role: UserRole, module: string): boolean {
  const modulePermissions: Record<string, string> = {
    dashboard: 'view_reports',
    visitors: 'manage_visitors',
    members: 'manage_members',
    'cell-groups': 'manage_members',
    attendance: 'manage_members',
    finance: 'manage_finance',
    events: 'manage_events',
    media: 'manage_media',
    settings: 'manage_settings',
    users: 'manage_users',
    hr: 'manage_members',
    operations: 'manage_members',
    reports: 'view_reports',
  }
  return hasPermission(role, modulePermissions[module] || '')
}
