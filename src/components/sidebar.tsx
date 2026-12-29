"use client"

import React, { memo } from "react"
import Link from "next/link"
import GitHubButton from "react-github-btn"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faXTwitter } from "@fortawesome/free-brands-svg-icons"
import {
  faDatabase,
  faHeart,
  faXmark,
  faRotateLeft,
  faArrowLeft,
  faChartColumn,
  faCode,
  faCalendarDays,
  faFolderOpen,
  faTags,
  faSeedling,
  faCompass,
  faCodePullRequest,
} from "@fortawesome/free-solid-svg-icons"
import type { FilterCatalog } from "@/types/organization"
import { useOptionalExploreState } from "@/context/explore-state"
import { useTheme } from "@/context/theme"
import { getLatestPublishedYear } from "@/lib/program-config"
import { getYearPath } from "@/lib/slug"
import { FilterSection } from "./filters/filter"
import Logo from "./logo"

import "./sidebar.css"

interface SidebarProps {
  filterCatalog?: FilterCatalog
  showFilters?: boolean
  isOpen?: boolean
  onClose?: () => void
}

function SidebarComponent({
  filterCatalog,
  showFilters = true,
  isOpen = false,
  onClose,
}: SidebarProps) {
  const { theme } = useTheme()
  const exploreState = useOptionalExploreState()
  const activeFilterCount = exploreState?.activeFilterCount ?? 0
  const latestYear =
    filterCatalog?.years?.[0]?.name ?? String(getLatestPublishedYear())

  const exploreLinks = [
    {
      href: "/programs/",
      label: "Programs (LFX, Outreachy…)",
      icon: faCompass,
    },
    {
      href: "/contribute/",
      label: "First Contributions",
      icon: faCodePullRequest,
    },
    {
      href: getYearPath(latestYear),
      label: `GSoC ${latestYear} Orgs`,
      icon: faCalendarDays,
    },
    {
      href: "/first-time-organizations/",
      label: "First-Time Orgs",
      icon: faSeedling,
    },
    {
      href: "/stats/",
      label: "Program Statistics",
      icon: faChartColumn,
    },
    {
      href: "/technologies/",
      label: "By Technology",
      icon: faCode,
    },
    {
      href: "/categories/",
      label: "By Category",
      icon: faFolderOpen,
    },
    {
      href: "/topics/",
      label: "By Topic",
      icon: faTags,
    },
    {
      href: "/years/",
      label: "All Years",
      icon: faCalendarDays,
    },
  ]

  const brandContent = (
    <div className="sidebar-brand">
      <Logo size={15} />
      <div className="sidebar-brand-copy">
        <span className="sidebar-brand-title">GSoC Organizations</span>
        <span className="sidebar-brand-subtitle">
          Directory &amp; Analytics
        </span>
      </div>
    </div>
  )

  return (
    <aside
      className={`sidebar-sidebar ${isOpen ? "sidebar-sidebar--open" : ""}`}
      aria-label="Filters and navigation"
    >
      <div className="sidebar-div">
        <div className="sidebar-header">
          {showFilters ? (
            brandContent
          ) : (
            <Link href="/" className="sidebar-brand-link" onClick={onClose}>
              {brandContent}
            </Link>
          )}
          {onClose && (
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          )}
        </div>

        {showFilters && filterCatalog ? (
          <div className="sidebar-content">
            <div className="sidebar-filters-bar">
              <div className="sidebar-filters-heading">
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="sidebar-active-badge">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                className="sidebar-clear-btn"
                onClick={() => exploreState?.clearFilters()}
                disabled={activeFilterCount === 0}
              >
                <FontAwesomeIcon icon={faRotateLeft} />
                <span>Reset</span>
              </button>
            </div>
            <div className="sidebar-content-filters">
              {filterCatalog.shortcuts.length > 0 && (
                <FilterSection
                  name="shortcuts"
                  choices={filterCatalog.shortcuts}
                  sortBy="frequency"
                />
              )}
              <FilterSection
                name="years"
                choices={filterCatalog.years}
                sortBy="name"
                order="desc"
              />
              <FilterSection
                name="categories"
                choices={filterCatalog.categories}
                sortBy="name"
              />
              <FilterSection
                name="technologies"
                choices={filterCatalog.technologies}
                sortBy="frequency"
              />
              <FilterSection
                name="topics"
                choices={filterCatalog.topics}
                showDivider={false}
                sortBy="frequency"
              />
            </div>
            <nav
              className="sidebar-quick-hubs"
              aria-label="Browse programs, contribute guide, and hubs"
            >
              <Link
                href="/programs/"
                className="sidebar-quick-hub-pill sidebar-quick-hub-pill--highlight"
                onClick={onClose}
              >
                Programs
              </Link>
              <Link
                href="/contribute/"
                className="sidebar-quick-hub-pill sidebar-quick-hub-pill--highlight"
                onClick={onClose}
              >
                Contribute
              </Link>
              <Link
                href="/stats/"
                className="sidebar-quick-hub-pill"
                onClick={onClose}
              >
                Stats
              </Link>
              <Link
                href="/technologies/"
                className="sidebar-quick-hub-pill"
                onClick={onClose}
              >
                Tech
              </Link>
              <Link
                href="/years/"
                className="sidebar-quick-hub-pill"
                onClick={onClose}
              >
                Years
              </Link>
            </nav>
          </div>
        ) : (
          <div className="sidebar-org-nav">
            <Link href="/" className="sidebar-back-btn" onClick={onClose}>
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>Browse all organizations</span>
            </Link>

            <nav className="sidebar-explore-nav" aria-label="Explore directory">
              <p className="sidebar-explore-heading">Explore</p>
              <ul className="sidebar-explore-list">
                {exploreLinks.map(item => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="sidebar-explore-link"
                      onClick={onClose}
                    >
                      <FontAwesomeIcon
                        icon={item.icon}
                        className="sidebar-explore-icon"
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="sidebar-about-card">
              <p className="sidebar-about-title">About this directory</p>
              <p className="sidebar-about-text">
                Compare Google Summer of Code organizations across participation
                years, technologies, topics, and past accepted projects.
              </p>
            </div>
          </div>
        )}

        <div className="sidebar-footer">
          <div className="sidebar-footer-actions">
            <div className="sidebar-gh-star">
              <GitHubButton
                key={theme}
                data-color-scheme={theme === "dark" ? "dark" : "light"}
                data-size="large"
                href="https://github.com/nishantwrp/gsoc-organizations"
                data-icon="octicon-star"
                data-show-count="true"
                aria-label="Star nishantwrp/gsoc-organizations on GitHub"
              >
                Star
              </GitHubButton>
            </div>
            <div className="sidebar-footer-links">
              <a
                href="https://api.gsocorganizations.dev/"
                target="_blank"
                rel="noreferrer"
                className="sidebar-icon-btn"
                title="Public JSON API Documentation"
              >
                <FontAwesomeIcon icon={faDatabase} aria-hidden="true" />
                <span>API</span>
              </a>
              <a
                href="https://x.com/nishantwrp"
                target="_blank"
                rel="noreferrer"
                className="sidebar-icon-btn sidebar-icon-btn--square"
                title="Follow @nishantwrp on X"
                aria-label="Follow @nishantwrp on X"
              >
                <FontAwesomeIcon icon={faXTwitter} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="sidebar-footer-credit">
            <span>Made with</span>
            <FontAwesomeIcon
              icon={faHeart}
              className="sidebar-footer-heart"
              aria-hidden="true"
            />
            <span>by</span>
            <a
              href="https://www.github.com/nishantwrp"
              className="sidebar-footer-author"
              target="_blank"
              rel="noreferrer"
            >
              nishantwrp
            </a>
          </div>
        </div>
      </div>
    </aside>
  )
}

export const Sidebar = memo(SidebarComponent)
export default Sidebar
