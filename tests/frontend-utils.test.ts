import { describe, expect, it } from "vitest"
import { createOrgChartData } from "@/lib/chart-data"
import {
  createOrgFuseIndex,
  filterAndSortOrganizations,
  sortFilterOptions,
} from "@/lib/filter-orgs"
import {
  FIRST_TIME_ORG_SHORTCUT,
  getFirstTimeShortcutYear,
  getUnannouncedProjectsYear,
  isParticipatingUnannounced,
} from "@/lib/program-config"
import {
  buildFilterUrl,
  buildQueryString,
  createEmptyFilters,
  parseFiltersParam,
} from "@/lib/url-state"
import { isNeutralLightColor } from "@/components/org-logo"
import type { OrganizationSummary } from "@/types/organization"

const SAMPLE_ORGS: OrganizationSummary[] = [
  {
    name: "Apache Software Foundation",
    slug: "apache-software-foundation",
    image_url: "https://example.org/apache.png",
    image_background_color: "#ffffff",
    description: "Open source software projects",
    category: "Development tools",
    technologies: ["java", "python"],
    topics: ["cloud", "big data"],
    years: ["2024", "2025", "2026"],
    totalProjects: 36,
  },
  {
    name: "New AI Lab",
    slug: "new-ai-lab",
    image_url: "https://example.org/ai.png",
    image_background_color: "#f8f9fa",
    description: "Machine learning research",
    category: "Artificial Intelligence",
    technologies: ["python", "rust"],
    topics: ["machine learning"],
    years: ["2026"],
    totalProjects: 4,
  },
  {
    name: "Blender Foundation",
    slug: "blender-foundation",
    image_url: "https://example.org/blender.png",
    image_background_color: "#1b2838",
    description: "3D creation suite",
    category: "Media",
    technologies: ["c++", "python"],
    topics: ["graphics"],
    years: ["2024", "2025"],
    totalProjects: 17,
  },
]

const EMPTY_FILTERS = createEmptyFilters()

describe("src/lib/program-config", () => {
  it("handles all four programStage values cleanly", () => {
    expect(
      getUnannouncedProjectsYear({
        currentYear: 2027,
        programStage: "programAnnounced",
      })
    ).toBeNull()
    expect(
      getUnannouncedProjectsYear({
        currentYear: 2027,
        programStage: "orgsAnnounced",
      })
    ).toBe(2027)
    expect(
      getUnannouncedProjectsYear({
        currentYear: 2027,
        programStage: "projectsAnnounced",
      })
    ).toBeNull()
    expect(
      getUnannouncedProjectsYear({
        currentYear: 2027,
        programStage: "programFinished",
      })
    ).toBeNull()

    expect(
      isParticipatingUnannounced(
        { 2027: { projects_url: "https://example.org" } },
        { currentYear: 2027, programStage: "orgsAnnounced" }
      )
    ).toBe(true)
    expect(
      isParticipatingUnannounced(
        { 2027: { projects_url: "https://example.org" } },
        { currentYear: 2027, programStage: "projectsAnnounced" }
      )
    ).toBe(false)

    expect(
      getFirstTimeShortcutYear([2024, 2025, 2026], {
        currentYear: 2027,
        programStage: "programAnnounced",
      })
    ).toBe(2026)
    expect(
      getFirstTimeShortcutYear([2024, 2025, 2026, 2027], {
        currentYear: 2027,
        programStage: "orgsAnnounced",
      })
    ).toBe(2027)
  })
})

describe("src/lib/chart-data", () => {
  it("plots from first participation year without mutating allYears and excludes unannouncedYear when set", () => {
    const allYears = ["2025", "2023", "2024", "2026", "2027"]
    const orgYears = {
      2024: { num_projects: 5 },
      2026: { num_projects: 9 },
      2027: { num_projects: 0 },
    }

    expect(createOrgChartData(allYears, orgYears, 2027)).toEqual({
      years: ["2024", "2025", "2026"],
      numProjects: [5, 0, 9],
    })
    expect(allYears[0]).toBe("2025")

    expect(createOrgChartData(allYears, orgYears, null)).toEqual({
      years: ["2024", "2025", "2026", "2027"],
      numProjects: [5, 0, 9, 0],
    })
  })
})

describe("src/lib/filter-orgs", () => {
  it("applies intersection on years, union on tech/topics/categories, and dynamic firstTimeYear shortcut", () => {
    const both2025And2026 = filterAndSortOrganizations(
      SAMPLE_ORGS,
      "",
      { ...EMPTY_FILTERS, years: ["2025", "2026"] },
      "default"
    )
    expect(both2025And2026.map(o => o.name)).toEqual([
      "Apache Software Foundation",
    ])

    const rustOrCpp = filterAndSortOrganizations(
      SAMPLE_ORGS,
      "",
      { ...EMPTY_FILTERS, technologies: ["rust", "c++"] },
      "default"
    )
    expect(rustOrCpp.map(o => o.name)).toEqual([
      "New AI Lab",
      "Blender Foundation",
    ])

    const firstTimers = filterAndSortOrganizations(
      SAMPLE_ORGS,
      "",
      { ...EMPTY_FILTERS, shortcuts: [FIRST_TIME_ORG_SHORTCUT] },
      "default",
      { firstTimeYear: 2026 }
    )
    expect(firstTimers.map(o => o.name)).toEqual(["New AI Lab"])
  })

  it("supports memoized Fuse search, all sort modes, and selected-first option sorting", () => {
    const fuse = createOrgFuseIndex(SAMPLE_ORGS)
    const searched = filterAndSortOrganizations(
      SAMPLE_ORGS,
      "Blendr",
      EMPTY_FILTERS,
      "default",
      { fuse }
    )
    expect(searched.map(o => o.name)).toEqual(["Blender Foundation"])

    expect(
      filterAndSortOrganizations(
        SAMPLE_ORGS,
        "",
        EMPTY_FILTERS,
        "projects-desc"
      ).map(o => o.name)
    ).toEqual([
      "Apache Software Foundation",
      "Blender Foundation",
      "New AI Lab",
    ])

    expect(
      filterAndSortOrganizations(
        SAMPLE_ORGS,
        "",
        EMPTY_FILTERS,
        "years-desc"
      ).map(o => o.name)
    ).toEqual([
      "Apache Software Foundation",
      "Blender Foundation",
      "New AI Lab",
    ])

    expect(
      filterAndSortOrganizations(SAMPLE_ORGS, "", EMPTY_FILTERS, "recent").map(
        o => o.name
      )
    ).toEqual([
      "Apache Software Foundation",
      "New AI Lab",
      "Blender Foundation",
    ])

    expect(
      filterAndSortOrganizations(
        SAMPLE_ORGS,
        "",
        EMPTY_FILTERS,
        "name-asc"
      ).map(o => o.name)
    ).toEqual([
      "Apache Software Foundation",
      "Blender Foundation",
      "New AI Lab",
    ])

    const sortedOptions = sortFilterOptions(
      [
        { name: "rust", frequency: 10 },
        { name: "python", frequency: 100 },
        { name: "c++", frequency: 50 },
      ],
      ["rust"],
      "frequency"
    )
    expect(sortedOptions.map(o => o.name)).toEqual(["rust", "python", "c++"])
  })
})

describe("src/lib/url-state", () => {
  it("safely parses malformed URLs and normalizes legacy uppercase tech/topic tags", () => {
    expect(parseFiltersParam("{broken")).toEqual(EMPTY_FILTERS)
    expect(parseFiltersParam("[]")).toEqual(EMPTY_FILTERS)
    expect(parseFiltersParam("null")).toEqual(EMPTY_FILTERS)

    const raw = JSON.stringify({
      years: ["2026", 123, ""],
      technologies: ["Graphics", "graphics", "Python"],
      topics: ["Machine Learning"],
    })
    expect(parseFiltersParam(raw)).toEqual({
      ...EMPTY_FILTERS,
      years: ["2026"],
      technologies: ["graphics", "python"],
      topics: ["machine learning"],
    })

    expect(buildQueryString("", EMPTY_FILTERS)).toBe("")
    expect(
      buildQueryString("blender", { ...EMPTY_FILTERS, years: ["2026"] })
    ).toContain("search=blender")
    expect(buildFilterUrl("technologies", "python")).toBe(
      `/?filters=${encodeURIComponent(JSON.stringify({ technologies: ["python"] }))}`
    )
  })
})

describe("src/components/org-logo isNeutralLightColor", () => {
  it("detects neutral light backgrounds for dark-mode adaptive framing", () => {
    expect(isNeutralLightColor()).toBe(true)
    expect(isNeutralLightColor("#ffffff")).toBe(true)
    expect(isNeutralLightColor("#fff")).toBe(true)
    expect(isNeutralLightColor("#f4f5f7")).toBe(true)
    expect(isNeutralLightColor("white")).toBe(true)
    expect(isNeutralLightColor("#1b2838")).toBe(false)
    expect(isNeutralLightColor("#ff4500")).toBe(false)
    expect(isNeutralLightColor("#fef08a")).toBe(false)
  })
})
