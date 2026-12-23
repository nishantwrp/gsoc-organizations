import React, { useState, useCallback, useMemo } from "react"
import PropTypes from "prop-types"
import { useLocation } from "@reach/router"
import { Link } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowLeft,
  faSliders,
  faBars,
} from "@fortawesome/free-solid-svg-icons"

import "semantic-ui-css/semantic.css"
import "./layout.css"

import Sidebar from "../components/sidebar"
import Search from "../components/search"
import Logo from "../components/logo"
import ThemeToggle from "../components/theme-toggle"
import Dimmer from "../components/mobile/dimmer"
import { useAppSelector } from "../store"
import { getFilters } from "../store/filters"

const Layout = ({ children }) => {
  const location = useLocation()
  const showFiltersAndSearch = location.pathname === "/"
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const filters = useAppSelector(getFilters)

  const activeFilterCount = useMemo(
    () =>
      Object.values(filters).reduce(
        (total, arr) => total + (Array.isArray(arr) ? arr.length : 0),
        0
      ),
    [filters]
  )

  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev)
  }, [])

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false)
  }, [])

  return (
    <div className="app-layout-shell">
      <div className="app-layout-sidebar-slot">
        <Sidebar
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
                to="/"
                className="app-topbar-mobile-back"
                aria-label="Back to all organizations"
              >
                <FontAwesomeIcon icon={faArrowLeft} />
                <Logo size={14} />
                <span className="app-topbar-mobile-brand">GSoC Orgs</span>
              </Link>
            )}
          </div>

          <div className="app-topbar-primary">
            {showFiltersAndSearch ? (
              <Search />
            ) : (
              <Link to="/" className="app-topbar-desktop-back">
                <FontAwesomeIcon icon={faArrowLeft} />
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

Layout.propTypes = {
  children: PropTypes.node.isRequired,
}

export default Layout
