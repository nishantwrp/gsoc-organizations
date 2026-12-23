import type { Organization, OrganizationSummary } from "@/types/organization"
import {
  getAllOrganizations,
  getAllYears,
  getFirstTimeYear,
  getOrganizationSummaries,
} from "./data"
import { isFirstTimeOrganization } from "./filter-orgs"
import { FIRST_TIME_ORG_SHORTCUT } from "./program-config"
import {
  MIN_COLLECTION_ORGS,
  formatDisplayLabel,
  getCategoryPath,
  getFilterSlug,
  getOrgPath,
  getTechnologyPath,
  getTopicPath,
  getYearPath,
} from "./slug"
import { buildFilterUrl } from "./url-state"

export interface CollectionStat {
  label: string
  value: string | number
  to?: string
}

export interface CollectionLink {
  to: string
  label: string
}

export interface CollectionFaq {
  question: string
  answer: string
}

export interface SeoCollectionData {
  slug: string
  pagePath: string
  hubLabel?: string
  hubPath?: string
  heading: string
  metaTitle: string
  metaDescription: string
  keywords: string[]
  introText: string
  explorerUrl: string
  stats: CollectionStat[]
  organizations: OrganizationSummary[]
  relatedLinks: CollectionLink[]
  faqs: CollectionFaq[]
}

export interface HubItem {
  label: string
  to: string
  orgCount: number
  activeLatestCount?: number
  latestYear?: string
  projectCount: number
}

export interface YearlyStatRow {
  year: string
  orgCount: number
  totalProjects: number
  avgProjects: string
  medianProjects: number
}

export interface StatsPageData {
  totalUniqueOrgs: number
  earliestYear: string
  latestYear: string
  totalCycles: number
  yearlyStats: YearlyStatRow[]
  totalAllTimeProjects: number
  latestStats: YearlyStatRow
  topOrgsAllTime: Array<{
    name: string
    slug: string
    category: string
    yearsCount: number
    latestYearProjects: number
    totalProjects: number
  }>
  veteranOrgs: Array<{
    name: string
    slug: string
    totalProjects: number
  }>
  topTechnologies: Array<{
    name: string
    displayName: string
    frequency: number
    to: string
  }>
  categoriesSorted: Array<{
    name: string
    frequency: number
    to: string
  }>
}

function getOrgTotalProjects(org: Organization): number {
  return Object.values(org.years).reduce(
    (sum, y) => sum + (y?.num_projects || 0),
    0
  )
}

function sortOrgsForCollection(
  orgs: Organization[],
  latestYear: string,
  focusYear: string | null = null
): Organization[] {
  return [...orgs].sort((a, b) => {
    if (focusYear) {
      const aFocus = a.years[focusYear]?.num_projects ?? 0
      const bFocus = b.years[focusYear]?.num_projects ?? 0
      if (bFocus !== aFocus) return bFocus - aFocus
    }
    const aActive = latestYear in a.years ? 1 : 0
    const bActive = latestYear in b.years ? 1 : 0
    if (bActive !== aActive) return bActive - aActive

    const aTotal = getOrgTotalProjects(a)
    const bTotal = getOrgTotalProjects(b)
    if (bTotal !== aTotal) return bTotal - aTotal

    const aYears = Object.keys(a.years).length
    const bYears = Object.keys(b.years).length
    if (bYears !== aYears) return bYears - aYears

    return a.name.localeCompare(b.name)
  })
}

interface BuiltSeoCollections {
  latestYear: string
  earliestYear: string
  yearCollections: Map<string, SeoCollectionData>
  categoryCollections: Map<string, SeoCollectionData>
  technologyCollections: Map<string, SeoCollectionData>
  topicCollections: Map<string, SeoCollectionData>
  firstTimeCollection: SeoCollectionData
  yearHubItems: HubItem[]
  categoryHubItems: HubItem[]
  techHubItems: HubItem[]
  topicHubItems: HubItem[]
  qualifiedTechnologyNames: Set<string>
  qualifiedTopicNames: Set<string>
  statsData: StatsPageData
}

let cachedCollections: BuiltSeoCollections | null = null

function buildSeoCollections(): BuiltSeoCollections {
  const organizations = getAllOrganizations()
  const summaries = getOrganizationSummaries()
  const summaryBySlug = new Map(summaries.map(s => [s.slug, s]))
  const toSummary = (org: Organization): OrganizationSummary =>
    summaryBySlug.get(org.slug)!

  const byYear = new Map<string, Organization[]>()
  const byCategory = new Map<string, Organization[]>()
  const byTechnology = new Map<string, Organization[]>()
  const byTopic = new Map<string, Organization[]>()

  for (const org of organizations) {
    for (const year of Object.keys(org.years)) {
      const arr = byYear.get(year) ?? []
      arr.push(org)
      byYear.set(year, arr)
    }

    const catArr = byCategory.get(org.category) ?? []
    catArr.push(org)
    byCategory.set(org.category, catArr)

    for (const tech of org.technologies) {
      const arr = byTechnology.get(tech) ?? []
      arr.push(org)
      byTechnology.set(tech, arr)
    }

    for (const topic of org.topics) {
      const arr = byTopic.get(topic) ?? []
      arr.push(org)
      byTopic.set(topic, arr)
    }
  }

  const allYearsAsc = getAllYears()
  const allYearsDesc = [...allYearsAsc].reverse()
  const earliestYear = allYearsAsc[0] ?? "2016"
  const latestYear = allYearsAsc[allYearsAsc.length - 1] ?? "2026"

  const qualifiedTechEntries = Array.from(byTechnology.entries())
    .filter(([, orgs]) => orgs.length >= MIN_COLLECTION_ORGS)
    .sort((a, b) => b[1].length - a[1].length)

  const qualifiedTopicEntries = Array.from(byTopic.entries())
    .filter(([, orgs]) => orgs.length >= MIN_COLLECTION_ORGS)
    .sort((a, b) => b[1].length - a[1].length)

  const qualifiedTechnologyNames = new Set(
    qualifiedTechEntries.map(([name]) => name)
  )
  const qualifiedTopicNames = new Set(
    qualifiedTopicEntries.map(([name]) => name)
  )

  const getRelatedTechLinks = (
    orgs: Organization[],
    excludeTech: string | null = null
  ): CollectionLink[] => {
    const counts = new Map<string, number>()
    for (const org of orgs) {
      for (const tech of org.technologies) {
        if (tech !== excludeTech && qualifiedTechnologyNames.has(tech)) {
          counts.set(tech, (counts.get(tech) ?? 0) + 1)
        }
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tech, count]) => ({
        to: getTechnologyPath(tech),
        label: `${formatDisplayLabel(tech)} (${count})`,
      }))
  }

  // 1. Year collections
  const yearCollections = new Map<string, SeoCollectionData>()
  const yearHubItems: HubItem[] = []

  for (const year of allYearsDesc) {
    const orgs = byYear.get(year) ?? []
    const sortedOrgs = sortOrgsForCollection(orgs, latestYear, year)
    const totalYearProjects = sortedOrgs.reduce(
      (sum, o) => sum + (o.years[year]?.num_projects || 0),
      0
    )
    const firstTimersInYear = sortedOrgs.filter(o => {
      const yrs = Object.keys(o.years).map(Number)
      return Math.min(...yrs) === Number(year)
    })
    const topOrg = sortedOrgs[0]
    const catCounts = new Map<string, number>()
    for (const o of sortedOrgs) {
      catCounts.set(o.category, (catCounts.get(o.category) ?? 0) + 1)
    }
    const topCategories = Array.from(catCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cat]) => cat)

    const pagePath = getYearPath(year)
    yearHubItems.push({
      label: `GSoC ${year}`,
      to: pagePath,
      orgCount: sortedOrgs.length,
      projectCount: totalYearProjects,
    })

    const relatedYears = allYearsDesc
      .filter(y => y !== year)
      .slice(0, 5)
      .map(y => ({
        to: getYearPath(y),
        label: `GSoC ${y} (${(byYear.get(y) ?? []).length})`,
      }))

    yearCollections.set(year, {
      slug: year,
      pagePath,
      hubLabel: "Years",
      hubPath: "/years/",
      heading: `GSoC ${year} Organizations`,
      metaTitle: `GSoC ${year} Organizations List (${sortedOrgs.length} Orgs & ${totalYearProjects.toLocaleString()} Projects)`,
      metaDescription: `Complete list of all ${sortedOrgs.length} Google Summer of Code ${year} mentoring organizations and ${totalYearProjects.toLocaleString()} completed projects. Explore tech stacks, categories, and past projects.`,
      keywords: [
        `gsoc ${year}`,
        `gsoc ${year} organizations`,
        `google summer of code ${year}`,
        `gsoc ${year} projects`,
      ],
      introText: `In Google Summer of Code ${year}, ${sortedOrgs.length} open-source organizations mentored ${totalYearProjects.toLocaleString()} completed projects across categories led by ${topCategories.join(", ")}.`,
      explorerUrl: buildFilterUrl("years", year),
      stats: [
        { label: `Organizations in ${year}`, value: sortedOrgs.length },
        {
          label: `Completed Projects (${year})`,
          value: totalYearProjects.toLocaleString(),
        },
        {
          label: `First Recorded in ${year}`,
          value: firstTimersInYear.length,
        },
        ...(topOrg
          ? [
              {
                label: `Most Projects in ${year}`,
                value: `${topOrg.name} (${topOrg.years[year]?.num_projects ?? 0})`,
                to: getOrgPath(topOrg.name),
              },
            ]
          : []),
      ],
      organizations: sortedOrgs.map(toSummary),
      relatedLinks: [
        ...relatedYears,
        ...getRelatedTechLinks(sortedOrgs).slice(0, 5),
      ],
      faqs: [
        {
          question: `How many organizations participated in GSoC ${year}?`,
          answer: `${sortedOrgs.length} mentoring organizations are recorded in the Google Summer of Code ${year} archive, completing a combined ${totalYearProjects.toLocaleString()} projects.`,
        },
        ...(topOrg
          ? [
              {
                question: `Which organization had the most GSoC ${year} projects?`,
                answer: `${topOrg.name} led GSoC ${year} with ${topOrg.years[year]?.num_projects ?? 0} completed projects, followed by ${sortedOrgs
                  .slice(1, 4)
                  .map(o => `${o.name} (${o.years[year]?.num_projects ?? 0})`)
                  .join(", ")}.`,
              },
            ]
          : []),
        {
          question: `What were the top categories in GSoC ${year}?`,
          answer: `The most represented categories in GSoC ${year} were ${topCategories.join(", ")}.`,
        },
      ],
    })
  }

  // 2. Category collections
  const categoryCollections = new Map<string, SeoCollectionData>()
  const categoryHubItems: HubItem[] = []
  const sortedCategories = Array.from(byCategory.entries()).sort(
    (a, b) => b[1].length - a[1].length
  )

  for (const [category, orgs] of sortedCategories) {
    const slug = getFilterSlug(category)
    if (!slug || categoryCollections.has(slug)) continue

    const sortedOrgs = sortOrgsForCollection(orgs, latestYear)
    const activeLatestCount = sortedOrgs.filter(
      o => latestYear in o.years
    ).length
    const totalProjects = sortedOrgs.reduce(
      (sum, o) => sum + getOrgTotalProjects(o),
      0
    )
    const topOrg = sortedOrgs[0]
    const pagePath = getCategoryPath(category)

    categoryHubItems.push({
      label: category,
      to: pagePath,
      orgCount: sortedOrgs.length,
      activeLatestCount,
      latestYear,
      projectCount: totalProjects,
    })

    const relatedCategories = sortedCategories
      .filter(([cat]) => cat !== category)
      .slice(0, 5)
      .map(([cat, list]) => ({
        to: getCategoryPath(cat),
        label: `${cat} (${list.length})`,
      }))

    categoryCollections.set(slug, {
      slug,
      pagePath,
      hubLabel: "Categories",
      hubPath: "/categories/",
      heading: `${category} GSoC Organizations`,
      metaTitle: `${category} GSoC Organizations (${sortedOrgs.length} Orgs · ${earliestYear}–${latestYear})`,
      metaDescription: `Browse all ${sortedOrgs.length} ${category} organizations in Google Summer of Code (${earliestYear}–${latestYear}), including ${activeLatestCount} active in GSoC ${latestYear} and ${totalProjects.toLocaleString()} completed projects.`,
      keywords: [
        `${category.toLowerCase()} gsoc organizations`,
        `gsoc ${category.toLowerCase()}`,
        `google summer of code ${category.toLowerCase()}`,
      ],
      introText: `Explore ${sortedOrgs.length} Google Summer of Code organizations in the ${category} category (${earliestYear}–${latestYear}), spanning ${totalProjects.toLocaleString()} completed projects with ${activeLatestCount} participating in GSoC ${latestYear}.`,
      explorerUrl: buildFilterUrl("categories", category),
      stats: [
        { label: "Total Organizations", value: sortedOrgs.length },
        { label: `Active in GSoC ${latestYear}`, value: activeLatestCount },
        {
          label: "Completed Projects",
          value: totalProjects.toLocaleString(),
        },
        ...(topOrg
          ? [
              {
                label: "Top Organization",
                value: topOrg.name,
                to: getOrgPath(topOrg.name),
              },
            ]
          : []),
      ],
      organizations: sortedOrgs.map(toSummary),
      relatedLinks: [
        ...getRelatedTechLinks(sortedOrgs).slice(0, 6),
        ...relatedCategories,
      ],
      faqs: [
        {
          question: `How many ${category} organizations have participated in GSoC?`,
          answer: `${sortedOrgs.length} organizations in the ${category} category have participated in Google Summer of Code between ${earliestYear} and ${latestYear}, with ${activeLatestCount} participating in GSoC ${latestYear}.`,
        },
        {
          question: `Which ${category} organizations have completed the most GSoC projects?`,
          answer: `The most prolific ${category} organizations in GSoC are ${sortedOrgs
            .slice(0, 5)
            .map(o => `${o.name} (${getOrgTotalProjects(o)} projects)`)
            .join(", ")}.`,
        },
      ],
    })
  }

  // 3. Technology collections (freq >= MIN_COLLECTION_ORGS)
  const technologyCollections = new Map<string, SeoCollectionData>()
  const techHubItems: HubItem[] = []

  for (const [tech, orgs] of qualifiedTechEntries) {
    const slug = getFilterSlug(tech)
    if (!slug || technologyCollections.has(slug)) continue

    const displayName = formatDisplayLabel(tech)
    const sortedOrgs = sortOrgsForCollection(orgs, latestYear)
    const activeLatestCount = sortedOrgs.filter(
      o => latestYear in o.years
    ).length
    const totalProjects = sortedOrgs.reduce(
      (sum, o) => sum + getOrgTotalProjects(o),
      0
    )
    const topOrg = sortedOrgs[0]
    const pagePath = getTechnologyPath(tech)

    techHubItems.push({
      label: displayName,
      to: pagePath,
      orgCount: sortedOrgs.length,
      activeLatestCount,
      latestYear,
      projectCount: totalProjects,
    })

    technologyCollections.set(slug, {
      slug,
      pagePath,
      hubLabel: "Technologies",
      hubPath: "/technologies/",
      heading: `${displayName} GSoC Organizations`,
      metaTitle: `${displayName} GSoC Organizations (${sortedOrgs.length} Orgs · ${earliestYear}–${latestYear})`,
      metaDescription: `Find all ${sortedOrgs.length} Google Summer of Code organizations using ${displayName} (${earliestYear}–${latestYear}), including ${activeLatestCount} in GSoC ${latestYear}. Compare project counts, years active, and contribution guides.`,
      keywords: [
        `${tech} gsoc organizations`,
        `gsoc ${tech}`,
        `google summer of code ${tech}`,
        `${displayName.toLowerCase()} open source gsoc`,
      ],
      introText: `${sortedOrgs.length} Google Summer of Code organizations list ${displayName} in their tech stack (${earliestYear}–${latestYear}), including ${activeLatestCount} that participated in GSoC ${latestYear} across ${totalProjects.toLocaleString()} archived projects.`,
      explorerUrl: buildFilterUrl("technologies", tech),
      stats: [
        { label: `${displayName} Organizations`, value: sortedOrgs.length },
        { label: `Active in GSoC ${latestYear}`, value: activeLatestCount },
        {
          label: "Total Archived Projects",
          value: totalProjects.toLocaleString(),
        },
        ...(topOrg
          ? [
              {
                label: "Most Active Org",
                value: topOrg.name,
                to: getOrgPath(topOrg.name),
              },
            ]
          : []),
      ],
      organizations: sortedOrgs.map(toSummary),
      relatedLinks: [
        ...getRelatedTechLinks(sortedOrgs, tech),
        { to: getYearPath(latestYear), label: `All GSoC ${latestYear} Orgs` },
        { to: "/stats/", label: "GSoC Program Statistics" },
      ],
      faqs: [
        {
          question: `How many GSoC organizations use ${displayName}?`,
          answer: `${sortedOrgs.length} organizations in the ${earliestYear}–${latestYear} Google Summer of Code archive use ${displayName}, and ${activeLatestCount} of them participated in GSoC ${latestYear}.`,
        },
        {
          question: `Which ${displayName} organizations are most active in GSoC?`,
          answer: `Top ${displayName} organizations by recent participation and completed projects include ${sortedOrgs
            .slice(0, 5)
            .map(
              o =>
                `${o.name} (${Object.keys(o.years).length} yrs, ${getOrgTotalProjects(o)} projects)`
            )
            .join(", ")}.`,
        },
      ],
    })
  }

  // 4. Topic collections (freq >= MIN_COLLECTION_ORGS)
  const topicCollections = new Map<string, SeoCollectionData>()
  const topicHubItems: HubItem[] = []

  for (const [topic, orgs] of qualifiedTopicEntries) {
    const slug = getFilterSlug(topic)
    if (!slug || topicCollections.has(slug)) continue

    const displayName = formatDisplayLabel(topic)
    const sortedOrgs = sortOrgsForCollection(orgs, latestYear)
    const activeLatestCount = sortedOrgs.filter(
      o => latestYear in o.years
    ).length
    const totalProjects = sortedOrgs.reduce(
      (sum, o) => sum + getOrgTotalProjects(o),
      0
    )
    const topOrg = sortedOrgs[0]
    const pagePath = getTopicPath(topic)

    topicHubItems.push({
      label: displayName,
      to: pagePath,
      orgCount: sortedOrgs.length,
      activeLatestCount,
      latestYear,
      projectCount: totalProjects,
    })

    topicCollections.set(slug, {
      slug,
      pagePath,
      hubLabel: "Topics",
      hubPath: "/topics/",
      heading: `${displayName} GSoC Organizations`,
      metaTitle: `${displayName} GSoC Organizations (${sortedOrgs.length} Orgs · ${earliestYear}–${latestYear})`,
      metaDescription: `Discover ${sortedOrgs.length} Google Summer of Code organizations working on ${displayName} (${earliestYear}–${latestYear}), with ${activeLatestCount} active in GSoC ${latestYear}.`,
      keywords: [
        `${topic} gsoc organizations`,
        `gsoc ${topic}`,
        `google summer of code ${topic}`,
      ],
      introText: `Browse ${sortedOrgs.length} Google Summer of Code mentoring organizations tagged with ${displayName} (${earliestYear}–${latestYear}), including ${activeLatestCount} active in GSoC ${latestYear}.`,
      explorerUrl: buildFilterUrl("topics", topic),
      stats: [
        { label: "Total Organizations", value: sortedOrgs.length },
        { label: `Active in GSoC ${latestYear}`, value: activeLatestCount },
        {
          label: "Total Archived Projects",
          value: totalProjects.toLocaleString(),
        },
        ...(topOrg
          ? [
              {
                label: "Top Organization",
                value: topOrg.name,
                to: getOrgPath(topOrg.name),
              },
            ]
          : []),
      ],
      organizations: sortedOrgs.map(toSummary),
      relatedLinks: [
        ...getRelatedTechLinks(sortedOrgs).slice(0, 6),
        { to: "/topics/", label: "All Topics" },
        { to: getYearPath(latestYear), label: `GSoC ${latestYear} Orgs` },
      ],
      faqs: [
        {
          question: `Which GSoC organizations focus on ${displayName}?`,
          answer: `There are ${sortedOrgs.length} GSoC organizations tagged with ${displayName}, led by ${sortedOrgs
            .slice(0, 5)
            .map(o => o.name)
            .join(", ")}.`,
        },
      ],
    })
  }

  // 5. First-time organizations collection
  const firstTimeYear = getFirstTimeYear()
  const firstTimeYearKey = String(firstTimeYear)
  const firstTimeOrgs = sortOrgsForCollection(
    organizations.filter(org =>
      isFirstTimeOrganization(Object.keys(org.years), firstTimeYear)
    ),
    latestYear,
    firstTimeYearKey
  )
  const firstTimeProjects = firstTimeOrgs.reduce(
    (sum, o) => sum + (o.years[firstTimeYearKey]?.num_projects || 0),
    0
  )

  const firstTimeCollection: SeoCollectionData = {
    slug: "first-time-organizations",
    pagePath: "/first-time-organizations/",
    hubLabel: "Years",
    hubPath: "/years/",
    heading: `First-Time GSoC ${firstTimeYear} Organizations`,
    metaTitle: `First-Time GSoC ${firstTimeYear} Organizations (${firstTimeOrgs.length} New Orgs)`,
    metaDescription: `Explore all ${firstTimeOrgs.length} new mentoring organizations participating in Google Summer of Code for the first time in ${firstTimeYear}, including their tech stacks and projects.`,
    keywords: [
      "first time gsoc organizations",
      `new gsoc ${firstTimeYear} organizations`,
      "google summer of code new orgs",
    ],
    introText: `These ${firstTimeOrgs.length} open-source organizations joined Google Summer of Code for the first time in ${firstTimeYear} (based on the ${earliestYear}–${latestYear} archive). New organizations often have lower applicant competition and direct access to core maintainers.`,
    explorerUrl: buildFilterUrl("shortcuts", FIRST_TIME_ORG_SHORTCUT),
    stats: [
      {
        label: `New Organizations (${firstTimeYear})`,
        value: firstTimeOrgs.length,
      },
      {
        label: `Completed Projects (${firstTimeYear})`,
        value: firstTimeProjects.toLocaleString(),
      },
      ...(firstTimeOrgs[0]
        ? [
            {
              label: "Top New Org",
              value: firstTimeOrgs[0].name,
              to: getOrgPath(firstTimeOrgs[0].name),
            },
          ]
        : []),
    ],
    organizations: firstTimeOrgs.map(toSummary),
    relatedLinks: [
      {
        to: getYearPath(firstTimeYear),
        label: `All GSoC ${firstTimeYear} Orgs`,
      },
      { to: "/stats/", label: "Program Statistics" },
      ...getRelatedTechLinks(firstTimeOrgs).slice(0, 5),
    ],
    faqs: [
      {
        question: `How many first-time organizations joined GSoC ${firstTimeYear}?`,
        answer: `${firstTimeOrgs.length} organizations appeared for the first time in GSoC ${firstTimeYear} across the ${earliestYear}–${latestYear} archive, completing ${firstTimeProjects} projects.`,
      },
      {
        question: "Why apply to a first-time GSoC organization?",
        answer:
          "First-time organizations typically receive fewer proposals than well-known veteran organizations, giving engaged contributors a strong opportunity to stand out through early pull requests and community discussions.",
      },
    ],
  }

  // 6. Stats data
  const yearlyStats: YearlyStatRow[] = allYearsAsc.map(year => {
    const yearOrgs = byYear.get(year) ?? []
    const totalProjects = yearOrgs.reduce(
      (sum, o) => sum + (o.years[year]?.num_projects || 0),
      0
    )
    const counts = yearOrgs
      .map(o => o.years[year]?.num_projects || 0)
      .sort((a, b) => a - b)
    const mid = Math.floor(counts.length / 2)
    const medianProjects =
      counts.length === 0
        ? 0
        : counts.length % 2 === 1
          ? counts[mid]
          : (counts[mid - 1] + counts[mid]) / 2

    return {
      year,
      orgCount: yearOrgs.length,
      totalProjects,
      avgProjects: yearOrgs.length
        ? (totalProjects / yearOrgs.length).toFixed(1)
        : "0.0",
      medianProjects,
    }
  })

  const totalAllTimeProjects = yearlyStats.reduce(
    (sum, row) => sum + row.totalProjects,
    0
  )

  const orgsWithTotals = organizations.map(org => {
    const yearsCount = Object.keys(org.years).length
    const totalProjects = getOrgTotalProjects(org)
    return {
      name: org.name,
      slug: org.slug,
      category: org.category,
      yearsCount,
      latestYearProjects: org.years[latestYear]?.num_projects ?? 0,
      totalProjects,
    }
  })

  const topOrgsAllTime = [...orgsWithTotals]
    .sort((a, b) => b.totalProjects - a.totalProjects)
    .slice(0, 20)

  const veteranOrgs = orgsWithTotals
    .filter(o => o.yearsCount === allYearsAsc.length)
    .sort((a, b) => b.totalProjects - a.totalProjects)
    .map(({ name, slug, totalProjects }) => ({ name, slug, totalProjects }))

  const topTechnologies = qualifiedTechEntries
    .slice(0, 15)
    .map(([name, list]) => ({
      name,
      displayName: formatDisplayLabel(name),
      frequency: list.length,
      to: getTechnologyPath(name),
    }))

  const categoriesSorted = sortedCategories.map(([name, list]) => ({
    name,
    frequency: list.length,
    to: getCategoryPath(name),
  }))

  const latestStats = yearlyStats[yearlyStats.length - 1] ?? {
    year: latestYear,
    orgCount: 0,
    totalProjects: 0,
    avgProjects: "0.0",
    medianProjects: 0,
  }

  return {
    latestYear,
    earliestYear,
    yearCollections,
    categoryCollections,
    technologyCollections,
    topicCollections,
    firstTimeCollection,
    yearHubItems,
    categoryHubItems,
    techHubItems,
    topicHubItems,
    qualifiedTechnologyNames,
    qualifiedTopicNames,
    statsData: {
      totalUniqueOrgs: organizations.length,
      earliestYear,
      latestYear,
      totalCycles: allYearsAsc.length,
      yearlyStats,
      totalAllTimeProjects,
      latestStats,
      topOrgsAllTime,
      veteranOrgs,
      topTechnologies,
      categoriesSorted,
    },
  }
}

export function getSeoCollections(): BuiltSeoCollections {
  if (!cachedCollections) {
    cachedCollections = buildSeoCollections()
  }
  return cachedCollections
}

export function getAllSeoPaths(): string[] {
  const c = getSeoCollections()
  return [
    "/stats/",
    "/first-time-organizations/",
    "/years/",
    "/categories/",
    "/technologies/",
    "/topics/",
    ...Array.from(c.yearCollections.values()).map(item => item.pagePath),
    ...Array.from(c.categoryCollections.values()).map(item => item.pagePath),
    ...Array.from(c.technologyCollections.values()).map(item => item.pagePath),
    ...Array.from(c.topicCollections.values()).map(item => item.pagePath),
  ]
}
