import { describe, expect, it } from "vitest"
import {
  PROGRAMS,
  buildProgramIcsContent,
  getProgramLiveStatus,
} from "@/data/programs"
import {
  ORG_EXTRAS,
  getGitHubOrgUrl,
  getOrgExtra,
  getUnclaimedGfiUrl,
} from "@/data/org-extras"
import { createOrgFuseIndex } from "@/lib/filter-orgs"
import type { OrganizationSummary } from "@/types/organization"

describe("programs data & helpers", () => {
  it("contains curated programs including GSoC, LFX Mentorship, Outreachy, and C4GT", () => {
    const ids = new Set(PROGRAMS.map(p => p.id))
    expect(PROGRAMS.length).toBeGreaterThanOrEqual(14)
    expect(ids.has("gsoc")).toBe(true)
    expect(ids.has("lfx-mentorship")).toBe(true)
    expect(ids.has("outreachy")).toBe(true)
    expect(ids.has("c4gt")).toBe(true)
  })

  it("computes accurate live statuses for open, soon, rolling, and upcoming windows", () => {
    const gsoc = PROGRAMS.find(p => p.id === "gsoc")!
    const mlh = PROGRAMS.find(p => p.id === "mlh-fellowship")!

    expect(
      getProgramLiveStatus(gsoc, new Date("2027-03-20T12:00:00Z")).key
    ).toBe("open")
    expect(
      getProgramLiveStatus(gsoc, new Date("2027-02-25T12:00:00Z")).key
    ).toBe("soon")
    expect(
      getProgramLiveStatus(gsoc, new Date("2026-12-01T12:00:00Z")).key
    ).toBe("upcoming")
    expect(getProgramLiveStatus(mlh).key).toBe("rolling")
  })

  it("generates valid RFC 5545 .ics calendar content", () => {
    const gsoc = PROGRAMS.find(p => p.id === "gsoc")!
    const mlh = PROGRAMS.find(p => p.id === "mlh-fellowship")!

    const ics = buildProgramIcsContent(gsoc)
    expect(ics).toContain("BEGIN:VCALENDAR")
    expect(ics).toContain("BEGIN:VEVENT")
    expect(ics).toContain("DTSTART;VALUE=DATE:20270315")
    expect(ics).toContain("DTEND;VALUE=DATE:20270316")
    expect(ics).toContain("END:VCALENDAR")
    expect(buildProgramIcsContent(mlh)).toBeNull()
  })
})

describe("org extras & unclaimed GFI URLs", () => {
  it("returns curated extras and builds unclaimed no-PR GitHub issue search URLs", () => {
    expect(Object.keys(ORG_EXTRAS).length).toBeGreaterThanOrEqual(70)
    const cncf = getOrgExtra("CNCF")
    expect(cncf?.github).toBe("cncf")
    expect(cncf?.programs).toContain("LFX Mentorship")

    const url = getUnclaimedGfiUrl("rust-lang", "E-easy")
    expect(url).toContain("https://github.com/search?q=")
    expect(decodeURIComponent(url!)).toContain(
      'org:rust-lang is:issue is:open no:assignee -linked:pr label:"E-easy"'
    )
    expect(getGitHubOrgUrl("cncf")).toBe("https://github.com/cncf")
    expect(getUnclaimedGfiUrl("")).toBeNull()
  })
})

describe("multi-field Fuse search", () => {
  it("matches organizations by technology, topic, and description as well as name", () => {
    const sample: OrganizationSummary[] = [
      {
        name: "Alpha Org",
        slug: "alpha-org",
        image_url: "",
        image_background_color: "#ffffff",
        description: "Distributed cloud telemetry engine",
        category: "Infrastructure and cloud",
        technologies: ["rust", "kubernetes"],
        topics: ["observability"],
        years: ["2026"],
        totalProjects: 10,
      },
      {
        name: "Beta Studio",
        slug: "beta-studio",
        image_url: "",
        image_background_color: "#ffffff",
        description: "Vector graphics editor",
        category: "Media",
        technologies: ["c++"],
        topics: ["design"],
        years: ["2026"],
        totalProjects: 5,
      },
    ]

    const fuse = createOrgFuseIndex(sample)
    expect(fuse.search("kubernetes")[0]?.item.slug).toBe("alpha-org")
    expect(fuse.search("observability")[0]?.item.slug).toBe("alpha-org")
    expect(fuse.search("Vector graphics")[0]?.item.slug).toBe("beta-studio")
  })
})
