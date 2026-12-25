import React from "react"
import fs from "fs"
import path from "path"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react"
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
    { name: "go", frequency: 1 },
    { name: "kotlin", frequency: 1 },
    { name: "typescript", frequency: 1 },
  ],
  topics: [
    { name: "cloud", frequency: 1 },
    { name: "graphics", frequency: 1 },
    { name: "machine learning", frequency: 1 },
  ],
  shortcuts: [{ name: "First-time organizations", frequency: 1 }],
}

function makeManyOrgs(count: number): OrganizationSummary[] {
  return Array.from({ length: count }, (_, idx) => ({
    name: `Organization ${String(idx + 1).padStart(2, "0")}`,
    slug: `organization-${idx + 1}`,
    image_url: `https://example.org/org-${idx + 1}.png`,
    image_background_color: "#ffffff",
    description: `Description ${idx + 1}`,
    category: idx % 2 === 0 ? "Development tools" : "Media",
    technologies: ["python"],
    topics: ["cloud"],
    years: ["2026"],
    totalProjects: count - idx,
  }))
}

function renderExplorer(
  url = "/",
  organizations: OrganizationSummary[] = MOCK_ORGS
) {
  window.history.replaceState(null, "", url)
  return render(
    <ThemeProvider>
      <OrgExplorer
        organizations={organizations}
        filterCatalog={MOCK_CATALOG}
        firstTimeYear={2026}
        config={MOCK_CONFIG}
      />
    </ThemeProvider>
  )
}

describe("OrgExplorer interactive flows", () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    cleanup()
    document.body.style.overflow = ""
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

  it("applies AND intersection for years, OR union for technologies, and recovers from empty state", () => {
    renderExplorer("/")

    // Selecting 2025 + 2026 intersects -> only Apache Software Foundation participated in both
    fireEvent.click(screen.getByRole("checkbox", { name: /2025/i }))
    fireEvent.click(screen.getByRole("checkbox", { name: /2026/i }))
    expect(screen.getByText("1 of 3")).toBeInTheDocument()
    expect(screen.getByText("Apache Software Foundation")).toBeInTheDocument()
    expect(screen.queryByText("Blender Foundation")).not.toBeInTheDocument()
    expect(screen.queryByText("New AI Lab")).not.toBeInTheDocument()

    // Adding rust creates an impossible combination -> empty state
    fireEvent.click(screen.getByRole("checkbox", { name: /rust/i }))
    expect(screen.getByText("0 of 3")).toBeInTheDocument()
    expect(screen.getByText("No matching organizations")).toBeInTheDocument()

    // Empty-state reset button clears filters and URL
    fireEvent.click(
      screen.getByRole("button", { name: /Reset search & filters/i })
    )
    expect(screen.getByText("3 total")).toBeInTheDocument()
    expect(window.location.search).toBe("")

    // Selecting rust + c++ unions -> New AI Lab + Blender Foundation
    fireEvent.click(screen.getByRole("checkbox", { name: /rust/i }))
    fireEvent.click(screen.getByRole("checkbox", { name: /c\+\+/i }))
    expect(screen.getByText("2 of 3")).toBeInTheDocument()
    expect(screen.getByText("Blender Foundation")).toBeInTheDocument()
    expect(screen.getByText("New AI Lab")).toBeInTheDocument()
    expect(
      screen.queryByText("Apache Software Foundation")
    ).not.toBeInTheDocument()
  })

  it("supports '/' shortcut to focus search, ignores '/' inside other inputs, blurs on Escape, and switches Default sort label to Relevance", () => {
    renderExplorer("/")

    const searchInput = screen.getByLabelText("Search organizations")
    const techSearchInput = screen.getByLabelText("Search technologies")
    const sortSelect = screen.getByLabelText("Sort")

    expect(
      within(sortSelect).getByRole("option", { name: "Default" })
    ).toBeInTheDocument()

    // "/" focuses main search when not typing in an input
    fireEvent.keyDown(window, { key: "/" })
    expect(document.activeElement).toBe(searchInput)

    // Escape blurs search input
    fireEvent.keyDown(window, { key: "Escape" })
    expect(document.activeElement).not.toBe(searchInput)

    // "/" with modifier key does not focus search
    fireEvent.keyDown(window, { key: "/", ctrlKey: true })
    expect(document.activeElement).not.toBe(searchInput)

    // "/" while typing in another input (filter search) must NOT steal focus
    techSearchInput.focus()
    expect(document.activeElement).toBe(techSearchInput)
    fireEvent.keyDown(window, { key: "/" })
    expect(document.activeElement).toBe(techSearchInput)

    // With active search URL param, default sort option becomes "Relevance"
    cleanup()
    renderExplorer("/?search=apache")
    expect(
      within(screen.getByLabelText("Sort")).getByRole("option", {
        name: "Relevance",
      })
    ).toBeInTheDocument()
  })

  it("supports collapsing filter sections, inline option search, and full FilterModal lifecycle", () => {
    renderExplorer("/")

    // Collapse & expand Years section
    const yearsToggle = screen.getByRole("button", { name: /Years/i })
    expect(yearsToggle).toHaveAttribute("aria-expanded", "true")
    fireEvent.click(yearsToggle)
    expect(yearsToggle).toHaveAttribute("aria-expanded", "false")
    expect(
      screen.queryByRole("checkbox", { name: /2026/i })
    ).not.toBeInTheDocument()
    fireEvent.click(yearsToggle)
    expect(yearsToggle).toHaveAttribute("aria-expanded", "true")

    // Inline filter search in Technologies (> 6 choices)
    const inlineTechSearch = screen.getByLabelText("Search technologies")
    fireEvent.change(inlineTechSearch, { target: { value: "zzzz-no-match" } })
    expect(screen.getByText("No matches found")).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole("button", { name: "Clear technologies search" })
    )
    expect(screen.queryByText("No matches found")).not.toBeInTheDocument()

    // Open FilterModal via "View all (7)"
    fireEvent.click(screen.getByRole("button", { name: "View all (7)" }))
    const dialog = screen.getByRole("dialog", {
      name: "Filter by Technologies",
    })
    const modalSearch = within(dialog).getByLabelText("Search all technologies")
    expect(document.body.style.overflow).toBe("hidden")
    expect(document.activeElement).toBe(modalSearch)

    // Search inside modal for non-matching query then matching query
    fireEvent.change(modalSearch, { target: { value: "nonexistent" } })
    expect(
      within(dialog).getByText(/No technologies match/i)
    ).toBeInTheDocument()
    fireEvent.change(modalSearch, { target: { value: "typescript" } })
    const tsCheckbox = within(dialog).getByRole("checkbox", {
      name: /typescript/i,
    })
    fireEvent.click(tsCheckbox)
    expect(within(dialog).getByText("1 selected")).toBeInTheDocument()

    // Escape closes modal, restores body overflow, and clears modal search query
    fireEvent.keyDown(window, { key: "Escape" })
    expect(
      screen.queryByRole("dialog", { name: "Filter by Technologies" })
    ).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe("")

    // Re-open modal -> search input is reset; clicking backdrop also closes it
    fireEvent.click(screen.getByRole("button", { name: "View all (7)" }))
    const reopenedDialog = screen.getByRole("dialog", {
      name: "Filter by Technologies",
    })
    expect(
      (
        within(reopenedDialog).getByLabelText(
          "Search all technologies"
        ) as HTMLInputElement
      ).value
    ).toBe("")
    fireEvent.click(reopenedDialog.parentElement as HTMLElement)
    expect(
      screen.queryByRole("dialog", { name: "Filter by Technologies" })
    ).not.toBeInTheDocument()
  })

  it("progressively paginates large org lists (48 initial), supports Load more and IntersectionObserver, and resets batch on sort/filter change", () => {
    let observerCallback:
      | ((entries: IntersectionObserverEntry[]) => void)
      | null = null

    class MockIntersectionObserver {
      constructor(cb: (entries: IntersectionObserverEntry[]) => void) {
        observerCallback = cb
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver)

    const manyOrgs = makeManyOrgs(110)
    renderExplorer("/", manyOrgs)

    expect(screen.getByText("110 total")).toBeInTheDocument()
    expect(screen.getAllByRole("article")).toHaveLength(48)
    expect(
      screen.getByRole("button", { name: "Load more (62 remaining)" })
    ).toBeInTheDocument()

    // Click Load more -> 96 visible
    fireEvent.click(
      screen.getByRole("button", { name: "Load more (62 remaining)" })
    )
    expect(screen.getAllByRole("article")).toHaveLength(96)
    expect(
      screen.getByRole("button", { name: "Load more (14 remaining)" })
    ).toBeInTheDocument()

    // IntersectionObserver loads final batch -> 110 visible, button gone
    act(() => {
      observerCallback?.([
        { isIntersecting: true } as IntersectionObserverEntry,
      ])
    })
    expect(screen.getAllByRole("article")).toHaveLength(110)
    expect(
      screen.queryByRole("button", { name: /Load more/i })
    ).not.toBeInTheDocument()

    // Changing sort resets visible batch back to 48
    fireEvent.change(screen.getByLabelText("Sort"), {
      target: { value: "name-asc" },
    })
    expect(screen.getAllByRole("article")).toHaveLength(48)
  })

  it("toggles mobile sidebar drawer, displays active filter badge, and closes on Escape or dimmer click", () => {
    renderExplorer("/")

    const drawerBtn = screen.getByRole("button", {
      name: "Open filters and menu",
    })
    const sidebar = screen.getByLabelText("Filters and navigation")

    expect(drawerBtn).toHaveAttribute("aria-expanded", "false")
    expect(sidebar).not.toHaveClass("sidebar-sidebar--open")

    // Open drawer
    fireEvent.click(drawerBtn)
    expect(drawerBtn).toHaveAttribute("aria-expanded", "true")
    expect(sidebar).toHaveClass("sidebar-sidebar--open")

    // Select a filter -> active filter badge appears on drawer button
    fireEvent.click(screen.getByRole("checkbox", { name: /python/i }))
    expect(within(drawerBtn).getByText("1")).toBeInTheDocument()

    // Close with Escape
    fireEvent.keyDown(window, { key: "Escape" })
    expect(drawerBtn).toHaveAttribute("aria-expanded", "false")
    expect(sidebar).not.toHaveClass("sidebar-sidebar--open")

    // Re-open and close by clicking backdrop dimmer
    fireEvent.click(drawerBtn)
    expect(sidebar).toHaveClass("sidebar-sidebar--open")
    const dimmer = document.querySelector(".mobile-dimmer") as HTMLElement
    fireEvent.click(dimmer)
    expect(sidebar).not.toHaveClass("sidebar-sidebar--open")
  })

  it("prevents fixed sidebar container from becoming a scroll container when selecting a technology", () => {
    renderExplorer("/")

    const sidebar = screen.getByLabelText("Filters and navigation")
    const javaCheckbox = within(sidebar).getByRole("checkbox", {
      name: /java/i,
    })

    fireEvent.click(javaCheckbox)

    expect(javaCheckbox).toBeChecked()
    expect(within(sidebar).getByText("GSoC Organizations")).toBeInTheDocument()
    expect(
      within(sidebar).getByRole("button", { name: /topics/i })
    ).toBeInTheDocument()
    expect(within(sidebar).getByText(/nishantwrp/i)).toBeInTheDocument()

    const sidebarCss = fs.readFileSync(
      path.join(process.cwd(), "src/components/sidebar.css"),
      "utf8"
    )
    const filterCss = fs.readFileSync(
      path.join(process.cwd(), "src/components/filters/filter.css"),
      "utf8"
    )
    const filterModalCss = fs.readFileSync(
      path.join(process.cwd(), "src/components/filters/filter-modal.css"),
      "utf8"
    )

    const sidebarBlock = sidebarCss.match(
      /\.sidebar-sidebar\s*\{([^}]*)\}/
    )?.[1]
    const sidebarOverflows = [
      ...(sidebarBlock?.matchAll(/\boverflow:\s*([^;\s]+)\s*;/g) ?? []),
    ]
    expect(sidebarOverflows.at(-1)?.[1]).toBe("clip")

    const modalBlock = filterModalCss.match(
      /\.filter-modal-dialog\s*\{([^}]*)\}/
    )?.[1]
    const modalOverflows = [
      ...(modalBlock?.matchAll(/\boverflow:\s*([^;\s]+)\s*;/g) ?? []),
    ]
    expect(modalOverflows.at(-1)?.[1]).toBe("clip")

    expect(filterCss).toMatch(
      /\.filter-option-row\s*\{[^}]*position:\s*relative;/
    )
  })
})
