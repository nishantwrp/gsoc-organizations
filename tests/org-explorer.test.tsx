import React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { OrgExplorer } from "@/components/org-explorer"
import { ThemeProvider } from "@/context/theme"
import type {
  FilterCatalog,
  OrganizationSummary,
  ProgramConfig,
} from "@/types/organization"

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}))

const MOCK_CONFIG: ProgramConfig = {
  currentYear: 2027,
  programStage: "programAnnounced",
  freshnessWindowYears: 3,
  site: {
    title: "GSoC Organizations",
    siteUrl: "https://www.gsocorganizations.dev",
    description: "Test description",
  },
  notification: {
    enabled: true,
    segments: [{ text: "GSoC 2027 has been announced." }],
  },
  analytics: {
    gtagId: "",
    adClientId: "",
    homeAdSlot: "",
    orgAdSlot: "",
  },
}

const MOCK_ORGS: OrganizationSummary[] = [
  {
    name: "Apache Software Foundation",
    slug: "apache-software-foundation",
    image_url: "https://example.org/apache.png",
    image_background_color: "#ffffff",
    description: "Open source software projects",
    category: "Development tools",
    technologies: ["java", "python"],
    topics: ["cloud"],
    years: ["2024", "2025", "2026"],
    totalProjects: 36,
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
  {
    name: "New AI Lab",
    slug: "new-ai-lab",
    image_url: "https://example.org/ai.png",
    image_background_color: "#ffffff",
    description: "Machine learning research",
    category: "Artificial Intelligence",
    technologies: ["rust"],
    topics: ["machine learning"],
    years: ["2026"],
    totalProjects: 4,
  },
]

const MOCK_CATALOG: FilterCatalog = {
  years: [
    { name: "2026", frequency: 2 },
    { name: "2025", frequency: 2 },
    { name: "2024", frequency: 2 },
  ],
  categories: [
    { name: "Development tools", frequency: 1 },
    { name: "Media", frequency: 1 },
    { name: "Artificial Intelligence", frequency: 1 },
  ],
  technologies: [
    { name: "python", frequency: 2 },
    { name: "java", frequency: 1 },
    { name: "c++", frequency: 1 },
    { name: "rust", frequency: 1 },
  ],
  topics: [
    { name: "cloud", frequency: 1 },
    { name: "graphics", frequency: 1 },
    { name: "machine learning", frequency: 1 },
  ],
  shortcuts: [{ name: "First-time organizations", frequency: 1 }],
}

function renderExplorer(url = "/") {
  window.history.replaceState(null, "", url)
  return render(
    <ThemeProvider>
      <OrgExplorer
        organizations={MOCK_ORGS}
        filterCatalog={MOCK_CATALOG}
        firstTimeYear={2026}
        config={MOCK_CONFIG}
      />
    </ThemeProvider>
  )
}

describe("OrgExplorer interactive flows", () => {
  afterEach(() => {
    cleanup()
    window.history.replaceState(null, "", "/")
  })

  it("renders cleanly without crashing on malformed ?filters= query params (#210)", () => {
    renderExplorer("/?filters=%7Bnot-valid-json")

    expect(screen.getByText("3 total")).toBeInTheDocument()
    expect(screen.getByText("Apache Software Foundation")).toBeInTheDocument()
    expect(screen.getByText("Blender Foundation")).toBeInTheDocument()
    expect(screen.getByText("New AI Lab")).toBeInTheDocument()
  })

  it("filters via sidebar checkbox, updates active chips, and clears all filters", () => {
    renderExplorer("/")

    const firstTimeCheckbox = screen.getByRole("checkbox", {
      name: /First-time organizations/i,
    })
    fireEvent.click(firstTimeCheckbox)

    expect(screen.getByText("1 of 3")).toBeInTheDocument()
    expect(screen.getByText("New AI Lab")).toBeInTheDocument()
    expect(screen.queryByText("Blender Foundation")).not.toBeInTheDocument()

    const clearAllBtn = screen.getByRole("button", { name: "Clear all" })
    fireEvent.click(clearAllBtn)

    expect(screen.getByText("3 total")).toBeInTheDocument()
    expect(screen.getByText("Blender Foundation")).toBeInTheDocument()
  })

  it("hydrates filters from URL and allows sorting and chip removal", () => {
    const encoded = encodeURIComponent(
      JSON.stringify({ technologies: ["Python"] })
    )
    renderExplorer(`/?filters=${encoded}`)

    expect(screen.getByText("2 of 3")).toBeInTheDocument()
    expect(screen.queryByText("New AI Lab")).not.toBeInTheDocument()

    const sortSelect = screen.getByLabelText("Sort")
    fireEvent.change(sortSelect, { target: { value: "projects-desc" } })
    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map(el => el.textContent)
    expect(headings).toEqual([
      "Apache Software Foundation",
      "Blender Foundation",
    ])

    const chipButton = screen.getByTitle("Remove Tech: python")
    fireEvent.click(chipButton)

    expect(screen.getByText("3 total")).toBeInTheDocument()
  })
})
