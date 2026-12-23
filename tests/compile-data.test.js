import fs from "fs"
import os from "os"
import path from "path"
import { describe, expect, it } from "vitest"

const {
  compileData,
  discoverYears,
  getFinalFilterList,
  getProgramConfig,
  normalizeUrlKey,
} = require("../api/compile-data")
const {
  technologyFilters,
  topicFilters,
  categoryFilters,
  nameFilters,
} = require("../api/filters")

describe("config/program.json", () => {
  it("loads valid centralized program configuration", () => {
    const config = getProgramConfig()
    expect(typeof config.currentYear).toBe("number")
    expect(config.currentYear).toBeGreaterThanOrEqual(2026)
    expect(typeof config.projectsAnnounced).toBe("boolean")
    expect(typeof config.freshnessWindowYears).toBe("number")
    expect(config.site?.title).toBe("GSoC Organizations")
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
})
