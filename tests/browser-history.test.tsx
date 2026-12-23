import React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import { OrgExplorer } from "@/components/org-explorer"
import { ExploreStateProvider, useExploreState } from "@/context/explore-state"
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
    enabled: false,
    segments: [],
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
    { name: "typescript", frequency: 1 },
    { name: "kotlin", frequency: 1 },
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

function getParsedFiltersFromLocation(): Record<string, string[]> | null {
  const raw = new URLSearchParams(window.location.search).get("filters")
  return raw ? (JSON.parse(raw) as Record<string, string[]>) : null
}

async function goHistory(direction: "back" | "forward") {
  const popstateFired = new Promise<void>(resolve => {
    const onPop = () => {
      window.removeEventListener("popstate", onPop)
      resolve()
    }
    window.addEventListener("popstate", onPop)
  })
  if (direction === "back") {
    window.history.back()
  } else {
    window.history.forward()
  }
  await act(async () => {
    await popstateFired
  })
}

describe("Browser history & URL filter synchronization", () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    cleanup()
    document.documentElement.removeAttribute("data-hydrating-filtered")
    window.history.replaceState(null, "", "/")
  })

  it("appends filter changes to browser history with pushState (never replaceState) and removes ?filters= when cleared", () => {
    renderExplorer("/")

    const pushSpy = vi.spyOn(window.history, "pushState")
    const replaceSpy = vi.spyOn(window.history, "replaceState")
    const initialLength = window.history.length

    const pythonCheckbox = screen.getByRole("checkbox", { name: /python/i })
    const year2026Checkbox = screen.getByRole("checkbox", { name: /2026/i })

    fireEvent.click(pythonCheckbox)
    expect(pushSpy).toHaveBeenCalledTimes(1)
    expect(replaceSpy).not.toHaveBeenCalled()
    expect(window.history.length).toBe(initialLength + 1)
    expect(getParsedFiltersFromLocation()).toMatchObject({
      technologies: ["python"],
      years: [],
    })

    fireEvent.click(year2026Checkbox)
    expect(pushSpy).toHaveBeenCalledTimes(2)
    expect(replaceSpy).not.toHaveBeenCalled()
    expect(window.history.length).toBe(initialLength + 2)
    expect(getParsedFiltersFromLocation()).toMatchObject({
      technologies: ["python"],
      years: ["2026"],
    })
    expect(screen.getByText("1 of 3")).toBeInTheDocument()

    // Unchecking one filter appends another history entry with remaining filter
    fireEvent.click(pythonCheckbox)
    expect(pushSpy).toHaveBeenCalledTimes(3)
    expect(window.history.length).toBe(initialLength + 3)
    expect(getParsedFiltersFromLocation()).toMatchObject({
      technologies: [],
      years: ["2026"],
    })

    // Unchecking the last active filter appends clean "/" without ?filters=
    fireEvent.click(year2026Checkbox)
    expect(pushSpy).toHaveBeenCalledTimes(4)
    expect(window.history.length).toBe(initialLength + 4)
    expect(window.location.search).toBe("")
    expect(window.location.pathname).toBe("/")
    expect(screen.getByText("3 total")).toBeInTheDocument()
  })

  it("appends history entries when toggling filters inside FilterModal and removing active filter chips", () => {
    renderExplorer("/")

    const pushSpy = vi.spyOn(window.history, "pushState")

    // Open Technologies FilterModal (7 choices > 6 default visible)
    fireEvent.click(screen.getByRole("button", { name: "View all (7)" }))
    const dialog = screen.getByRole("dialog", {
      name: "Filter by Technologies",
    })
    const typescriptCheckbox = within(dialog).getByRole("checkbox", {
      name: /typescript/i,
    })

    fireEvent.click(typescriptCheckbox)
    expect(pushSpy).toHaveBeenCalledTimes(1)
    expect(getParsedFiltersFromLocation()?.technologies).toEqual(["typescript"])

    fireEvent.click(within(dialog).getByRole("button", { name: "Done" }))

    // Removing the chip appends clean "/" to browser history
    fireEvent.click(screen.getByTitle("Remove Tech: typescript"))
    expect(pushSpy).toHaveBeenCalledTimes(2)
    expect(window.location.search).toBe("")
  })

  it("restores filters, search input, active chips, and results on browser Back and Forward without pushing extra entries", async () => {
    renderExplorer("/")

    const pushSpy = vi.spyOn(window.history, "pushState")

    // Step 1: select python
    fireEvent.click(screen.getByRole("checkbox", { name: /python/i }))
    expect(screen.getByText("2 of 3")).toBeInTheDocument()

    // Step 2: select 2026
    fireEvent.click(screen.getByRole("checkbox", { name: /2026/i }))
    expect(screen.getByText("1 of 3")).toBeInTheDocument()

    // Step 3: type search query (wait for 180ms debounce)
    const searchInput = screen.getByLabelText(
      "Search organizations"
    ) as HTMLInputElement
    fireEvent.change(searchInput, { target: { value: "apache" } })
    await waitFor(() => {
      expect(new URLSearchParams(window.location.search).get("search")).toBe(
        "apache"
      )
    })

    // Step 4: Clear all (atomic single history entry)
    const callsBeforeClear = pushSpy.mock.calls.length
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }))
    expect(pushSpy).toHaveBeenCalledTimes(callsBeforeClear + 1)
    expect(window.location.search).toBe("")
    expect(searchInput.value).toBe("")
    expect(screen.getByText("3 total")).toBeInTheDocument()

    const totalPushCount = pushSpy.mock.calls.length

    // Back -> step 3 (python + 2026 + search=apache)
    await goHistory("back")
    expect(searchInput.value).toBe("apache")
    expect(screen.getByRole("checkbox", { name: /python/i })).toBeChecked()
    expect(screen.getByRole("checkbox", { name: /2026/i })).toBeChecked()
    expect(screen.getByTitle("Remove Search: apache")).toBeInTheDocument()
    expect(screen.getByText("1 of 3")).toBeInTheDocument()

    // Back -> step 2 (python + 2026, search cleared!)
    await goHistory("back")
    expect(searchInput.value).toBe("")
    expect(screen.queryByTitle(/Remove Search:/)).not.toBeInTheDocument()
    expect(screen.getByRole("checkbox", { name: /python/i })).toBeChecked()
    expect(screen.getByRole("checkbox", { name: /2026/i })).toBeChecked()
    expect(screen.getByText("1 of 3")).toBeInTheDocument()

    // Back -> step 1 (python only)
    await goHistory("back")
    expect(screen.getByRole("checkbox", { name: /python/i })).toBeChecked()
    expect(screen.getByRole("checkbox", { name: /2026/i })).not.toBeChecked()
    expect(screen.getByText("2 of 3")).toBeInTheDocument()

    // Back -> initial "/"
    await goHistory("back")
    expect(screen.getByRole("checkbox", { name: /python/i })).not.toBeChecked()
    expect(screen.getByText("3 total")).toBeInTheDocument()
    expect(window.location.search).toBe("")

    // Forward -> step 1 (python)
    await goHistory("forward")
    expect(screen.getByRole("checkbox", { name: /python/i })).toBeChecked()
    expect(screen.getByText("2 of 3")).toBeInTheDocument()

    // Forward -> step 2 (python + 2026) -> Forward -> step 3 (search=apache)
    await goHistory("forward")
    await goHistory("forward")
    expect(searchInput.value).toBe("apache")
    expect(screen.getByTitle("Remove Search: apache")).toBeInTheDocument()

    // Back/forward navigation must never push duplicate entries
    expect(pushSpy).toHaveBeenCalledTimes(totalPushCount)
  })

  it("debounces search keystrokes into a single history entry and cancels pending debounce on clear or popstate", async () => {
    vi.useFakeTimers()
    renderExplorer("/")

    const pushSpy = vi.spyOn(window.history, "pushState")
    const searchInput = screen.getByLabelText(
      "Search organizations"
    ) as HTMLInputElement

    fireEvent.change(searchInput, { target: { value: "b" } })
    act(() => {
      vi.advanceTimersByTime(60)
    })
    fireEvent.change(searchInput, { target: { value: "bl" } })
    act(() => {
      vi.advanceTimersByTime(60)
    })
    fireEvent.change(searchInput, { target: { value: "blend" } })

    // Still within 180ms of last keystroke -> no pushState yet
    expect(pushSpy).not.toHaveBeenCalled()
    expect(window.location.search).toBe("")

    act(() => {
      vi.advanceTimersByTime(180)
    })
    expect(pushSpy).toHaveBeenCalledTimes(1)
    expect(window.location.search).toBe("?search=blend")
    expect(screen.getByText("1 of 3")).toBeInTheDocument()
    expect(screen.getByText("Blender Foundation")).toBeInTheDocument()

    // Type again, then click "Clear search" before debounce completes
    fireEvent.change(searchInput, { target: { value: "blenderx" } })
    act(() => {
      vi.advanceTimersByTime(50)
    })
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }))

    expect(pushSpy).toHaveBeenCalledTimes(2)
    expect(window.location.search).toBe("")
    expect(searchInput.value).toBe("")
    expect(document.activeElement).toBe(searchInput)

    // Advancing past the original debounce window must NOT push stale "blenderx"
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(pushSpy).toHaveBeenCalledTimes(2)
    expect(window.location.search).toBe("")
  })

  it("cancels pending debounced search if popstate navigates elsewhere before 180ms", () => {
    vi.useFakeTimers()
    renderExplorer("/?search=apache")

    const pushSpy = vi.spyOn(window.history, "pushState")
    const searchInput = screen.getByLabelText(
      "Search organizations"
    ) as HTMLInputElement

    // Start editing search, then simulate browser Back before debounce finishes
    fireEvent.change(searchInput, { target: { value: "stale-query" } })
    expect(searchInput.value).toBe("stale-query")

    act(() => {
      window.history.replaceState(null, "", "/")
      window.dispatchEvent(new PopStateEvent("popstate"))
    })

    expect(searchInput.value).toBe("")

    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(pushSpy).not.toHaveBeenCalled()
    expect(window.location.search).toBe("")
    expect(searchInput.value).toBe("")
  })

  it("preserves search when Sidebar Reset clears filters, and preserves filters when removing the search chip", () => {
    const encoded = encodeURIComponent(
      JSON.stringify({ technologies: ["python"] })
    )
    renderExplorer(`/?filters=${encoded}&search=apache`)

    const pushSpy = vi.spyOn(window.history, "pushState")
    const searchInput = screen.getByLabelText(
      "Search organizations"
    ) as HTMLInputElement

    expect(searchInput.value).toBe("apache")
    expect(screen.getByText("1 of 3")).toBeInTheDocument()

    // Sidebar Reset clears filters only, keeping ?search=apache
    fireEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(pushSpy).toHaveBeenCalledTimes(1)
    expect(window.location.search).toBe("?search=apache")
    expect(searchInput.value).toBe("apache")

    // Re-add a filter while search is active -> URL carries both params
    fireEvent.click(screen.getByRole("checkbox", { name: /2026/i }))
    expect(pushSpy).toHaveBeenCalledTimes(2)
    expect(new URLSearchParams(window.location.search).get("search")).toBe(
      "apache"
    )
    expect(getParsedFiltersFromLocation()?.years).toEqual(["2026"])

    // Removing the Search chip clears search input and param while preserving filters
    fireEvent.click(screen.getByTitle("Remove Search: apache"))
    expect(pushSpy).toHaveBeenCalledTimes(3)
    expect(new URLSearchParams(window.location.search).get("search")).toBeNull()
    expect(getParsedFiltersFromLocation()?.years).toEqual(["2026"])
    expect(searchInput.value).toBe("")
    expect(screen.getByText("2 of 3")).toBeInTheDocument()
  })

  it("preserves pathname and hash fragment when appending filter updates", () => {
    renderExplorer("/#directory")

    const pushSpy = vi.spyOn(window.history, "pushState")
    fireEvent.click(screen.getByRole("checkbox", { name: /rust/i }))

    expect(pushSpy).toHaveBeenCalledTimes(1)
    const pushedUrl = String(pushSpy.mock.calls[0][2])
    expect(pushedUrl).toMatch(/^\/\?filters=.*#directory$/)
    expect(window.location.hash).toBe("#directory")
  })

  it("does not push duplicate history entries on no-op ExploreState actions", () => {
    function ActionProbe() {
      const { clearFilters, removeFilter, resetAll, setSearch } =
        useExploreState()
      return (
        <div>
          <button type="button" onClick={clearFilters}>
            noop-clear
          </button>
          <button type="button" onClick={resetAll}>
            noop-reset
          </button>
          <button
            type="button"
            onClick={() => removeFilter("technologies", "python")}
          >
            noop-remove
          </button>
          <button type="button" onClick={() => setSearch("")}>
            noop-search
          </button>
        </div>
      )
    }

    window.history.replaceState(null, "", "/")
    render(
      <ExploreStateProvider>
        <ActionProbe />
      </ExploreStateProvider>
    )

    const pushSpy = vi.spyOn(window.history, "pushState")
    fireEvent.click(screen.getByText("noop-clear"))
    fireEvent.click(screen.getByText("noop-reset"))
    fireEvent.click(screen.getByText("noop-remove"))
    fireEvent.click(screen.getByText("noop-search"))

    expect(pushSpy).not.toHaveBeenCalled()
  })

  it("hydrates legacy uppercase filters + search from URL and clears data-hydrating-filtered on mount", () => {
    document.documentElement.setAttribute("data-hydrating-filtered", "true")
    const encoded = encodeURIComponent(
      JSON.stringify({
        years: ["2026", 999, ""],
        technologies: ["Python", "python"],
        topics: ["Cloud"],
      })
    )
    renderExplorer(`/?filters=${encoded}&search=apache`)

    expect(
      document.documentElement.hasAttribute("data-hydrating-filtered")
    ).toBe(false)
    expect(
      (screen.getByLabelText("Search organizations") as HTMLInputElement).value
    ).toBe("apache")
    expect(screen.getByTitle("Remove Search: apache")).toBeInTheDocument()
    expect(screen.getByTitle("Remove Year: 2026")).toBeInTheDocument()
    expect(screen.getByTitle("Remove Tech: python")).toBeInTheDocument()
    expect(screen.getByTitle("Remove Topic: cloud")).toBeInTheDocument()
    expect(screen.getByText("1 of 3")).toBeInTheDocument()
    expect(screen.getByText("Apache Software Foundation")).toBeInTheDocument()
  })
})
