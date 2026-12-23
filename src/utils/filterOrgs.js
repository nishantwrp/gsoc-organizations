import Fuse from "fuse.js"

export const createOrgFuseIndex = organizations => {
  return new Fuse(organizations, {
    threshold: 0.3,
    keys: ["name"],
  })
}

export const getFilteredOrganizations = (
  organizations,
  searchQuery,
  filters,
  sortBy,
  { fuse = null, firstTimeYear = null } = {}
) => {
  let filteredOrganizations = organizations

  if (searchQuery !== "") {
    const fuseIndex = fuse || createOrgFuseIndex(organizations)
    filteredOrganizations = fuseIndex.search(searchQuery).map(res => res.item)
  }

  // NOTE: YEARS - intersection, REST - union.
  const { years, categories, technologies, topics, shortcuts } = filters

  if (years.length > 0) {
    filteredOrganizations = filteredOrganizations.filter(organization => {
      const orgYears = organization.years || {}
      return years.every(year =>
        Object.prototype.hasOwnProperty.call(orgYears, year)
      )
    })
  }

  if (categories.length > 0) {
    const categorySet = new Set(categories)
    filteredOrganizations = filteredOrganizations.filter(organization =>
      categorySet.has(organization.category)
    )
  }

  if (technologies.length > 0) {
    const techSet = new Set(technologies)
    filteredOrganizations = filteredOrganizations.filter(organization =>
      organization.technologies.some(tech => techSet.has(tech))
    )
  }

  if (topics.length > 0) {
    const topicSet = new Set(topics)
    filteredOrganizations = filteredOrganizations.filter(organization =>
      organization.topics.some(topic => topicSet.has(topic))
    )
  }

  if (shortcuts.length > 0 && firstTimeYear !== null) {
    const targetYear = String(firstTimeYear)
    filteredOrganizations = filteredOrganizations.filter(organization => {
      const orgYears = Object.keys(organization.years || {})
      return orgYears.length === 1 && orgYears[0] === targetYear
    })
  }

  if (sortBy === "name-asc") {
    return [...filteredOrganizations].sort((a, b) =>
      a.name.localeCompare(b.name)
    )
  }

  if (sortBy === "years-desc") {
    return [...filteredOrganizations].sort(
      (a, b) =>
        b._yearsCount - a._yearsCount ||
        b._totalProjects - a._totalProjects ||
        a.name.localeCompare(b.name)
    )
  }

  if (sortBy === "projects-desc") {
    return [...filteredOrganizations].sort(
      (a, b) =>
        b._totalProjects - a._totalProjects ||
        b._yearsCount - a._yearsCount ||
        a.name.localeCompare(b.name)
    )
  }

  if (sortBy === "recent") {
    return [...filteredOrganizations].sort(
      (a, b) =>
        b._latestYear - a._latestYear ||
        b._totalProjects - a._totalProjects ||
        a.name.localeCompare(b.name)
    )
  }

  return filteredOrganizations
}
