import React, { useEffect, useMemo, useRef, useState, useCallback } from "react"
import { graphql } from "gatsby"
import { useLocation } from "@reach/router"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowDownWideShort,
  faXmark,
  faMagnifyingGlass,
  faRotateLeft,
} from "@fortawesome/free-solid-svg-icons"

import "./index.css"

import Layout from "../layouts/layout"
import OrgCard from "../components/org-card"
import SEO from "../components/seo"
import Notification from "../components/notification"
import { useAppSelector, useAppDispatch } from "../store"
import { getSearch, setSearch } from "../store/search"
import {
  getFilters,
  getFiltersFromSearchUrl,
  removeFilter,
  clearFilters,
} from "../store/filters"
import { getSearchParam } from "../utils/searchParams"
import { EventBus } from "../utils/events"
import { urlChanged } from "../store/actions"
import { getFirstTimeShortcutYear } from "../utils/programConfig"
import {
  createOrgFuseIndex,
  getFilteredOrganizations,
} from "../utils/filterOrgs"

const INITIAL_BATCH_SIZE = 48
const BATCH_INCREMENT = 48

const FILTER_LABELS = {
  shortcuts: "Shortcut",
  years: "Year",
  categories: "Category",
  technologies: "Tech",
  topics: "Topic",
}

const getOrganizations = data => {
  return data.allOrganization.edges.map(orgNode => {
    const node = orgNode.node
    const normalizedYears = {}
    for (const yearKey of Object.keys(node.years || {})) {
      if (yearKey[0] === "_") {
        if (node.years[yearKey] !== null) {
          normalizedYears[yearKey.slice(1)] = node.years[yearKey]
        }
      } else if (node.years[yearKey] !== null) {
        normalizedYears[yearKey] = node.years[yearKey]
      }
    }

    const yearNumbers = Object.keys(normalizedYears).map(Number)
    const totalProjects = Object.values(normalizedYears).reduce(
      (sum, y) => sum + (y?.num_projects || 0),
      0
    )

    return {
      ...node,
      years: normalizedYears,
      _yearsCount: yearNumbers.length,
      _latestYear: yearNumbers.length ? Math.max(...yearNumbers) : 0,
      _totalProjects: totalProjects,
    }
  })
}

const IndexPage = ({ data }) => {
  const dispatch = useAppDispatch()
  const searchQuery = useAppSelector(getSearch)
  const filters = useAppSelector(getFilters)
  const location = useLocation()
  const [sortBy, setSortBy] = useState("default")
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE)
  const loadMoreRef = useRef(null)

  const allOrganizations = useMemo(() => getOrganizations(data), [data])
  const fuseIndex = useMemo(
    () => createOrgFuseIndex(allOrganizations),
    [allOrganizations]
  )
  const firstTimeYear = useMemo(() => {
    const allYearsSet = new Set()
    for (const org of allOrganizations) {
      for (const year of Object.keys(org.years)) {
        allYearsSet.add(Number.parseInt(year, 10))
      }
    }
    return getFirstTimeShortcutYear(Array.from(allYearsSet))
  }, [allOrganizations])

  const filteredOrganizations = useMemo(
    () =>
      getFilteredOrganizations(allOrganizations, searchQuery, filters, sortBy, {
        fuse: fuseIndex,
        firstTimeYear,
      }),
    [allOrganizations, searchQuery, filters, sortBy, fuseIndex, firstTimeYear]
  )

  useEffect(() => {
    setVisibleCount(INITIAL_BATCH_SIZE)
  }, [searchQuery, filters, sortBy])

  const hasMore = visibleCount < filteredOrganizations.length

  useEffect(() => {
    if (!hasMore || typeof IntersectionObserver === "undefined") {
      return undefined
    }
    const sentinel = loadMoreRef.current
    if (!sentinel) {
      return undefined
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setVisibleCount(prev =>
            Math.min(prev + BATCH_INCREMENT, filteredOrganizations.length)
          )
        }
      },
      { rootMargin: "500px" }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, filteredOrganizations.length])

  const visibleOrganizations = useMemo(
    () => filteredOrganizations.slice(0, visibleCount),
    [filteredOrganizations, visibleCount]
  )

  const activeChips = useMemo(() => {
    const chips = []
    if (searchQuery) {
      chips.push({
        type: "search",
        label: "Search",
        value: searchQuery,
      })
    }
    for (const [filterName, values] of Object.entries(filters)) {
      if (Array.isArray(values)) {
        for (const val of values) {
          chips.push({
            type: filterName,
            label: FILTER_LABELS[filterName] || filterName,
            value: val,
          })
        }
      }
    }
    return chips
  }, [filters, searchQuery])

  const handleRemoveChip = useCallback(
    chip => {
      if (chip.type === "search") {
        dispatch(setSearch(""))
        EventBus.emit("updateSearch", "")
      } else {
        dispatch(removeFilter({ name: chip.type, val: chip.value }))
      }
    },
    [dispatch]
  )

  const handleResetAll = useCallback(() => {
    dispatch(clearFilters())
    if (searchQuery) {
      dispatch(setSearch(""))
      EventBus.emit("updateSearch", "")
    }
  }, [dispatch, searchQuery])

  useEffect(() => {
    // This executes when there's an update in the url. (Example: User pressed back)
    // This will not execute when setSearchParams is used because
    // it uses JS history api. This is the desired behaviour so that this function
    // doesn't run when the filters or search is being modified in the app itself.

    const updatedSearchQuery = getSearchParam("search") || ""
    const updatedFilters = getFiltersFromSearchUrl()

    dispatch(
      urlChanged({ search: updatedSearchQuery, filters: updatedFilters })
    )
    EventBus.emit("updateSearch", updatedSearchQuery)
  }, [location, dispatch])

  const metaDescription =
    "View and analyse the info of the organizations participating in Google Summer of Code and filter them by various parameters."
  const meta = [
    {
      name: "description",
      content: metaDescription,
    },
    {
      name: "keywords",
      content:
        "gsoc, analysis, organizations, statistics, filter, years, google summer of code, technologies, topics, categories, projects",
    },
    {
      property: "og:type",
      content: "website",
    },
    {
      property: "og:title",
      content: data.site.siteMetadata.title,
    },
    {
      property: "og:description",
      content: metaDescription,
    },
    {
      property: "og:image",
      content: `${data.site.siteMetadata.siteUrl}/images/screenshot.png`,
    },
    {
      property: "og:site_name",
      content: data.site.siteMetadata.title,
    },
    {
      property: "og:url",
      content: data.site.siteMetadata.siteUrl,
    },
    {
      name: "twitter:card",
      content: "summary_large_image",
    },
    {
      name: "twitter:title",
      content: data.site.siteMetadata.title,
    },
    {
      name: "twitter:description",
      content: metaDescription,
    },
    {
      name: "twitter:image",
      content: `${data.site.siteMetadata.siteUrl}/images/screenshot.png`,
    },
  ]

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.removeAttribute("data-hydrating-filtered")
    }
  }, [])

  React.useEffect(() => {
    const timer = setTimeout(() => {
      try {
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
      } catch (e) {
        // Ignore adsense errors in local/blocked environments
      }
    }, 2000)
    return () => clearTimeout(timer)
  }, [])

  const isFiltered = activeChips.length > 0

  return (
    <Layout>
      <SEO title={"Home"} meta={meta} />
      <Notification />

      <div className="index-toolbar">
        <div className="index-toolbar-summary">
          <h1 className="index-heading">Organizations</h1>
          <span className="index-result-pill">
            {isFiltered
              ? `${filteredOrganizations.length} of ${allOrganizations.length}`
              : `${allOrganizations.length} total`}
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
            onChange={e => setSortBy(e.target.value)}
          >
            <option value="default">
              {searchQuery ? "Relevance" : "Default"}
            </option>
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
                key={org.name}
                data={org}
                priority={idx < 12}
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
                  setVisibleCount(prev =>
                    Math.min(
                      prev + BATCH_INCREMENT,
                      filteredOrganizations.length
                    )
                  )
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

      <div className="index-ad-slot">
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client="ca-pub-9769516184087442"
          data-ad-slot="5525920548"
          data-ad-format="auto"
          data-full-width-responsive="false"
        ></ins>
      </div>
    </Layout>
  )
}

export const query = graphql`
  query {
    site {
      siteMetadata {
        title
        siteUrl
      }
    }
    allOrganization {
      edges {
        node {
          category
          description
          name
          technologies
          image_url
          image_background_color
          topics
          url
          years {
            _2016 {
              num_projects
              projects_url
            }
            _2017 {
              num_projects
              projects_url
            }
            _2018 {
              num_projects
              projects_url
            }
            _2019 {
              num_projects
              projects_url
            }
            _2020 {
              num_projects
              projects_url
            }
            _2021 {
              num_projects
              projects_url
            }
            _2022 {
              num_projects
              projects_url
            }
            _2023 {
              num_projects
              projects_url
            }
            _2024 {
              num_projects
              projects_url
            }
            _2025 {
              num_projects
              projects_url
            }
            _2026 {
              num_projects
              projects_url
            }
          }
        }
      }
    }
  }
`

export default IndexPage
