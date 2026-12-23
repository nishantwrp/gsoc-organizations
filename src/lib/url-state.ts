import type { FilterKey, FilterState } from "@/types/organization"

export const FILTER_KEYS: readonly FilterKey[] = [
  "years",
  "categories",
  "technologies",
  "topics",
  "shortcuts",
] as const

const LOWERCASE_FILTER_KEYS = new Set<FilterKey>(["technologies", "topics"])

export function createEmptyFilters(): FilterState {
  return {
    years: [],
    categories: [],
    technologies: [],
    topics: [],
    shortcuts: [],
  }
}

export function countActiveFilters(filters: FilterState): number {
  return FILTER_KEYS.reduce((total, key) => total + filters[key].length, 0)
}

export function hasActiveFilters(filters: FilterState): boolean {
  return countActiveFilters(filters) > 0
}

export function parseFiltersParam(raw: string | null): FilterState {
  const result = createEmptyFilters()
  if (!raw) {
    return result
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return result
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return result
  }

  const record = parsed as Record<string, unknown>
  for (const key of FILTER_KEYS) {
    const value = record[key]
    if (!Array.isArray(value)) {
      continue
    }

    const seen = new Set<string>()
    const normalized: string[] = []
    for (const item of value) {
      if (typeof item !== "string") {
        continue
      }
      const trimmed = item.trim()
      if (!trimmed) {
        continue
      }
      const finalValue = LOWERCASE_FILTER_KEYS.has(key)
        ? trimmed.toLowerCase()
        : trimmed
      if (!seen.has(finalValue)) {
        seen.add(finalValue)
        normalized.push(finalValue)
      }
    }
    result[key] = normalized
  }

  return result
}

export function serializeFiltersParam(filters: FilterState): string | null {
  if (!hasActiveFilters(filters)) {
    return null
  }
  return JSON.stringify(filters)
}

export function buildQueryString(search: string, filters: FilterState): string {
  const params = new URLSearchParams()
  const serializedFilters = serializeFiltersParam(filters)
  if (serializedFilters) {
    params.set("filters", serializedFilters)
  }
  if (search) {
    params.set("search", search)
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ""
}

export function buildFilterUrl(filterKey: FilterKey, value: string): string {
  const payload = { [filterKey]: [value] }
  return `/?filters=${encodeURIComponent(JSON.stringify(payload))}`
}
