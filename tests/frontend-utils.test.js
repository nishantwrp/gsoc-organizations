import { afterEach, describe, expect, it } from "vitest"
import { createOrgChartData } from "../src/utils/chartData"
import {
  createOrgFuseIndex,
  getFilteredOrganizations,
} from "../src/utils/filterOrgs"
import {
  FIRST_TIME_ORG_SHORTCUT,
  getFirstTimeShortcutYear,
  getUnannouncedProjectsYear,
  isParticipatingUnannounced,
} from "../src/utils/programConfig"
import { getFiltersFromSearchUrl } from "../src/store/filters"

const SAMPLE_ORGS = [
  {
    name: "Apache Software Foundation",
    category: "Development tools",
    technologies: ["java", "python"],
    topics: ["cloud", "big data"],
    years: {
      2024: { num_projects: 10 },
      2025: { num_projects: 12 },
      2026: { num_projects: 14 },
    },
    _yearsCount: 3,
    _latestYear: 2026,
    _totalProjects: 36,
  },
  {
    name: "New AI Lab",
    category: "Artificial Intelligence",
    technologies: ["python", "rust"],
    topics: ["machine learning"],
    years: {
      2026: { num_projects: 4 },
    },
    _yearsCount: 1,
    _latestYear: 2026,
    _totalProjects: 4,
  },
  {
    name: "Blender Foundation",
    category: "Media",
    technologies: ["c++", "python"],
    topics: ["graphics"],
    years: {
      2024: { num_projects: 8 },
      2025: { num_projects: 9 },
    },
    _yearsCount: 2,
    _latestYear: 2025,
    _totalProjects: 17,
  },
]

const EMPTY_FILTERS = {
  years: [],
  categories: [],
  technologies: [],
  topics: [],
  shortcuts: [],
}

describe("src/utils/programConfig", () => {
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

describe("src/utils/chartData", () => {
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

describe("src/utils/filterOrgs", () => {
  it("applies intersection on years, union on tech/topics/categories, and dynamic firstTimeYear shortcut", () => {
    const both2025And2026 = getFilteredOrganizations(
      SAMPLE_ORGS,
      "",
      { ...EMPTY_FILTERS, years: ["2025", "2026"] },
      "default"
    )
    expect(both2025And2026.map(o => o.name)).toEqual([
      "Apache Software Foundation",
    ])

    const rustOrCpp = getFilteredOrganizations(
      SAMPLE_ORGS,
      "",
      { ...EMPTY_FILTERS, technologies: ["rust", "c++"] },
      "default"
    )
    expect(rustOrCpp.map(o => o.name)).toEqual([
      "New AI Lab",
      "Blender Foundation",
    ])

    const firstTimers = getFilteredOrganizations(
      SAMPLE_ORGS,
      "",
      { ...EMPTY_FILTERS, shortcuts: [FIRST_TIME_ORG_SHORTCUT] },
      "default",
      { firstTimeYear: 2026 }
    )
    expect(firstTimers.map(o => o.name)).toEqual(["New AI Lab"])
  })

  it("supports memoized Fuse search and all sort modes", () => {
    const fuse = createOrgFuseIndex(SAMPLE_ORGS)
    const searched = getFilteredOrganizations(
      SAMPLE_ORGS,
      "Blendr",
      EMPTY_FILTERS,
      "default",
      { fuse }
    )
    expect(searched.map(o => o.name)).toEqual(["Blender Foundation"])

    expect(
      getFilteredOrganizations(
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
      getFilteredOrganizations(SAMPLE_ORGS, "", EMPTY_FILTERS, "name-asc").map(
        o => o.name
      )
    ).toEqual([
      "Apache Software Foundation",
      "Blender Foundation",
      "New AI Lab",
    ])
  })
})

describe("src/store/filters URL parsing", () => {
  afterEach(() => {
    delete globalThis.window
  })

  it("safely parses malformed URLs and normalizes legacy uppercase tech/topic tags", () => {
    globalThis.window = {
      location: "https://www.gsocorganizations.dev/?filters=%7Bbroken",
    }
    expect(getFiltersFromSearchUrl()).toEqual(EMPTY_FILTERS)

    const encoded = encodeURIComponent(
      JSON.stringify({
        years: ["2026", 123],
        technologies: ["Graphics", "graphics", "Python"],
        topics: ["Machine Learning"],
      })
    )
    globalThis.window = {
      location: `https://www.gsocorganizations.dev/?filters=${encoded}`,
    }
    expect(getFiltersFromSearchUrl()).toEqual({
      ...EMPTY_FILTERS,
      years: ["2026"],
      technologies: ["graphics", "python"],
      topics: ["machine learning"],
    })
  })
})
