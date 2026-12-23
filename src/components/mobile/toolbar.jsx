import React, { useCallback, useState, useMemo, memo } from "react"
import PropTypes from "prop-types"
import { Link } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faSliders,
  faBars,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons"

import "./toolbar.css"

import Dimmer from "./dimmer"
import Logo from "../logo"
import Sidebar from "../sidebar"
import Search from "../search"
import ThemeToggle from "../theme-toggle"
import { useAppSelector } from "../../store"
import { getFilters } from "../../store/filters"

const Toolbar = ({ showSearch }) => {
  const [isSidebarVisible, setSidebarVisibility] = useState(false)
  const filters = useAppSelector(getFilters)

  const activeFilterCount = useMemo(
    () =>
      Object.values(filters).reduce(
        (total, arr) => total + (Array.isArray(arr) ? arr.length : 0),
        0
      ),
    [filters]
  )

  const toggleSidebarVisibility = useCallback(() => {
    setSidebarVisibility(isVisible => !isVisible)
  }, [])

  const closeSidebar = useCallback(() => {
    setSidebarVisibility(false)
  }, [])

  return (
    <>
      <header className="mobile-toolbar">
        <div className="mobile-toolbar-left noselect">
          {showSearch ? (
            <Logo size={15} />
          ) : (
            <Link
              to="/"
              className="mobile-toolbar-back-link"
              aria-label="Back to all organizations"
            >
              <FontAwesomeIcon icon={faArrowLeft} />
              <Logo size={14} />
              <span className="mobile-toolbar-brand-text">GSoC Orgs</span>
            </Link>
          )}
        </div>

        {showSearch && (
          <div className="mobile-toolbar-search">
            <Search />
          </div>
        )}

        <div className="mobile-toolbar-actions">
          <ThemeToggle compact />
          <button
            type="button"
            className="mobile-toolbar-drawer-btn noselect"
            onClick={toggleSidebarVisibility}
            aria-label={
              showSearch ? "Open filters and menu" : "Open navigation menu"
            }
            aria-expanded={isSidebarVisible}
          >
            <FontAwesomeIcon icon={showSearch ? faSliders : faBars} />
            {showSearch && activeFilterCount > 0 && (
              <span className="mobile-toolbar-filter-badge">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <Dimmer onClick={closeSidebar} isSidebarVisible={isSidebarVisible} />
      <Sidebar
        config={{
          mode: "mobile",
          visible: isSidebarVisible,
        }}
        showFilters={showSearch}
        onClose={closeSidebar}
      />
    </>
  )
}

Toolbar.propTypes = {
  showSearch: PropTypes.bool.isRequired,
}

export default memo(Toolbar)
