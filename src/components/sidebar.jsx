import React, { useCallback, useMemo, memo } from "react"
import PropTypes from "prop-types"
import { useStaticQuery, graphql, Link } from "gatsby"
import GitHubButton from "react-github-btn"
import { OutboundLink } from "gatsby-plugin-google-gtag"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faXTwitter } from "@fortawesome/free-brands-svg-icons"
import {
  faDatabase,
  faHeart,
  faXmark,
  faRotateLeft,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons"

import "./sidebar.css"
import Filter from "./filters/filter"
import Logo from "./logo"
import { useAppDispatch, useAppSelector } from "../store"
import { clearFilters, getFilters } from "../store/filters"
import { useTheme } from "../context/theme"

const getSidebarStyles = config => {
  if (config.mode === "desktop") {
    return {
      width: "var(--sidebar-width)",
    }
  }

  if (config.mode === "mobile") {
    const mobileCss = {
      width: "320px",
      maxWidth: "85vw",
    }

    if (config.visible) {
      return {
        ...mobileCss,
        transform: "translateX(0%)",
      }
    } else {
      return {
        ...mobileCss,
        transform: "translateX(-105%)",
      }
    }
  }
}

const Sidebar = ({ config, showFilters, onClose }) => {
  const dispatch = useAppDispatch()
  const filters = useAppSelector(getFilters)
  const { theme } = useTheme()
  const sidebarStyle = useMemo(() => getSidebarStyles(config), [config])
  const isMobile = config.mode === "mobile"

  const activeFilterCount = useMemo(
    () =>
      Object.values(filters).reduce(
        (total, arr) => total + (Array.isArray(arr) ? arr.length : 0),
        0
      ),
    [filters]
  )

  const {
    filter: { topics, technologies, years, categories },
  } = useStaticQuery(graphql`
    {
      filter {
        topics {
          name
          frequency
        }
        technologies {
          name
          frequency
        }
        years {
          name
          frequency
        }
        categories {
          name
          frequency
        }
      }
    }
  `)

  const clearAllFilters = useCallback(() => {
    dispatch(clearFilters())
  }, [dispatch])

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
    <div
      className={`sidebar-sidebar ${isMobile ? "sidebar-sidebar--mobile" : ""}`}
      style={sidebarStyle}
    >
      <div className="sidebar-div">
        <div className="sidebar-header">
          {showFilters ? (
            brandContent
          ) : (
            <Link to="/" className="sidebar-brand-link" onClick={onClose}>
              {brandContent}
            </Link>
          )}
          {isMobile && onClose && (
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

        {showFilters ? (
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
                onClick={clearAllFilters}
                disabled={activeFilterCount === 0}
              >
                <FontAwesomeIcon icon={faRotateLeft} />
                <span>Reset</span>
              </button>
            </div>
            <div className="sidebar-content-filters">
              <Filter
                name="shortcuts"
                choices={[{ name: "First-time organizations", frequency: 16 }]}
                sortBy="frequency"
              />
              <Filter name="years" choices={years} sortBy="name" order="desc" />
              <Filter name="categories" choices={categories} sortBy="name" />
              <Filter
                name="technologies"
                choices={technologies}
                sortBy="frequency"
              />
              <Filter
                name="topics"
                choices={topics}
                showDivider={false}
                sortBy="frequency"
              />
            </div>
          </div>
        ) : (
          <div className="sidebar-org-nav">
            <Link to="/" className="sidebar-back-btn" onClick={onClose}>
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>Browse all organizations</span>
            </Link>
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
              <OutboundLink
                href="https://api.gsocorganizations.dev/"
                target="_blank"
                rel="noreferrer"
                className="sidebar-icon-btn"
                title="Public JSON API Documentation"
                aria-label="API Documentation"
              >
                <FontAwesomeIcon icon={faDatabase} />
                <span>API</span>
              </OutboundLink>
              <OutboundLink
                href="https://x.com/nishantwrp"
                target="_blank"
                rel="noreferrer"
                className="sidebar-icon-btn sidebar-icon-btn--square"
                title="Follow @nishantwrp on X"
                aria-label="X / Twitter"
              >
                <FontAwesomeIcon icon={faXTwitter} />
              </OutboundLink>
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
            <OutboundLink
              href="https://www.github.com/nishantwrp"
              className="sidebar-footer-author"
              target="_blank"
              rel="noreferrer"
            >
              nishantwrp
            </OutboundLink>
          </div>
        </div>
      </div>
    </div>
  )
}

Sidebar.propTypes = {
  config: PropTypes.object,
  showFilters: PropTypes.bool,
  onClose: PropTypes.func,
}

Sidebar.defaultProps = {
  config: {
    mode: "desktop",
  },
  showFilters: true,
  onClose: undefined,
}

export default memo(Sidebar)
