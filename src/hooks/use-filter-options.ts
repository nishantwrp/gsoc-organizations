"use client"

import { useMemo, useState } from "react"
import type { FilterOption } from "@/types/organization"
import { createOptionFuseIndex, sortFilterOptions } from "@/lib/filter-orgs"

interface UseFilterOptionsParams {
  choices: readonly FilterOption[]
  selected: readonly string[]
  sortBy: "name" | "frequency"
  order?: "asc" | "desc"
}

export function useFilterOptions({
  choices,
  selected,
  sortBy,
  order = "asc",
}: UseFilterOptionsParams) {
  const [searchQuery, setSearchQuery] = useState("")

  const hasSearch = searchQuery.trim().length > 0

  const fuseIndex = useMemo(
    () => (hasSearch ? createOptionFuseIndex(choices) : null),
    [choices, hasSearch]
  )

  const sortedOptions = useMemo(
    () => sortFilterOptions(choices, selected, sortBy, order),
    [choices, selected, sortBy, order]
  )

  const filteredOptions = useMemo(() => {
    const trimmed = searchQuery.trim()
    if (!trimmed || !fuseIndex) {
      return sortedOptions
    }
    return fuseIndex.search(trimmed).map(result => result.item)
  }, [searchQuery, sortedOptions, fuseIndex])

  return {
    searchQuery,
    setSearchQuery,
    filteredOptions,
  }
}
