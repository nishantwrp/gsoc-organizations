"use client"

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import Link from "next/link"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowDownWideShort,
  faArrowRightArrowLeft,
  faCheck,
  faCodePullRequest,
  faCompass,
  faLink,
  faMagnifyingGlass,
  faRotateLeft,
  faStar,
  faXmark,
} from "@fortawesome/free-solid-svg-icons"
import type {
  FilterCatalog,
  FilterKey,
  OrganizationSummary,
  ProgramConfig,
  SortOption,
} from "@/types/organization"
import { ExploreStateProvider, useExploreState } from "@/context/explore-state"
import {
  createOrgFuseIndex,
  filterAndSortOrganizations,
} from "@/lib/filter-orgs"
import {
  MIN_COLLECTION_ORGS,
  formatDisplayLabel,
  getCategoryPath,
  getTechnologyPath,
  getYearPath,
} from "@/lib/slug"
import { FILTER_KEYS } from "@/lib/url-state"
import { AppShell } from "./app-shell"
import Notification from "./notification"
import OrgCard from "./org-card"
import { AdSlot } from "./ad-slot"
import { CompareModal } from "./compare-modal"

import "@/pages/index.css"

const INITIAL_BATCH_SIZE = 48
const BATCH_INCREMENT = 48
const MAX_COMPARE_ORGS = 4
const SAVED_STORAGE_KEY = "gsoc-orgs-saved-v1"

const emptySubscribe = () => () => {}
const savedListeners = new Set<() => void>()

function subscribeSaved(listener: () => void): () => void {
  savedListeners.add(listener)
  return () => {
    savedListeners.delete(listener)
  }
}

function readSavedSnapshot(): string {
  if (typeof window === "undefined") return "[]"
  try {
    return window.localStorage.getItem(SAVED_STORAGE_KEY) || "[]"
  } catch {
    return "[]"
  }
}

function writeSavedSlugs(slugs: string[]): void {
  try {
    window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(slugs))
  } catch {
    // Ignore storage errors
  }
  savedListeners.forEach(listener => listener())
}

const FILTER_LABELS: Record<FilterKey, string> = {
  shortcuts: "Shortcut",
  years: "Year",
  categories: "Category",
  technologies: "Tech",
  topics: "Topic",
}

interface ActiveChip {
  type: FilterKey | "search" | "saved"
  label: string
  value: string
}

interface OrgExplorerProps {
  organizations: OrganizationSummary[]
  filterCatalog: FilterCatalog
  firstTimeYear: number
  config: ProgramConfig
}

function OrgExplorerContent({
  organizations,
  filterCatalog,
  firstTimeYear,
  config,
}: OrgExplorerProps) {
  const { search, filters, setSearch, removeFilter, clearFilters } =
    useExploreState()
  const [sortBy, setSortBy] = useState<SortOption>("default")
  const [savedOnlyOverride, setSavedOnlyOverride] = useState<boolean | null>(
    null
  )
  const [compareSlugsOverride, setCompareSlugsOverride] = useState<
    string[] | null
  >(null)
  const [compareOpenOverride, setCompareOpenOverride] = useState<
    boolean | null
  >(null)
  const [copiedShortlist, setCopiedShortlist] = useState(false)

  const orgBySlug = useMemo(
    () => new Map(organizations.map(org => [org.slug, org])),
    [organizations]
  )

  const storedSavedRaw = useSyncExternalStore(
    subscribeSaved,
    readSavedSnapshot,
    () => "[]"
  )
  const urlSearchString = useSyncExternalStore(
    emptySubscribe,
    () => (typeof window !== "undefined" ? window.location.search : ""),
    () => ""
  )

  const urlSavedSlugs = useMemo(() => {
    if (!urlSearchString) return []
    const savedParam = new URLSearchParams(urlSearchString).get("saved")
    if (!savedParam) return []
    return savedParam
      .split(",")
      .map(s => s.trim())
      .filter(s => orgBySlug.has(s))
  }, [urlSearchString, orgBySlug])

  const urlCompareSlugs = useMemo(() => {
    if (!urlSearchString) return []
    const compareParam = new URLSearchParams(urlSearchString).get("compare")
    if (!compareParam) return []
    return compareParam
      .split(",")
      .map(s => s.trim())
      .filter(s => orgBySlug.has(s))
      .slice(0, MAX_COMPARE_ORGS)
  }, [urlSearchString, orgBySlug])

  const savedSlugs = useMemo(() => {
    let stored: string[] = []
    try {
      const parsed = JSON.parse(storedSavedRaw)
      if (Array.isArray(parsed)) {
        stored = parsed.filter(
          (s): s is string => typeof s === "string" && orgBySlug.has(s)
        )
      }
    } catch {
      stored = []
    }
    if (urlSavedSlugs.length === 0) return stored
    return Array.from(new Set([...urlSavedSlugs, ...stored]))
  }, [storedSavedRaw, urlSavedSlugs, orgBySlug])

  const showSavedOnly = savedOnlyOverride ?? urlSavedSlugs.length > 0
  const compareSlugs = compareSlugsOverride ?? urlCompareSlugs
  const isCompareOpen = compareOpenOverride ?? urlCompareSlugs.length > 0

  const setShowSavedOnly = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      setSavedOnlyOverride(prev => {
        const current = prev ?? urlSavedSlugs.length > 0
        return typeof next === "function" ? next(current) : next
      })
    },
    [urlSavedSlugs.length]
  )

  const setCompareSlugs = useCallback(
    (next: string[] | ((prev: string[]) => string[])) => {
      setCompareSlugsOverride(prev => {
        const current = prev ?? urlCompareSlugs
        return typeof next === "function" ? next(current) : next
      })
    },
    [urlCompareSlugs]
  )

  const setCompareOpen = useCallback((next: boolean) => {
    setCompareOpenOverride(next)
  }, [])

  const savedSet = useMemo(() => new Set(savedSlugs), [savedSlugs])
  const compareSet = useMemo(() => new Set(compareSlugs), [compareSlugs])

  const handleToggleSave = useCallback(
    (slug: string) => {
      const next = savedSlugs.includes(slug)
        ? savedSlugs.filter(s => s !== slug)
        : [...savedSlugs, slug]
      writeSavedSlugs(next)
    },
    [savedSlugs]
  )

  const handleToggleCompare = useCallback(
    (slug: string) => {
      setCompareSlugs(prev => {
        if (prev.includes(slug)) {
          return prev.filter(s => s !== slug)
        }
        if (prev.length >= MAX_COMPARE_ORGS) {
          return prev
        }
        return [...prev, slug]
      })
    },
    [setCompareSlugs]
  )

  const handleShareShortlist = useCallback(async () => {
    if (typeof window === "undefined" || savedSlugs.length === 0) return
    const url = `${window.location.origin}/?saved=${encodeURIComponent(savedSlugs.join(","))}`
    try {
      await navigator.clipboard.writeText(url)
      setCopiedShortlist(true)
      setTimeout(() => setCopiedShortlist(false), 2000)
    } catch {
      // Ignore clipboard failure
    }
  }, [savedSlugs])

  const comparedOrganizations = useMemo(
    () =>
      compareSlugs
        .map(slug => orgBySlug.get(slug))
        .filter((org): org is OrganizationSummary => Boolean(org)),
    [compareSlugs, orgBySlug]
  )

  const filterSignature = useMemo(
    () => `${search}::${sortBy}::${showSavedOnly}::${JSON.stringify(filters)}`,
    [search, sortBy, showSavedOnly, filters]
  )
  const [pagination, setPagination] = useState<{ key: string; count: number }>({
    key: filterSignature,
    count: INITIAL_BATCH_SIZE,
  })
  const loadMoreRef = useRef<HTMLDivElement>(null)

  const visibleCount =
    pagination.key === filterSignature ? pagination.count : INITIAL_BATCH_SIZE

  const hasSearchQuery = search.trim().length > 0

  const fuseIndex = useMemo(
    () => (hasSearchQuery ? createOrgFuseIndex(organizations) : null),
    [organizations, hasSearchQuery]
  )

  const filteredOrganizations = useMemo(() => {
    const base = filterAndSortOrganizations(
      organizations,
      search,
      filters,
      sortBy,
      {
        fuse: fuseIndex,
        firstTimeYear,
      }
    )
    if (showSavedOnly) {
      return base.filter(org => savedSet.has(org.slug))
    }
    return base
  }, [
    organizations,
    search,
    filters,
    sortBy,
    fuseIndex,
    firstTimeYear,
    showSavedOnly,
    savedSet,
  ])

  const hasMore = visibleCount < filteredOrganizations.length

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.removeAttribute("data-hydrating-filtered")
    }
  }, [])

  useEffect(() => {
    if (!hasMore || typeof IntersectionObserver === "undefined") {
      return
    }
    const sentinel = loadMoreRef.current
    if (!sentinel) {
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setPagination(prev => {
            const base =
              prev.key === filterSignature ? prev.count : INITIAL_BATCH_SIZE
            return {
              key: filterSignature,
              count: Math.min(
                base + BATCH_INCREMENT,
                filteredOrganizations.length
              ),
            }
          })
        }
      },
      { rootMargin: "500px" }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, filterSignature, filteredOrganizations.length])

  const visibleOrganizations = useMemo(
    () => filteredOrganizations.slice(0, visibleCount),
    [filteredOrganizations, visibleCount]
  )

  const activeChips = useMemo<ActiveChip[]>(() => {
    const chips: ActiveChip[] = []
    if (showSavedOnly) {
      chips.push({
        type: "saved",
        label: "View",
        value: "Saved shortlist",
      })
    }
    if (search) {
      chips.push({
        type: "search",
        label: "Search",
        value: search,
      })
    }
    for (const key of FILTER_KEYS) {
      for (const val of filters[key]) {
        chips.push({
          type: key,
          label: FILTER_LABELS[key],
          value: val,
        })
      }
    }
    return chips
  }, [filters, search, showSavedOnly])

  const handleRemoveChip = useCallback(
    (chip: ActiveChip) => {
      if (chip.type === "search") {
        setSearch("")
      } else if (chip.type === "saved") {
        setShowSavedOnly(false)
      } else {
        removeFilter(chip.type, chip.value)
      }
    },
    [removeFilter, setSearch, setShowSavedOnly]
  )

  const handleResetAll = useCallback(() => {
    clearFilters()
    setShowSavedOnly(false)
    if (search) {
      setSearch("")
    }
  }, [clearFilters, search, setSearch, setShowSavedOnly])

  const isFiltered = activeChips.length > 0

  return (
    <AppShell filterCatalog={filterCatalog} showFiltersAndSearch>
      <Notification />

      <div className="index-discovery-strip">
        <Link href="/programs/" className="index-discovery-pill">
          <FontAwesomeIcon icon={faCompass} aria-hidden="true" />
          <span>Programs: LFX, Outreachy, C4GT &amp; more</span>
        </Link>
        <Link href="/contribute/" className="index-discovery-pill">
          <FontAwesomeIcon icon={faCodePullRequest} aria-hidden="true" />
          <span>First Contribution Playbook &amp; Free GFIs</span>
        </Link>
      </div>

      <div className="index-toolbar">
        <div className="index-toolbar-summary">
          <h1 className="index-heading">Organizations</h1>
          <span className="index-result-pill" aria-live="polite">
            {isFiltered
              ? `${filteredOrganizations.length} of ${organizations.length}`
              : `${organizations.length} total`}
          </span>
        </div>

        <div className="index-toolbar-actions">
          <button
            type="button"
            className={`index-tool-btn ${showSavedOnly ? "index-tool-btn--saved-active" : ""}`}
            onClick={() => setShowSavedOnly(prev => !prev)}
            aria-pressed={showSavedOnly}
          >
            <FontAwesomeIcon icon={faStar} aria-hidden="true" />
            <span>Saved ({savedSlugs.length})</span>
          </button>

          {savedSlugs.length > 0 && (
            <button
              type="button"
              className="index-tool-btn"
              onClick={handleShareShortlist}
              title="Copy a shareable link to your saved shortlist"
            >
              <FontAwesomeIcon
                icon={copiedShortlist ? faCheck : faLink}
                aria-hidden="true"
              />
              <span>
                {copiedShortlist ? "Shortlist Copied" : "Share Shortlist"}
              </span>
            </button>
          )}

          {compareSlugs.length > 0 && (
            <button
              type="button"
              className="index-tool-btn index-tool-btn--compare"
              onClick={() => setCompareOpen(true)}
            >
              <FontAwesomeIcon
                icon={faArrowRightArrowLeft}
                aria-hidden="true"
              />
              <span>
                Compare ({compareSlugs.length}/{MAX_COMPARE_ORGS})
              </span>
            </button>
          )}

          <div className="index-sort-control">
            <FontAwesomeIcon
              icon={faArrowDownWideShort}
              className="index-sort-icon"
              aria-hidden="true"
            />
            <label htmlFor="org-sort-select" className="index-sort-label">
              Sort
            </label>
            <select
              id="org-sort-select"
              className="index-sort-select"
              value={sortBy}
              onChange={event => setSortBy(event.target.value as SortOption)}
            >
              <option value="default">
                {search ? "Relevance" : "Default"}
              </option>
              <option value="name-asc">Name (A–Z)</option>
              <option value="projects-desc">Most Projects</option>
              <option value="years-desc">Most Years Active</option>
              <option value="recent">Most Recent Year</option>
            </select>
          </div>
        </div>
      </div>

      {isFiltered && (
        <div className="index-active-filters" aria-label="Active filters">
          {activeChips.map(chip => (
            <button
              key={`${chip.type}-${chip.value}`}
              type="button"
              className="index-filter-chip"
              onClick={() => handleRemoveChip(chip)}
              title={`Remove ${chip.label}: ${chip.value}`}
            >
              <span className="index-filter-chip-type">{chip.label}:</span>
              <span className="index-filter-chip-val">{chip.value}</span>
              <FontAwesomeIcon
                icon={faXmark}
                className="index-filter-chip-x"
                aria-hidden="true"
              />
            </button>
          ))}
          <button
            type="button"
            className="index-clear-chips-btn"
            onClick={handleResetAll}
          >
            Clear all
          </button>
        </div>
      )}

      {filteredOrganizations.length > 0 ? (
        <>
          <div className="index-org-cards-grid">
            {visibleOrganizations.map((org, idx) => (
              <OrgCard
                key={org.slug}
                data={org}
                priority={idx < 4}
                firstTimeYear={firstTimeYear}
                isSaved={savedSet.has(org.slug)}
                isCompared={compareSet.has(org.slug)}
                compareDisabled={compareSlugs.length >= MAX_COMPARE_ORGS}
                onToggleSave={handleToggleSave}
                onToggleCompare={handleToggleCompare}
              />
            ))}
          </div>
          {hasMore && (
            <div ref={loadMoreRef} className="index-load-more-wrap">
              <button
                type="button"
                className="index-load-more-btn"
                onClick={() =>
                  setPagination(prev => {
                    const base =
                      prev.key === filterSignature
                        ? prev.count
                        : INITIAL_BATCH_SIZE
                    return {
                      key: filterSignature,
                      count: Math.min(
                        base + BATCH_INCREMENT,
                        filteredOrganizations.length
                      ),
                    }
                  })
                }
              >
                Load more ({filteredOrganizations.length - visibleCount}{" "}
                remaining)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="index-empty-state">
          <div className="index-empty-icon" aria-hidden="true">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </div>
          <h2 className="index-empty-title">No matching organizations</h2>
          <p className="index-empty-desc">
            {showSavedOnly && savedSlugs.length === 0
              ? "You haven't saved any organizations yet. Click the star icon on any card to build your shortlist."
              : "We couldn't find any GSoC organizations matching your current search and filter combination."}
          </p>
          <button
            type="button"
            className="index-empty-reset-btn"
            onClick={handleResetAll}
          >
            <FontAwesomeIcon icon={faRotateLeft} />
            <span>Reset search &amp; filters</span>
          </button>
        </div>
      )}

      <AdSlot
        adClient={config.analytics.adClientId}
        adSlot={config.analytics.homeAdSlot}
        className="index-ad-slot"
      />

      <footer
        className="index-seo-directory"
        aria-label="Browse GSoC organizations by year, technology, category, topic, and mentorship programs"
      >
        <div className="index-seo-directory-header">
          <p className="index-seo-directory-title">
            Browse GSoC Organizations, Programs &amp; First Contributions
          </p>
          <p className="index-seo-directory-subtitle">
            Explore curated collections by participation year, tech stack,
            category, topic, open-source mentorship programs, and newcomer
            guides.
          </p>
        </div>

        <div className="index-seo-directory-grid">
          <div className="index-seo-directory-col">
            <h3 className="index-seo-directory-col-title">
              <Link href="/years/">Programs &amp; Years</Link>
            </h3>
            <div className="index-seo-directory-links">
              <Link
                href="/programs/"
                className="index-seo-directory-pill index-seo-directory-pill--accent"
              >
                Programs (LFX, Outreachy…)
              </Link>
              <Link
                href="/contribute/"
                className="index-seo-directory-pill index-seo-directory-pill--accent"
              >
                First Contributions
              </Link>
              <Link
                href="/stats/"
                className="index-seo-directory-pill index-seo-directory-pill--accent"
              >
                Program Stats
              </Link>
              <Link
                href="/first-time-organizations/"
                className="index-seo-directory-pill index-seo-directory-pill--accent"
              >
                First-Time Orgs
              </Link>
              {filterCatalog.years.slice(0, 6).map(item => (
                <Link
                  key={item.name}
                  href={getYearPath(item.name)}
                  className="index-seo-directory-pill"
                >
                  GSoC {item.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="index-seo-directory-col">
            <h3 className="index-seo-directory-col-title">
              <Link href="/technologies/">Popular Technologies</Link>
            </h3>
            <div className="index-seo-directory-links">
              {filterCatalog.technologies
                .filter(item => item.frequency >= MIN_COLLECTION_ORGS)
                .slice(0, 12)
                .map(item => (
                  <Link
                    key={item.name}
                    href={getTechnologyPath(item.name)}
                    className="index-seo-directory-pill"
                  >
                    {formatDisplayLabel(item.name)}
                  </Link>
                ))}
              <Link
                href="/technologies/"
                className="index-seo-directory-pill index-seo-directory-pill--more"
              >
                All technologies →
              </Link>
            </div>
          </div>

          <div className="index-seo-directory-col">
            <h3 className="index-seo-directory-col-title">
              <Link href="/categories/">Categories &amp; Topics</Link>
            </h3>
            <div className="index-seo-directory-links">
              {filterCatalog.categories.slice(0, 8).map(item => (
                <Link
                  key={item.name}
                  href={getCategoryPath(item.name)}
                  className="index-seo-directory-pill"
                >
                  {item.name}
                </Link>
              ))}
              <Link
                href="/categories/"
                className="index-seo-directory-pill index-seo-directory-pill--more"
              >
                All categories →
              </Link>
              <Link
                href="/topics/"
                className="index-seo-directory-pill index-seo-directory-pill--more"
              >
                All topics →
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <CompareModal
        open={isCompareOpen}
        organizations={comparedOrganizations}
        onClose={() => setCompareOpen(false)}
        onRemove={slug =>
          setCompareSlugs(prev => prev.filter(item => item !== slug))
        }
        onClear={() => {
          setCompareSlugs([])
          setCompareOpen(false)
        }}
      />
    </AppShell>
  )
}

export function OrgExplorer(props: OrgExplorerProps) {
  return (
    <ExploreStateProvider>
      <OrgExplorerContent {...props} />
    </ExploreStateProvider>
  )
}
