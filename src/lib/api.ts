// API Helper Functions

const API_BASE = '/api'

interface FetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  body?: unknown
  headers?: Record<string, string>
  cache?: RequestCache
}

export async function fetchApi<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<{ data: T | null; error: string | null }> {
  const { method = 'GET', body, headers = {}, cache } = options

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      cache,
    })

    const result = await response.json()

    if (!response.ok) {
      return { data: null, error: result.error || 'An error occurred' }
    }

    return { data: result, error: null }
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Network error' }
  }
}

// ============================================
// VISITORS API
// ============================================

export const visitorsApi = {
  list: (params?: { status?: string; search?: string }) => {
    const query = new URLSearchParams()
    if (params?.status) query.set('status', params.status)
    if (params?.search) query.set('search', params.search)
    return fetchApi(`/visitors?${query.toString()}`)
  },
  
  get: (id: string) => fetchApi(`/visitors/${id}`),
  
  create: (data: Record<string, unknown>) => 
    fetchApi('/visitors', { method: 'POST', body: data }),
  
  update: (id: string, data: Record<string, unknown>) => 
    fetchApi(`/visitors/${id}`, { method: 'PUT', body: data }),
  
  delete: (id: string) => 
    fetchApi(`/visitors/${id}`, { method: 'DELETE' }),
  
  recordVisit: (id: string, data: Record<string, unknown>) => 
    fetchApi(`/visitors/${id}/visit`, { method: 'POST', body: data }),
  
  convert: (id: string) => 
    fetchApi(`/visitors/${id}/convert`, { method: 'POST' }),
}

// ============================================
// MEMBERS API
// ============================================

export const membersApi = {
  list: (params?: { status?: string; cellGroupId?: string; search?: string }) => {
    const query = new URLSearchParams()
    if (params?.status) query.set('status', params.status)
    if (params?.cellGroupId) query.set('cellGroupId', params.cellGroupId)
    if (params?.search) query.set('search', params.search)
    return fetchApi(`/members?${query.toString()}`)
  },
  
  get: (id: string) => fetchApi(`/members/${id}`),
  
  create: (data: Record<string, unknown>) => 
    fetchApi('/members', { method: 'POST', body: data }),
  
  update: (id: string, data: Record<string, unknown>) => 
    fetchApi(`/members/${id}`, { method: 'PUT', body: data }),
  
  delete: (id: string) => 
    fetchApi(`/members/${id}`, { method: 'DELETE' }),
  
  updateCellGroup: (id: string, cellGroupId: string | null) => 
    fetchApi(`/members/${id}/cell-group`, { method: 'PUT', body: { cellGroupId } }),
}

// ============================================
// FOLLOW-UPS API
// ============================================

export const followUpsApi = {
  list: (params?: { status?: string; assignedToId?: string }) => {
    const query = new URLSearchParams()
    if (params?.status) query.set('status', params.status)
    if (params?.assignedToId) query.set('assignedToId', params.assignedToId)
    return fetchApi(`/follow-ups?${query.toString()}`)
  },
  
  create: (data: Record<string, unknown>) => 
    fetchApi('/follow-ups', { method: 'POST', body: data }),
  
  update: (id: string, data: Record<string, unknown>) => 
    fetchApi(`/follow-ups/${id}`, { method: 'PUT', body: data }),
  
  complete: (id: string, notes?: string) => 
    fetchApi(`/follow-ups/${id}/complete`, { method: 'POST', body: { notes } }),
}

// ============================================
// FINANCE API
// ============================================

export const financeApi = {
  transactions: {
    list: (params?: { type?: string; categoryId?: string; dateFrom?: string; dateTo?: string }) => {
      const query = new URLSearchParams()
      if (params?.type) query.set('type', params.type)
      if (params?.categoryId) query.set('categoryId', params.categoryId)
      if (params?.dateFrom) query.set('dateFrom', params.dateFrom)
      if (params?.dateTo) query.set('dateTo', params.dateTo)
      return fetchApi(`/finance/transactions?${query.toString()}`)
    },
    
    create: (data: Record<string, unknown>) => 
      fetchApi('/finance/transactions', { method: 'POST', body: data }),
    
    update: (id: string, data: Record<string, unknown>) => 
      fetchApi(`/finance/transactions/${id}`, { method: 'PUT', body: data }),
    
    delete: (id: string) => 
      fetchApi(`/finance/transactions/${id}`, { method: 'DELETE' }),
  },
  
  categories: {
    list: () => fetchApi('/finance/categories'),
    create: (data: Record<string, unknown>) => 
      fetchApi('/finance/categories', { method: 'POST', body: data }),
  },
  
  summary: (params?: { dateFrom?: string; dateTo?: string }) => {
    const query = new URLSearchParams()
    if (params?.dateFrom) query.set('dateFrom', params.dateFrom)
    if (params?.dateTo) query.set('dateTo', params.dateTo)
    return fetchApi(`/finance/summary?${query.toString()}`)
  },
}

// ============================================
// EVENTS API
// ============================================

export const eventsApi = {
  list: (params?: { status?: string; upcoming?: boolean }) => {
    const query = new URLSearchParams()
    if (params?.status) query.set('status', params.status)
    if (params?.upcoming) query.set('upcoming', 'true')
    return fetchApi(`/events?${query.toString()}`)
  },
  
  get: (id: string) => fetchApi(`/events/${id}`),
  
  create: (data: Record<string, unknown>) => 
    fetchApi('/events', { method: 'POST', body: data }),
  
  update: (id: string, data: Record<string, unknown>) => 
    fetchApi(`/events/${id}`, { method: 'PUT', body: data }),
  
  delete: (id: string) => 
    fetchApi(`/events/${id}`, { method: 'DELETE' }),
}

// ============================================
// MEDIA API
// ============================================

export const mediaApi = {
  list: (params?: { type?: string }) => {
    const query = new URLSearchParams()
    if (params?.type) query.set('type', params.type)
    return fetchApi(`/media?${query.toString()}`)
  },
  
  get: (id: string) => fetchApi(`/media/${id}`),
  
  create: (data: Record<string, unknown>) => 
    fetchApi('/media', { method: 'POST', body: data }),
  
  delete: (id: string) => 
    fetchApi(`/media/${id}`, { method: 'DELETE' }),
}

// ============================================
// USERS API
// ============================================

export const usersApi = {
  list: (params?: { role?: string }) => {
    const query = new URLSearchParams()
    if (params?.role) query.set('role', params.role)
    return fetchApi(`/users?${query.toString()}`)
  },
  
  get: (id: string) => fetchApi(`/users/${id}`),
  
  create: (data: Record<string, unknown>) => 
    fetchApi('/users', { method: 'POST', body: data }),
  
  update: (id: string, data: Record<string, unknown>) => 
    fetchApi(`/users/${id}`, { method: 'PUT', body: data }),
  
  delete: (id: string) => 
    fetchApi(`/users/${id}`, { method: 'DELETE' }),
}

// ============================================
// DASHBOARD API
// ============================================

export const dashboardApi = {
  stats: () => fetchApi('/dashboard/stats'),
  recentActivity: () => fetchApi('/dashboard/activity'),
}
