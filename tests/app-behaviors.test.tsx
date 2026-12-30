import React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react"
import { ThemeProvider } from "@/context/theme"
import { ThemeToggle } from "@/components/theme-toggle"
import { OrgCard } from "@/components/org-card"
import { OrgInfo } from "@/components/org-info"
import { OrgLogo } from "@/components/org-logo"
import { ProjectsSection } from "@/components/projects-section"
import { ProjectCard } from "@/components/project-card"
import { ErrorBoundary } from "@/components/error-boundary"
import { PwaUpdatePopup } from "@/components/pwa-update-popup"
import { buildFilterUrl } from "@/lib/url-state"
import type {
  Organization,
  OrganizationSummary,
  OrganizationYear,
  ProgramConfig,
  Project,
} from "@/types/organization"

const mockPush = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}))

const mockSwListeners = new Set<(state: { isVisible: boolean }) => void>()
const mockApplySwUpdate = vi.fn()
const mockDismissSwUpdate = vi.fn(() => {
  mockSwState = { isVisible: false }
  mockSwListeners.forEach(fn => fn(mockSwState))
})
let mockSwState = { isVisible: false }

vi.mock("@/utils/serviceWorkerUpdate", () => ({
  initServiceWorkerUpdateMonitor: () => () => {},
  getServiceWorkerUpdateState: () => mockSwState,
  subscribeToServiceWorkerUpdate: (
    listener: (state: { isVisible: boolean }) => void
  ) => {
    mockSwListeners.add(listener)
    return () => {
      mockSwListeners.delete(listener)
    }
  },
  notifyServiceWorkerUpdateReady: () => {
    mockSwState = { isVisible: true }
    mockSwListeners.forEach(fn => fn(mockSwState))
  },
  dismissServiceWorkerUpdate: () => mockDismissSwUpdate(),
  applyServiceWorkerUpdate: () => mockApplySwUpdate(),
}))

function triggerSwUpdateReady() {
  mockSwState = { isVisible: true }
  mockSwListeners.forEach(fn => fn(mockSwState))
}

function createMatchMediaMock(initialMatches: boolean) {
  let matches = initialMatches
  const listeners = new Set<(event: MediaQueryListEvent) => void>()

  const mql = {
    get matches() {
      return matches
    },
    media: "",
    onchange: null,
    addEventListener: (
      _type: string,
      listener: (event: MediaQueryListEvent) => void
    ) => {
      listeners.add(listener)
    },
    removeEventListener: (
      _type: string,
      listener: (event: MediaQueryListEvent) => void
    ) => {
      listeners.delete(listener)
    },
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }

  return {
    matchMedia: vi.fn(() => mql),
    setMatches(next: boolean) {
      matches = next
      listeners.forEach(fn => fn({ matches: next } as MediaQueryListEvent))
    },
  }
}

const BASE_CONFIG: ProgramConfig = {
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

const SAMPLE_ORG: Organization = {
  name: "Blender Foundation",
  slug: "blender-foundation",
  url: "https://www.blender.org/",
  image_url: "https://example.org/blender.png",
  image_background_color: "#1b2838",
  description: "Free and open 3D creation suite",
  category: "Media",
  topics: ["graphics", "3d"],
  technologies: ["c++", "python"],
  irc_channel: "https://chat.blender.org",
  contact_email: "mailto:gsoc@blender.org",
  mailing_list: "",
  twitter_url: "https://x.com/blender",
  blog_url: "",
  ideas_url: "https://wiki.blender.org/ideas",
  guide_url: "https://wiki.blender.org/guide",
  years: {
    "2025": {
      projects_url: "https://summerofcode.withgoogle.com/archive/2025/blender",
      num_projects: 1,
      projects: [
        {
          title: "Vulkan Backend",
          short_description: "GPU acceleration work",
          student_name: "Alice",
          code_url: "https://git.blender.org/vulkan",
          project_url: "https://summerofcode.withgoogle.com/p/1",
        },
      ],
    },
    "2027": {
      projects_url: "https://summerofcode.withgoogle.com/programs/2027/blender",
      num_projects: 0,
      projects: [],
    },
    "2026": {
      projects_url: "https://summerofcode.withgoogle.com/archive/2026/blender",
      num_projects: 5,
      projects: [
        {
          title: "Geometry Nodes Solver",
          short_description: "Physics simulation nodes",
          student_name: "Bob",
          code_url: "https://git.blender.org/geo",
          project_url: "https://summerofcode.withgoogle.com/p/2",
        },
        {
          title: "UV Packing Speedup",
          short_description: "Faster island packing",
          student_name: "Carol",
          code_url: "",
          project_url: "https://summerofcode.withgoogle.com/p/3",
        },
        {
          title: "Cycles Metal Improvements",
          short_description: "Apple Silicon raytracing",
          student_name: "Dan",
          code_url: "https://git.blender.org/metal",
          project_url: "https://summerofcode.withgoogle.com/p/4",
        },
        {
          title: "Grease Pencil Brush Engine",
          short_description: "2D animation strokes",
          student_name: "Eve",
          code_url: "https://git.blender.org/gp",
          project_url: "https://summerofcode.withgoogle.com/p/5",
        },
        {
          title: "USD Importer Enhancements",
          short_description: "Universal Scene Description support",
          student_name: "Frank",
          code_url: "https://git.blender.org/usd",
          project_url: "https://summerofcode.withgoogle.com/p/6",
        },
      ],
    },
  },
}

afterEach(() => {
  cleanup()
  mockPush.mockReset()
  mockApplySwUpdate.mockReset()
  mockDismissSwUpdate.mockClear()
  mockSwState = { isVisible: false }
  mockSwListeners.clear()
  document.documentElement.removeAttribute("data-theme")
  window.localStorage.clear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("ThemeProvider & ThemeToggle", () => {
  it("toggles data-theme, persists preference to localStorage, and updates accessible labels", () => {
    const media = createMatchMediaMock(false)
    vi.stubGlobal("matchMedia", media.matchMedia)

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    )

    const toggleBtn = screen.getByRole("button", {
      name: "Switch to dark mode",
    })
    expect(toggleBtn).toHaveTextContent("Dark")

    fireEvent.click(toggleBtn)
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark")
    expect(window.localStorage.getItem("gsoc-orgs-theme")).toBe("dark")
    expect(
      screen.getByRole("button", { name: "Switch to light mode" })
    ).toHaveTextContent("Light")

    fireEvent.click(
      screen.getByRole("button", { name: "Switch to light mode" })
    )
    expect(document.documentElement.getAttribute("data-theme")).toBe("light")
    expect(window.localStorage.getItem("gsoc-orgs-theme")).toBe("light")
  })

  it("reveals the new theme from the toggle and cleans up afterwards", async () => {
    const media = createMatchMediaMock(false)
    vi.stubGlobal("matchMedia", media.matchMedia)
    const root = document.documentElement
    let finish = () => {}
    const startViewTransition = vi.fn((update: () => void) => {
      update()
      return {
        ready: Promise.reject(new Error("skipped")),
        finished: new Promise<void>(resolve => {
          finish = resolve
        }),
      }
    })
    Object.defineProperty(document, "startViewTransition", {
      value: startViewTransition,
      configurable: true,
    })

    try {
      render(
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      )
      fireEvent.click(
        screen.getByRole("button", { name: "Switch to dark mode" })
      )

      expect(startViewTransition).toHaveBeenCalledTimes(1)
      expect(root.getAttribute("data-theme")).toBe("dark")
      expect(root.hasAttribute("data-theme-reveal")).toBe(true)

      await act(async () => finish())
      expect(root.hasAttribute("data-theme-reveal")).toBe(false)
    } finally {
      Reflect.deleteProperty(document, "startViewTransition")
    }
  })

  it("follows system prefers-color-scheme until the user explicitly chooses a theme", () => {
    const media = createMatchMediaMock(false)
    vi.stubGlobal("matchMedia", media.matchMedia)

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    )

    expect(
      screen.getByRole("button", { name: "Switch to dark mode" })
    ).toBeInTheDocument()

    // System switches to dark while no explicit localStorage preference exists
    act(() => {
      media.setMatches(true)
    })
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark")
    expect(
      screen.getByRole("button", { name: "Switch to light mode" })
    ).toBeInTheDocument()

    // User explicitly switches to light (persisted in localStorage)
    fireEvent.click(
      screen.getByRole("button", { name: "Switch to light mode" })
    )
    expect(document.documentElement.getAttribute("data-theme")).toBe("light")

    // Subsequent system change back to dark is ignored because user saved explicit preference
    act(() => {
      media.setMatches(true)
    })
    expect(document.documentElement.getAttribute("data-theme")).toBe("light")
  })

  it("syncs the theme when it is changed or cleared in another tab", () => {
    const media = createMatchMediaMock(false)
    vi.stubGlobal("matchMedia", media.matchMedia)

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    )
    const dispatchStorage = (key: string | null, newValue: string | null) =>
      act(() => {
        window.dispatchEvent(new StorageEvent("storage", { key, newValue }))
      })

    dispatchStorage("unrelated-key", "dark")
    expect(document.documentElement.getAttribute("data-theme")).not.toBe("dark")

    dispatchStorage("gsoc-orgs-theme", "dark")
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark")
    expect(
      screen.getByRole("button", { name: "Switch to light mode" })
    ).toBeInTheDocument()

    // Cleared storage falls back to the system preference
    dispatchStorage(null, null)
    expect(document.documentElement.getAttribute("data-theme")).toBe("light")
  })

  it("handles localStorage errors gracefully without crashing", () => {
    const media = createMatchMediaMock(false)
    vi.stubGlobal("matchMedia", media.matchMedia)
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError")
    })
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError")
    })

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    )

    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }))
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark")
  })
})

describe("OrgCard navigation and presentation", () => {
  const richOrg: OrganizationSummary = {
    name: "New AI Lab",
    slug: "new-ai-lab",
    image_url: "https://example.org/ai.png",
    image_background_color: "#ffffff",
    description: "Machine learning research",
    category: "Artificial Intelligence",
    technologies: ["python", "rust", "c++", "cuda", "pytorch", "jax", "onnx"],
    topics: ["machine learning"],
    years: ["2026"],
    totalProjects: 1,
  }

  it("shows New badge for first-time orgs, caps visible technologies to 5 with +N more, and formats singular project count", () => {
    render(<OrgCard data={richOrg} firstTimeYear={2026} />)

    expect(screen.getByText("New in 2026")).toBeInTheDocument()
    expect(screen.getByText("1 project")).toBeInTheDocument()
    expect(screen.getByText("+2 more")).toBeInTheDocument()
    expect(screen.getByText("pytorch")).toBeInTheDocument()
    expect(screen.queryByText("jax")).not.toBeInTheDocument()

    const link = screen.getByRole("link")
    expect(link).toHaveAttribute("href", "/organization/new-ai-lab/")
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noreferrer")
  })

  it("opens in new tab on desktop, navigates in same tab via router.push on mobile, and respects modifier keys", () => {
    // Desktop viewport: matchMedia('(max-width: 991px)').matches === false
    vi.stubGlobal("matchMedia", createMatchMediaMock(false).matchMedia)
    const { rerender } = render(<OrgCard data={richOrg} firstTimeYear={2026} />)

    const desktopLink = screen.getByRole("link")
    const desktopEvent = new MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      button: 0,
    })
    desktopLink.dispatchEvent(desktopEvent)
    expect(desktopEvent.defaultPrevented).toBe(false)
    expect(mockPush).not.toHaveBeenCalled()

    // Mobile viewport: matchMedia('(max-width: 991px)').matches === true
    vi.stubGlobal("matchMedia", createMatchMediaMock(true).matchMedia)
    rerender(<OrgCard data={richOrg} firstTimeYear={2026} />)

    const mobileLink = screen.getByRole("link")

    // Modifier click on mobile is NOT hijacked
    const ctrlClick = new MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      button: 0,
      ctrlKey: true,
    })
    mobileLink.dispatchEvent(ctrlClick)
    expect(ctrlClick.defaultPrevented).toBe(false)
    expect(mockPush).not.toHaveBeenCalled()

    // Plain left click on mobile prevents default and uses client router
    const plainClick = new MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      button: 0,
    })
    mobileLink.dispatchEvent(plainClick)
    expect(plainClick.defaultPrevented).toBe(true)
    expect(mockPush).toHaveBeenCalledWith("/organization/new-ai-lab/")
  })
})

describe("OrgInfo detail card", () => {
  it("links category, technologies, and topics back to filtered directory URLs and sorts years descending", () => {
    render(<OrgInfo data={SAMPLE_ORG} config={BASE_CONFIG} />)

    expect(
      screen.getByRole("link", { name: "Media" }).getAttribute("href")
    ).toBe(buildFilterUrl("categories", "Media"))
    expect(
      screen.getByRole("link", { name: "python" }).getAttribute("href")
    ).toBe(buildFilterUrl("technologies", "python"))
    expect(
      screen.getByRole("link", { name: "graphics" }).getAttribute("href")
    ).toBe(buildFilterUrl("topics", "graphics"))

    // Generic contribution guidelines callout shown when not in orgsAnnounced stage
    expect(
      screen.getByRole("link", { name: "contribution guidelines" })
    ).toHaveAttribute("href", SAMPLE_ORG.guide_url)

    // Only present social links are rendered (twitter, irc, email — not mailing list or blog)
    expect(
      screen.getByRole("link", { name: "X / Twitter" })
    ).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Chat / IRC" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Email" })).toBeInTheDocument()
    expect(
      screen.queryByRole("link", { name: "Mailing List" })
    ).not.toBeInTheDocument()
    expect(screen.queryByRole("link", { name: "Blog" })).not.toBeInTheDocument()

    // Years sorted descending: 2027, 2026, 2025
    const yearLinks = screen
      .getAllByRole("link")
      .filter(a => /^(2025|2026|2027)$/.test(a.textContent ?? ""))
    expect(yearLinks.map(a => a.textContent)).toEqual(["2027", "2026", "2025"])
  })

  it("shows participating in GSoC banner with ideas & guide links during orgsAnnounced stage", () => {
    const announcedConfig: ProgramConfig = {
      ...BASE_CONFIG,
      currentYear: 2027,
      programStage: "orgsAnnounced",
    }

    render(<OrgInfo data={SAMPLE_ORG} config={announcedConfig} />)

    expect(
      screen.getByText(/Blender Foundation is participating in/i)
    ).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "GSoC 2027" })).toHaveAttribute(
      "href",
      SAMPLE_ORG.years["2027"].projects_url
    )
    expect(screen.getByRole("link", { name: "ideas list" })).toHaveAttribute(
      "href",
      SAMPLE_ORG.ideas_url
    )
    expect(
      screen.getByRole("link", { name: "contribution guide" })
    ).toHaveAttribute("href", SAMPLE_ORG.guide_url)
    expect(
      screen.queryByRole("link", { name: "contribution guidelines" })
    ).not.toBeInTheDocument()
  })
})

describe("ProjectsSection & ProjectCard", () => {
  it("excludes unannounced year, defaults to latest visible year, searches (>4 projects), and resets search on tab switch", () => {
    render(<ProjectsSection data={SAMPLE_ORG.years} unannouncedYear={2027} />)

    const tabs = screen.getAllByRole("tab")
    expect(tabs.map(t => t.textContent)).toEqual(["20265", "20251"])
    expect(tabs[0]).toHaveAttribute("aria-selected", "true")

    // 2026 has 5 projects (> 4), so per-year search input is shown
    const projectSearch = screen.getByLabelText("Search 2026 projects")
    fireEvent.change(projectSearch, { target: { value: "carol" } })
    expect(screen.getByText("UV Packing Speedup")).toBeInTheDocument()
    expect(screen.queryByText("Geometry Nodes Solver")).not.toBeInTheDocument()

    // Non-matching search displays empty search state
    fireEvent.change(projectSearch, { target: { value: "nonexistent" } })
    expect(screen.getByText(/No projects in 2026 match/i)).toBeInTheDocument()

    // Switching to 2025 tab resets search and hides search box (only 1 project <= 4)
    fireEvent.click(tabs[1])
    expect(tabs[1]).toHaveAttribute("aria-selected", "true")
    expect(screen.getByText("Vulkan Backend")).toBeInTheDocument()
    expect(
      screen.queryByLabelText(/Search 2025 projects/i)
    ).not.toBeInTheDocument()

    // Switching back to 2026 shows empty search input and all 5 projects again
    fireEvent.click(tabs[0])
    expect(
      (screen.getByLabelText("Search 2026 projects") as HTMLInputElement).value
    ).toBe("")
    expect(screen.getByText("Geometry Nodes Solver")).toBeInTheDocument()
    expect(screen.getByText("USD Importer Enhancements")).toBeInTheDocument()
  })

  it("shows empty box when selected year has zero recorded projects", () => {
    const emptyYears: Record<string, OrganizationYear> = {
      "2026": {
        projects_url: "https://example.org",
        num_projects: 0,
        projects: [],
      },
    }
    render(<ProjectsSection data={emptyYears} />)

    expect(
      screen.getByText("No completed projects recorded for 2026.")
    ).toBeInTheDocument()
  })

  it("renders Code link on ProjectCard only when code_url is non-empty", () => {
    const withCode: Project = SAMPLE_ORG.years["2026"].projects[0]
    const withoutCode: Project = SAMPLE_ORG.years["2026"].projects[1]

    const { rerender } = render(<ProjectCard data={withCode} />)
    expect(screen.getByRole("link", { name: /More Details/i })).toHaveAttribute(
      "href",
      withCode.project_url
    )
    expect(screen.getByRole("link", { name: /Code/i })).toHaveAttribute(
      "href",
      withCode.code_url
    )

    rerender(<ProjectCard data={withoutCode} />)
    expect(
      screen.getByRole("link", { name: /More Details/i })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole("link", { name: /Code/i })
    ).not.toBeInTheDocument()
  })
})

describe("OrgLogo fallback and dark-mode adaptive framing", () => {
  it("falls back to org initials on missing or broken image and marks neutral light stages as adaptive", () => {
    const { container, rerender } = render(
      <OrgLogo
        src="https://example.org/broken.png"
        name="Apache Software Foundation"
        backgroundColor="#ffffff"
      />
    )

    const stage = container.querySelector(".org-logo-stage") as HTMLElement
    expect(stage).toHaveClass("org-logo-stage--adaptive")

    const img = screen.getByAltText("Apache Software Foundation logo")
    fireEvent.error(img)
    expect(
      screen.getByLabelText("Apache Software Foundation logo placeholder")
    ).toHaveTextContent("AS")

    // Dark/brand background omits adaptive class and loads cleanly on onLoad
    rerender(
      <OrgLogo
        src="https://example.org/blender.png"
        name="Blender"
        backgroundColor="#1b2838"
      />
    )
    const darkStage = container.querySelector(".org-logo-stage") as HTMLElement
    expect(darkStage).not.toHaveClass("org-logo-stage--adaptive")
    const loadedImg = screen.getByAltText("Blender logo")
    fireEvent.load(loadedImg)
    expect(loadedImg).toHaveClass("org-logo-img--loaded")
  })
})

describe("ErrorBoundary", () => {
  it("catches render errors and renders recovery fallback with link to home page", () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {})

    function BrokenChild(): React.ReactNode {
      throw new Error("Simulated render crash")
    }

    render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>
    )

    expect(screen.getByText("Something went wrong")).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Reload home page" })
    ).toHaveAttribute("href", "/")
    expect(consoleErrorSpy).toHaveBeenCalled()
  })
})

describe("PwaUpdatePopup", () => {
  it("stays hidden until an update is ready, supports Refreshing state, and dismisses cleanly", () => {
    render(<PwaUpdatePopup />)

    expect(screen.queryByRole("status")).not.toBeInTheDocument()

    act(() => {
      triggerSwUpdateReady()
    })

    const popup = screen.getByRole("status", {
      name: "Website update available",
    })
    expect(popup).toBeInTheDocument()

    const refreshBtn = within(popup).getByRole("button", { name: "Refresh" })
    fireEvent.click(refreshBtn)
    expect(mockApplySwUpdate).toHaveBeenCalledTimes(1)
    expect(
      within(popup).getByRole("button", { name: "Refreshing..." })
    ).toBeDisabled()

    fireEvent.click(within(popup).getByRole("button", { name: "Later" }))
    expect(mockDismissSwUpdate).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })
})
