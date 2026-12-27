import fs from "fs"
import os from "os"
import path from "path"
import { describe, expect, it } from "vitest"

const {
  PROGRAM_STAGES,
  compileData,
  discoverYears,
  getFinalFilterList,
  getFirstTimeShortcutYear,
  getProgramConfig,
  getUnannouncedProjectsYear,
  isValidProgramStage,
  normalizeUrlKey,
} = require("../api/compile-data")
const {
  technologyFilters,
  topicFilters,
  categoryFilters,
  nameFilters,
} = require("../api/filters")
const { validateYearData } = require("../scripts/data-validation")

describe("yearly dataset validation", () => {
  const validData = {
    organizations: [
      {
        name: "Example Org",
        num_projects: 1,
        projects: [
          {
            title: "Example project",
            project_url: "https://example.org/project",
          },
        ],
      },
    ],
  }

  it("accepts matching project counts and required project identity fields", () => {
    expect(validateYearData(validData, 2027)).toEqual([])
  })

  it("reports project count mismatches and invalid counts", () => {
    const data = structuredClone(validData)
    data.organizations[0].num_projects = 2
    expect(validateYearData(data, 2027)).toContain(
      "2027.json: Example Org num_projects (2) does not match projects length (1)"
    )

    data.organizations[0].num_projects = -1
    expect(validateYearData(data, 2027)).toContain(
      "2027.json: Example Org num_projects must be a non-negative integer"
    )
  })

  it("reports projects without a title or project URL", () => {
    const data = structuredClone(validData)
    data.organizations[0].projects[0] = { title: "  ", project_url: "" }
    expect(validateYearData(data, 2027)).toEqual([
      "2027.json: Example Org project at index 0 is missing title",
      "2027.json: Example Org project at index 0 is missing project_url",
    ])
  })
})

describe("config/program.json & programStage", () => {
  it("loads valid centralized program configuration with programStage", () => {
    const config = getProgramConfig()
    expect(typeof config.currentYear).toBe("number")
    expect(config.currentYear).toBeGreaterThanOrEqual(2026)
    expect(isValidProgramStage(config.programStage)).toBe(true)
    expect(PROGRAM_STAGES).toEqual([
      "programAnnounced",
      "orgsAnnounced",
      "projectsAnnounced",
      "programFinished",
    ])
    expect(typeof config.freshnessWindowYears).toBe("number")
    expect(config.site?.title).toBe("GSoC Organizations")
  })

  it("derives unannounced projects year and first-time shortcut year per stage", () => {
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

    // Before 2027.json exists, shortcut falls back to latest available dataset year (2026).
    expect(
      getFirstTimeShortcutYear(
        { currentYear: 2027, programStage: "programAnnounced" },
        [2024, 2025, 2026]
      )
    ).toBe(2026)
    // Once 2027.json exists, shortcut targets 2027.
    expect(
      getFirstTimeShortcutYear(
        { currentYear: 2027, programStage: "orgsAnnounced" },
        [2024, 2025, 2026, 2027]
      )
    ).toBe(2027)
  })
})

describe("api/filters", () => {
  it("normalizes unmapped technology and topic tags to lowercase (fixes Issue #209)", () => {
    expect(technologyFilters.filter("Graphics")).toEqual(["graphics"])
    expect(technologyFilters.filter("graphics")).toEqual(["graphics"])
    expect(topicFilters.filter("Geoinformation")).toEqual(["geoinformation"])
    expect(technologyFilters.filter("   ")).toEqual([])
  })

  it("handles Object.prototype keys safely without colliding", () => {
    expect(technologyFilters.filter("constructor")).toEqual(["constructor"])
    expect(topicFilters.filter("toString")).toEqual(["tostring"])
    expect(categoryFilters.filter("valueOf")).toBe("valueOf")
    expect(nameFilters.filter("constructor")).toBe("constructor")
  })

  it("applies recursive merge filters and detects cycles", () => {
    const result = getFinalFilterList(
      ["vue", "nodejs"],
      technologyFilters.filter
    )
    expect(result).toEqual(["frontend", "javascript", "node.js", "vue.js"])

    expect(() =>
      getFinalFilterList(["a"], x => (x === "a" ? ["b"] : ["a"]))
    ).toThrow(/cycle/i)
  })
})

describe("api/compile-data", () => {
  it("normalizes URLs ignoring protocol and leading www.", () => {
    expect(normalizeUrlKey("https://www.example.org/project/")).toBe(
      "example.org/project/"
    )
    expect(normalizeUrlKey("http://example.org/project/")).toBe(
      "example.org/project/"
    )
    expect(normalizeUrlKey("not-a-valid-url")).toBeNull()
  })

  it("auto-discovers all yearly JSON datasets sorted ascending", () => {
    const years = discoverYears()
    expect(years[0]).toBe(2016)
    expect(years[years.length - 1]).toBeGreaterThanOrEqual(2026)
    expect(years).toEqual([...years].sort((a, b) => a - b))
  })

  it("merges organizations across years by case-insensitive name or normalized URL and applies freshness window", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gsoc-compile-test-"))
    try {
      const makeOrg = (name, url, techs, topics) => ({
        name,
        url,
        image_url: "https://example.org/logo.png",
        image_background_color: "#ffffff",
        description: `${name} desc`,
        category: "Data",
        projects_url: `${url}/projects`,
        num_projects: 1,
        projects: [],
        technologies: techs,
        topics,
        irc_channel: "",
        contact_email: "",
        mailing_list: "",
        twitter_url: "",
        blog_url: "",
        ideas_url: "",
        guide_url: "",
      })

      fs.writeFileSync(
        path.join(tmpDir, "2020.json"),
        JSON.stringify({
          year: 2020,
          organizations: [
            makeOrg("Acme Org", "https://www.acme.org/", ["perl"], ["legacy"]),
          ],
        })
      )
      fs.writeFileSync(
        path.join(tmpDir, "2021.json"),
        JSON.stringify({
          year: 2021,
          organizations: [
            makeOrg("ACME ORG", "https://acme.org/", ["python"], ["science"]),
          ],
        })
      )
      fs.writeFileSync(
        path.join(tmpDir, "2022.json"),
        JSON.stringify({
          year: 2022,
          organizations: [
            makeOrg("Acme Renamed", "http://acme.org/", ["rust"], ["systems"]),
          ],
        })
      )

      const compiled = compileData({
        dataDir: tmpDir,
        freshnessWindowYears: 2,
      })

      expect(compiled).toHaveLength(1)
      expect(compiled[0].name).toBe("Acme Renamed")
      expect(Object.keys(compiled[0].years)).toEqual(["2020", "2021", "2022"])
      // 2020 is outside freshnessWindowYears=2, so perl/legacy should be discarded.
      expect(compiled[0].technologies).toEqual(["python", "rust"])
      expect(compiled[0].topics).toEqual(["science", "systems"])
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  it("compiles real production dataset quickly with zero case-duplicate tags", () => {
    const start = performance.now()
    const orgs = compileData()
    const elapsedMs = performance.now() - start

    expect(orgs.length).toBeGreaterThan(500)
    expect(elapsedMs).toBeLessThan(5000)

    const seenTechs = new Map()
    const seenTopics = new Map()
    for (const org of orgs) {
      for (const tech of org.technologies) {
        const lower = tech.toLowerCase()
        if (seenTechs.has(lower)) {
          expect(seenTechs.get(lower)).toBe(tech)
        } else {
          seenTechs.set(lower, tech)
        }
      }
      for (const topic of org.topics) {
        const lower = topic.toLowerCase()
        if (seenTopics.has(lower)) {
          expect(seenTopics.get(lower)).toBe(topic)
        } else {
          seenTopics.set(lower, topic)
        }
      }
    }
  })

  it("merges known multi-year organization name variants (AOSSIE, Systers, TARDIS, Emory BMI, OpenMS)", () => {
    expect(
      nameFilters.filter(
        "AOSSIE - The Australian National University's Open-Source Software Innovation and Education"
      )
    ).toBe("AOSSIE")

    const orgs = compileData()

    const expectSingleMergedOrg = (pattern, expectedName, expectedYears) => {
      const matches = orgs.filter(org => pattern.test(org.name))
      expect(matches).toHaveLength(1)
      expect(matches[0].name).toBe(expectedName)
      expect(Object.keys(matches[0].years).sort()).toEqual(expectedYears)
    }

    expectSingleMergedOrg(/\baossie\b/i, "AOSSIE", [
      "2016",
      "2017",
      "2018",
      "2019",
      "2020",
      "2021",
      "2022",
      "2023",
      "2024",
      "2025",
      "2026",
    ])
    expectSingleMergedOrg(/\bsysters\b/i, "Systers Community", [
      "2016",
      "2017",
      "2018",
    ])
    expectSingleMergedOrg(/\btardis\b/i, "TARDIS RT Collaboration", [
      "2016",
      "2020",
      "2021",
      "2022",
      "2023",
      "2024",
      "2025",
      "2026",
    ])
    expectSingleMergedOrg(
      /biomedical informatics.*emory/i,
      "Department of Biomedical Informatics, Emory University",
      ["2016", "2019", "2021", "2022", "2023", "2024", "2025"]
    )
    expectSingleMergedOrg(/^openms/i, "OpenMS", ["2025", "2026"])
  })

  it("preserves every raw organization-year record without same-year merge collisions", () => {
    const dataDir = path.resolve(__dirname, "..", "api", "data")
    const years = discoverYears(dataDir)
    let rawCount = 0
    for (const year of years) {
      const data = JSON.parse(
        fs.readFileSync(path.join(dataDir, `${year}.json`), "utf8")
      )
      rawCount += data.organizations.length
    }

    const orgs = compileData()
    const compiledYearCount = orgs.reduce(
      (sum, org) => sum + Object.keys(org.years).length,
      0
    )
    expect(compiledYearCount).toBe(rawCount)
  })
})
