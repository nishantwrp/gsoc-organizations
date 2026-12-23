import { describe, expect, it } from "vitest"
import {
  MIN_COLLECTION_ORGS,
  formatDisplayLabel,
  getCategoryPath,
  getFilterSlug,
  getOrgPath,
  getOrgSlug,
  getTechnologyPath,
  getTopicPath,
  getYearPath,
} from "@/lib/slug"
import { getAllSeoPaths, getSeoCollections } from "@/lib/seo-collections"

describe("slug helpers", () => {
  it("preserves legacy organization slugs", () => {
    expect(getOrgSlug("Apache Software Foundation")).toBe(
      "apache-software-foundation"
    )
    expect(getOrgPath("AboutCode")).toBe("/organization/aboutcode/")
  })

  it("generates collision-free filter slugs for special languages", () => {
    expect(getFilterSlug("c")).toBe("c")
    expect(getFilterSlug("c++")).toBe("cpp")
    expect(getFilterSlug("c#")).toBe("csharp")
    expect(getFilterSlug(".net")).toBe("dotnet")
    expect(getFilterSlug("node.js")).toBe("nodejs")
    expect(getTechnologyPath("c++")).toBe("/technology/cpp/")
    expect(getCategoryPath("Science and medicine")).toBe(
      "/category/science-and-medicine/"
    )
    expect(getTopicPath("machine learning")).toBe("/topic/machine-learning/")
    expect(getYearPath(2026)).toBe("/year/2026/")
  })

  it("formats display labels cleanly", () => {
    expect(formatDisplayLabel("c++")).toBe("C++")
    expect(formatDisplayLabel("javascript")).toBe("JavaScript")
    expect(formatDisplayLabel("ai/ml")).toBe("AI/ML")
    expect(formatDisplayLabel("python")).toBe("Python")
  })
})

describe("SEO collections", () => {
  it("builds year, category, qualified technology, topic, and stats collections", () => {
    const collections = getSeoCollections()
    expect(collections.yearCollections.size).toBeGreaterThanOrEqual(10)
    expect(collections.categoryCollections.size).toBeGreaterThanOrEqual(10)
    expect(collections.technologyCollections.has("cpp")).toBe(true)
    expect(collections.technologyCollections.has("python")).toBe(true)
    for (const col of collections.technologyCollections.values()) {
      expect(col.organizations.length).toBeGreaterThanOrEqual(
        MIN_COLLECTION_ORGS
      )
    }
    for (const col of collections.topicCollections.values()) {
      expect(col.organizations.length).toBeGreaterThanOrEqual(
        MIN_COLLECTION_ORGS
      )
    }
    expect(collections.statsData.totalUniqueOrgs).toBeGreaterThan(500)
    expect(collections.statsData.totalAllTimeProjects).toBeGreaterThan(5000)
  })

  it("produces unique trailing-slash SEO paths", () => {
    const paths = getAllSeoPaths()
    const unique = new Set(paths)
    expect(unique.size).toBe(paths.length)
    expect(paths).toContain("/stats/")
    expect(paths).toContain("/first-time-organizations/")
    expect(paths).toContain("/technologies/")
    expect(paths).toContain("/technology/cpp/")
  })
})
