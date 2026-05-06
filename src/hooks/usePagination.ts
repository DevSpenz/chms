import { useState, useCallback } from 'react'

export interface PaginationState {
  page: number
  limit: number
}

export interface UsePaginationReturn extends PaginationState {
  setPage: (page: number) => void
  setLimit: (limit: number) => void
  offset: number
  limits: number[]
  changePage: (page: number) => void
}

export function usePagination(defaultLimit = 20): UsePaginationReturn {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(defaultLimit)

  const limits = [10, 20, 50, 100]

  const offset = (page - 1) * limit

  const changePage = useCallback((newPage: number) => {
    setPage(newPage)
  }, [])

  return {
    page,
    limit,
    setPage,
    setLimit,
    offset,
    limits,
    changePage,
  }
}

export interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
}

export function getPaginationRange(info: PaginationInfo) {
  const { page, limit, total, totalPages } = info
  const start = (page - 1) * limit + 1
  const end = Math.min(page * limit, total)
  
  return {
    showing: `Showing ${start}-${end} of ${total}`,
    info: `Page ${page} of ${totalPages}`,
  }
}