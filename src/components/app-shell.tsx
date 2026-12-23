"use client"

import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowLeft,
  faSliders,
  faBars,
} from "@fortawesome/free-solid-svg-icons"
import type { FilterCatalog } from "@/types/organization"
import { useOptionalExploreState } from "@/context/explore-state"
import Sidebar from "./sidebar"
import Search from "./search"
import Logo from "./logo"
import ThemeToggle from "./theme-toggle"
import Dimmer from "./mobile/dimmer"

import "@/layouts/layout.css"

interface AppShellProps {
  children: React.ReactNode
  filterCatalog?: FilterCatalog
  showFiltersAndSearch?: boolean
}

export function AppShell({
  children,
  filterCatalog,
  showFiltersAndSearch = false,
}: AppShellProps) {
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const exploreState = useOptionalExploreState()
  const activeFilterCount = exploreState?.activeFilterCount ?? 0

  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev)
  }, [])

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false)
  }, [])

  useEffect(() => {
    if (!isSidebarOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isSidebarOpen])

  return (
    <div className="app-layout-shell">
      <div className="app-layout-sidebar-slot">
        <Sidebar
          filterCatalog={filterCatalog}
          showFilters={showFiltersAndSearch}
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
        />
      </div>

      <Dimmer onClick={closeSidebar} isSidebarVisible={isSidebarOpen} />

      <div className="app-layout-main">
        <header className="app-layout-topbar">
          <div className="app-topbar-mobile-left noselect">
            {showFiltersAndSearch ? (
              <Logo size={15} />
            ) : (
              <Link
                href="/"
                className="app-topbar-mobile-back"
                aria-label="GSoC Orgs - Back to all organizations"
              >
                <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
                <Logo size={14} />
                <span className="app-topbar-mobile-brand">GSoC Orgs</span>
              </Link>
            )}
          </div>

          <div className="app-topbar-primary">
            {showFiltersAndSearch ? (
              <Search />
            ) : (
              <Link href="/" className="app-topbar-desktop-back">
                <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
                <span>All Organizations</span>
              </Link>
            )}
          </div>

          <div className="app-topbar-actions">
            <ThemeToggle />
            <button
              type="button"
              className="app-topbar-drawer-btn noselect"
              onClick={toggleSidebar}
              aria-label={
                showFiltersAndSearch
                  ? "Open filters and menu"
                  : "Open navigation menu"
              }
              aria-expanded={isSidebarOpen}
            >
              <FontAwesomeIcon
                icon={showFiltersAndSearch ? faSliders : faBars}
                aria-hidden="true"
              />
              {showFiltersAndSearch && activeFilterCount > 0 && (
                <span className="app-topbar-filter-badge">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="app-layout-content">{children}</main>
      </div>
    </div>
  )
}
