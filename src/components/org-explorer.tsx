"use client"

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowDownWideShort,
  faXmark,
  faMagnifyingGlass,
  faRotateLeft,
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

import "@/pages/index.css"

const INITIAL_BATCH_SIZE = 48
const BATCH_INCREMENT = 48

const FILTER_LABELS: Record<FilterKey, string> = {
  shortcuts: "Shortcut",
  years: "Year",
  categories: "Category",
  technologies: "Tech",
  topics: "Topic",
}

interface ActiveChip {
  type: FilterKey | "search"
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

  const filterSignature = useMemo(
    () => `${search}::${sortBy}::${JSON.stringify(filters)}`,
    [search, sortBy, filters]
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

  const filteredOrganizations = useMemo(
    () =>
      filterAndSortOrganizations(organizations, search, filters, sortBy, {
        fuse: fuseIndex,
        firstTimeYear,
      }),
    [organizations, search, filters, sortBy, fuseIndex, firstTimeYear]
  )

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
  }, [filters, search])

  const handleRemoveChip = useCallback(
    (chip: ActiveChip) => {
      if (chip.type === "search") {
        setSearch("")
      } else {
        removeFilter(chip.type, chip.value)
      }
    },
    [removeFilter, setSearch]
  )

  const handleResetAll = useCallback(() => {
    clearFilters()
    if (search) {
      setSearch("")
    }
  }, [clearFilters, search, setSearch])

  const isFiltered = activeChips.length > 0

  return (
    <AppShell filterCatalog={filterCatalog} showFiltersAndSearch>
      <Notification />

      <div className="index-toolbar">
        <div className="index-toolbar-summary">
          <h1 className="index-heading">Organizations</h1>
          <span className="index-result-pill" aria-live="polite">
            {isFiltered
              ? `${filteredOrganizations.length} of ${organizations.length}`
              : `${organizations.length} total`}
          </span>
        </div>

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
            <option value="default">{search ? "Relevance" : "Default"}</option>
            <option value="name-asc">Name (A–Z)</option>
            <option value="projects-desc">Most Projects</option>
            <option value="years-desc">Most Years Active</option>
            <option value="recent">Most Recent Year</option>
          </select>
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
            We couldn&apos;t find any GSoC organizations matching your current
            search and filter combination.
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
        aria-label="Browse GSoC organizations by year, technology, category, and topic"
      >
        <div className="index-seo-directory-header">
          <p className="index-seo-directory-title">
            Browse GSoC Organizations Directory
          </p>
          <p className="index-seo-directory-subtitle">
            Explore curated collections by participation year, tech stack,
            category, topic, and historical analytics.
          </p>
        </div>

        <div className="index-seo-directory-grid">
          <div className="index-seo-directory-col">
            <h3 className="index-seo-directory-col-title">
              <Link href="/years/">By Year</Link>
            </h3>
            <div className="index-seo-directory-links">
              {filterCatalog.years.slice(0, 8).map(item => (
                <Link
                  key={item.name}
                  href={getYearPath(item.name)}
                  className="index-seo-directory-pill"
                >
                  GSoC {item.name}
                </Link>
              ))}
              <Link
                href="/first-time-organizations/"
                className="index-seo-directory-pill index-seo-directory-pill--accent"
              >
                First-Time Orgs
              </Link>
              <Link
                href="/stats/"
                className="index-seo-directory-pill index-seo-directory-pill--accent"
              >
                Program Stats
              </Link>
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
