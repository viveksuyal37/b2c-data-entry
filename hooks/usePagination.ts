'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export interface PaginationConfig {
  pageSize?: number
  initialPage?: number
}

export interface PaginationState {
  currentPage: number
  pageSize: number
  totalItems: number
  totalPages: number
  startIndex: number
  endIndex: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface PaginationActions {
  goToPage: (page: number) => void
  nextPage: () => void
  previousPage: () => void
  setPageSize: (size: number) => void
  setTotalItems: (total: number) => void
  reset: () => void
}

export interface UsePaginationReturn {
  pagination: PaginationState
  actions: PaginationActions
}

export function usePagination(
  initialTotalItems: number,
  config: PaginationConfig = {}
): UsePaginationReturn {
  const { pageSize: initialPageSize = 10, initialPage = 1 } = config

  const [currentPage, setCurrentPage] = useState(initialPage)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [totalItems, setTotalItemsState] = useState(initialTotalItems)

  // Use refs to avoid recreating actions on every state change
  const stateRef = useRef({ currentPage, pageSize, totalItems })
  useEffect(() => {
    stateRef.current = { currentPage, pageSize, totalItems }
  }, [currentPage, pageSize, totalItems])

  // Update totalItems when initialTotalItems changes
  useEffect(() => {
    setTotalItemsState(initialTotalItems)
  }, [initialTotalItems])

  const pagination = useMemo(() => {
    const totalPages = Math.ceil(totalItems / pageSize)
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = Math.min(startIndex + pageSize, totalItems)

    return {
      currentPage,
      pageSize,
      totalItems,
      totalPages,
      startIndex,
      endIndex,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    }
  }, [totalItems, currentPage, pageSize])

  // Stable actions that don't change reference
  const goToPage = useCallback((page: number) => {
    setCurrentPage(prev => {
      const totalPages = Math.ceil(stateRef.current.totalItems / stateRef.current.pageSize)
      return Math.max(1, Math.min(page, totalPages || 1))
    })
  }, [])

  const nextPage = useCallback(() => {
    setCurrentPage(prev => {
      const totalPages = Math.ceil(stateRef.current.totalItems / stateRef.current.pageSize)
      return prev < totalPages ? prev + 1 : prev
    })
  }, [])

  const previousPage = useCallback(() => {
    setCurrentPage(prev => prev > 1 ? prev - 1 : prev)
  }, [])

  const changePageSize = useCallback((size: number) => {
    setPageSize(size)
    setCurrentPage(1)
  }, [])

  const setTotalItems = useCallback((total: number) => {
    setTotalItemsState(total)
    setCurrentPage(prev => {
      const newTotalPages = Math.ceil(total / stateRef.current.pageSize)
      return prev > newTotalPages && newTotalPages > 0 ? 1 : prev
    })
  }, [])

  const reset = useCallback(() => {
    setCurrentPage(initialPage)
    setPageSize(initialPageSize)
    setTotalItemsState(initialTotalItems)
  }, [initialPage, initialPageSize, initialTotalItems])

  const actions = useMemo(() => ({
    goToPage,
    nextPage,
    previousPage,
    setPageSize: changePageSize,
    setTotalItems,
    reset,
  }), [goToPage, nextPage, previousPage, changePageSize, setTotalItems, reset])

  return {
    pagination,
    actions,
  }
}
