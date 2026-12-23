import type {
  FilterCatalog,
  FilterOption,
  Organization,
  OrganizationSummary,
  OrganizationYear,
  ProgramConfig,
} from "@/types/organization"
import { getOrgSlug } from "./slug"
import {
  FIRST_TIME_ORG_SHORTCUT,
  getFirstTimeShortcutYear,
} from "./program-config"
import { isFirstTimeOrganization } from "./filter-orgs"

// eslint-disable-next-line @typescript-eslint/no-require-imports
const compileDataModule = require("../../api/compile-data") as {
  compileData: () => Array<Omit<Organization, "slug">>
  getProgramConfig: () => ProgramConfig
}

interface CachedDataset {
  config: ProgramConfig
  organizations: Organization[]
  bySlug: Map<string, Organization>
  summaries: OrganizationSummary[]
  filters: FilterCatalog
  firstTimeYear: number
}

let cachedDataset: CachedDataset | null = null

function countFrequencies(counts: Map<string, number>): FilterOption[] {
  return Array.from(counts.entries()).map(([name, frequency]) => ({
    name,
    frequency,
  }))
}

function buildDataset(): CachedDataset {
  const config = compileDataModule.getProgramConfig()
  const rawOrgs = compileDataModule.compileData()

  const organizations: Organization[] = []
  const bySlug = new Map<string, Organization>()
  const summaries: OrganizationSummary[] = []

  const yearCounts = new Map<string, number>()
  const categoryCounts = new Map<string, number>()
  const techCounts = new Map<string, number>()
  const topicCounts = new Map<string, number>()

  for (const rawOrg of rawOrgs) {
    const slug = getOrgSlug(rawOrg.name)

    // Strip full HTML project descriptions from static page props to keep page bundles compact.
    const compactYears: Record<string, OrganizationYear> = {}
    let totalProjects = 0
    for (const [year, yearData] of Object.entries(rawOrg.years)) {
      totalProjects += yearData.num_projects || 0
      compactYears[year] = {
        projects_url: yearData.projects_url,
        num_projects: yearData.num_projects,
        projects: yearData.projects.map(project => ({
          title: project.title,
          short_description: project.short_description,
          student_name: project.student_name,
          code_url: project.code_url,
          project_url: project.project_url,
        })),
      }
    }

    const org: Organization = {
      ...rawOrg,
      slug,
      years: compactYears,
    }

    organizations.push(org)
    bySlug.set(slug, org)

    const orgYears = Object.keys(org.years).sort(
      (a, b) => Number(a) - Number(b)
    )

    summaries.push({
      name: org.name,
      slug: org.slug,
      image_url: org.image_url,
      image_background_color: org.image_background_color,
      description: org.description,
      category: org.category,
      topics: org.topics,
      technologies: org.technologies,
      years: orgYears,
      totalProjects,
    })

    categoryCounts.set(
      org.category,
      (categoryCounts.get(org.category) ?? 0) + 1
    )

    for (const year of orgYears) {
      yearCounts.set(year, (yearCounts.get(year) ?? 0) + 1)
    }

    for (const tech of org.technologies) {
      techCounts.set(tech, (techCounts.get(tech) ?? 0) + 1)
    }

    for (const topic of org.topics) {
      topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1)
    }
  }

  const allYears = Array.from(yearCounts.keys()).map(y =>
    Number.parseInt(y, 10)
  )
  const firstTimeYear = getFirstTimeShortcutYear(allYears, config)
  const firstTimeCount = summaries.filter(org =>
    isFirstTimeOrganization(org.years, firstTimeYear)
  ).length

  const filters: FilterCatalog = {
    years: countFrequencies(yearCounts),
    categories: countFrequencies(categoryCounts),
    technologies: countFrequencies(techCounts),
    topics: countFrequencies(topicCounts),
    shortcuts:
      firstTimeCount > 0
        ? [{ name: FIRST_TIME_ORG_SHORTCUT, frequency: firstTimeCount }]
        : [],
  }

  return {
    config,
    organizations,
    bySlug,
    summaries,
    filters,
    firstTimeYear,
  }
}

function getDataset(): CachedDataset {
  if (!cachedDataset) {
    cachedDataset = buildDataset()
  }
  return cachedDataset
}

export function getProgramConfig(): ProgramConfig {
  return getDataset().config
}

export function getAllOrganizations(): Organization[] {
  return getDataset().organizations
}

export function getOrganizationBySlug(slug: string): Organization | undefined {
  return getDataset().bySlug.get(slug)
}

export function getOrganizationSummaries(): OrganizationSummary[] {
  return getDataset().summaries
}

export function getFilterCatalog(): FilterCatalog {
  return getDataset().filters
}

export function getFirstTimeYear(): number {
  return getDataset().firstTimeYear
}

export function getAllYears(): string[] {
  return getDataset()
    .filters.years.map(item => item.name)
    .sort((a, b) => Number(a) - Number(b))
}
