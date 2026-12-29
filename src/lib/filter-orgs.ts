import Fuse from "fuse.js"
import type {
  FilterOption,
  FilterState,
  OrganizationSummary,
  SortOption,
} from "@/types/organization"
import { FIRST_TIME_ORG_SHORTCUT } from "./program-config"

export function createOrgFuseIndex(
  organizations: readonly OrganizationSummary[]
): Fuse<OrganizationSummary> {
  return new Fuse(organizations, {
    threshold: 0.3,
    ignoreLocation: true,
    keys: [
      { name: "name", weight: 0.55 },
      { name: "technologies", weight: 0.22 },
      { name: "topics", weight: 0.13 },
      { name: "description", weight: 0.1 },
    ],
  })
}

export function createOptionFuseIndex(
  options: readonly FilterOption[]
): Fuse<FilterOption> {
  return new Fuse(options, {
    threshold: 0.3,
    keys: ["name"],
  })
}

export function isFirstTimeOrganization(
  orgYears: readonly string[],
  targetYear: number | null
): boolean {
  if (targetYear === null) {
    return false
  }
  return orgYears.length === 1 && orgYears[0] === String(targetYear)
}

export function filterAndSortOrganizations(
  organizations: readonly OrganizationSummary[],
  searchQuery: string,
  filters: FilterState,
  sortBy: SortOption,
  options: {
    fuse?: Fuse<OrganizationSummary> | null
    firstTimeYear?: number | null
  } = {}
): OrganizationSummary[] {
  const { fuse = null, firstTimeYear = null } = options
  let result: OrganizationSummary[]

  const trimmedQuery = searchQuery.trim()
  if (trimmedQuery !== "") {
    const fuseIndex = fuse ?? createOrgFuseIndex(organizations)
    result = fuseIndex.search(trimmedQuery).map(res => res.item)
  } else {
    result = [...organizations]
  }

  // NOTE: years uses intersection (must match all selected years);
  // categories, technologies, and topics use union within each facet.
  const { years, categories, technologies, topics, shortcuts } = filters

  if (years.length > 0) {
    result = result.filter(org => years.every(year => org.years.includes(year)))
  }

  if (categories.length > 0) {
    const categorySet = new Set(categories)
    result = result.filter(org => categorySet.has(org.category))
  }

  if (technologies.length > 0) {
    const techSet = new Set(technologies)
    result = result.filter(org =>
      org.technologies.some(tech => techSet.has(tech))
    )
  }

  if (topics.length > 0) {
    const topicSet = new Set(topics)
    result = result.filter(org => org.topics.some(topic => topicSet.has(topic)))
  }

  if (shortcuts.length > 0 && firstTimeYear !== null) {
    if (shortcuts.includes(FIRST_TIME_ORG_SHORTCUT)) {
      result = result.filter(org =>
        isFirstTimeOrganization(org.years, firstTimeYear)
      )
    }
  }

  if (sortBy === "name-asc") {
    return [...result].sort((a, b) => a.name.localeCompare(b.name))
  }

  if (sortBy === "years-desc") {
    return [...result].sort(
      (a, b) =>
        b.years.length - a.years.length ||
        b.totalProjects - a.totalProjects ||
        a.name.localeCompare(b.name)
    )
  }

  if (sortBy === "projects-desc") {
    return [...result].sort(
      (a, b) =>
        b.totalProjects - a.totalProjects ||
        b.years.length - a.years.length ||
        a.name.localeCompare(b.name)
    )
  }

  if (sortBy === "recent") {
    const latestYear = (org: OrganizationSummary) =>
      org.years.length > 0 ? Number(org.years[org.years.length - 1]) : 0
    return [...result].sort(
      (a, b) =>
        latestYear(b) - latestYear(a) ||
        b.totalProjects - a.totalProjects ||
        a.name.localeCompare(b.name)
    )
  }

  return result
}

export function sortFilterOptions(
  choices: readonly FilterOption[],
  selected: readonly string[],
  sortBy: "name" | "frequency",
  order: "asc" | "desc" = "asc"
): FilterOption[] {
  const selectedSet = new Set(selected)
  const sortOrder = order === "asc" ? 1 : -1

  return [...choices].sort((a, b) => {
    const aSelected = selectedSet.has(a.name)
    const bSelected = selectedSet.has(b.name)
    if (aSelected !== bSelected) {
      return aSelected ? -1 : 1
    }

    if (sortBy === "name") {
      if (a.name === b.name) return 0
      return (a.name > b.name ? 1 : -1) * sortOrder
    }

    if (a.frequency === b.frequency) {
      if (a.name === b.name) return 0
      return a.name > b.name ? 1 : -1
    }
    return a.frequency > b.frequency ? -1 : 1
  })
}
