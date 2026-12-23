import React from "react"
import PropTypes from "prop-types"
import { Link } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons"

import "./layout.css"

import Sidebar from "../../components/sidebar"
import Search from "../../components/search"
import ThemeToggle from "../../components/theme-toggle"

const Layout = ({ children, showFiltersAndSearch }) => {
  return (
    <div className="desktop-layout-shell">
      <aside className="desktop-layout-sidebar-slot">
        <Sidebar showFilters={showFiltersAndSearch} />
      </aside>
      <div className="desktop-layout-main">
        <header className="desktop-layout-topbar">
          <div className="desktop-layout-topbar-left">
            {showFiltersAndSearch ? (
              <Search />
            ) : (
              <Link to="/" className="desktop-topbar-back-link">
                <FontAwesomeIcon icon={faArrowLeft} />
                <span>All Organizations</span>
              </Link>
            )}
          </div>
          <div className="desktop-layout-topbar-right">
            <ThemeToggle />
          </div>
        </header>
        <main className="desktop-layout-content">{children}</main>
      </div>
    </div>
  )
}

Layout.propTypes = {
  children: PropTypes.node.isRequired,
  showFiltersAndSearch: PropTypes.bool,
}

export default Layout
