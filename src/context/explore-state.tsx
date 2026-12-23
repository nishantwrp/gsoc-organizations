"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react"
import type { FilterKey, FilterState } from "@/types/organization"
import {
  buildQueryString,
  countActiveFilters,
  createEmptyFilters,
  parseFiltersParam,
} from "@/lib/url-state"

interface ExploreStateContextValue {
  search: string
  filters: FilterState
  activeFilterCount: number
  setSearch: (query: string) => void
  toggleFilter: (key: FilterKey, value: string) => void
  removeFilter: (key: FilterKey, value: string) => void
  clearFilters: () => void
  resetAll: () => void
}

const ExploreStateContext = createContext<ExploreStateContextValue | null>(null)

const urlListeners = new Set<() => void>()

function subscribeToUrlSearch(listener: () => void): () => void {
  urlListeners.add(listener)
  if (typeof window !== "undefined") {
    window.addEventListener("popstate", listener)
  }
  return () => {
    urlListeners.delete(listener)
    if (typeof window !== "undefined") {
      window.removeEventListener("popstate", listener)
    }
  }
}

function getClientUrlSearch(): string {
  return typeof window !== "undefined" ? window.location.search : ""
}

function getServerUrlSearch(): string {
  return ""
}

function pushUrlSearch(nextQuery: string): void {
  if (typeof window === "undefined") {
    return
  }
  const nextUrl = `${window.location.pathname}${nextQuery}${window.location.hash}`
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`
  if (nextUrl !== currentUrl) {
    window.history.pushState({}, "", nextUrl)
    urlListeners.forEach(listener => listener())
  }
}

export function ExploreStateProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const urlSearch = useSyncExternalStore(
    subscribeToUrlSearch,
    getClientUrlSearch,
    getServerUrlSearch
  )

  const { search, filters } = useMemo(() => {
    const params = new URLSearchParams(urlSearch)
    return {
      search: params.get("search") ?? "",
      filters: parseFiltersParam(params.get("filters")),
    }
  }, [urlSearch])

  const setSearch = useCallback((query: string) => {
    const currentParams = new URLSearchParams(getClientUrlSearch())
    const currentFilters = parseFiltersParam(currentParams.get("filters"))
    pushUrlSearch(buildQueryString(query, currentFilters))
  }, [])

  const toggleFilter = useCallback((key: FilterKey, value: string) => {
    const currentParams = new URLSearchParams(getClientUrlSearch())
    const currentSearch = currentParams.get("search") ?? ""
    const currentFilters = parseFiltersParam(currentParams.get("filters"))
    const currentValues = currentFilters[key]
    const nextFilters: FilterState = {
      ...currentFilters,
      [key]: currentValues.includes(value)
        ? currentValues.filter(item => item !== value)
        : [...currentValues, value],
    }
    pushUrlSearch(buildQueryString(currentSearch, nextFilters))
  }, [])

  const removeFilter = useCallback((key: FilterKey, value: string) => {
    const currentParams = new URLSearchParams(getClientUrlSearch())
    const currentSearch = currentParams.get("search") ?? ""
    const currentFilters = parseFiltersParam(currentParams.get("filters"))
    const nextFilters: FilterState = {
      ...currentFilters,
      [key]: currentFilters[key].filter(item => item !== value),
    }
    pushUrlSearch(buildQueryString(currentSearch, nextFilters))
  }, [])

  const clearFilters = useCallback(() => {
    const currentParams = new URLSearchParams(getClientUrlSearch())
    const currentSearch = currentParams.get("search") ?? ""
    pushUrlSearch(buildQueryString(currentSearch, createEmptyFilters()))
  }, [])

  const resetAll = useCallback(() => {
    pushUrlSearch("")
  }, [])

  const value = useMemo<ExploreStateContextValue>(
    () => ({
      search,
      filters,
      activeFilterCount: countActiveFilters(filters),
      setSearch,
      toggleFilter,
      removeFilter,
      clearFilters,
      resetAll,
    }),
    [
      search,
      filters,
      setSearch,
      toggleFilter,
      removeFilter,
      clearFilters,
      resetAll,
    ]
  )

  return (
    <ExploreStateContext.Provider value={value}>
      {children}
    </ExploreStateContext.Provider>
  )
}

export function useExploreState(): ExploreStateContextValue {
  const ctx = useContext(ExploreStateContext)
  if (!ctx) {
    throw new Error("useExploreState must be used inside ExploreStateProvider")
  }
  return ctx
}

export function useOptionalExploreState(): ExploreStateContextValue | null {
  return useContext(ExploreStateContext)
}
