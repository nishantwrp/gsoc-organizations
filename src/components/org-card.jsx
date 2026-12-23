import React, { memo } from "react"
import PropTypes from "prop-types"
import slugify from "slugify"
import { useBreakpoint } from "gatsby-plugin-breakpoints"
import { Link } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons"

import "./org-card.css"

const OrgCard = ({ data }) => {
  const isMobile = useBreakpoint().md

  const yearKeys = Object.keys(data.years).sort().reverse()
  const isFirstTime2026 = yearKeys.length === 1 && yearKeys[0] === "2026"

  const totalProjects = Object.values(data.years).reduce(
    (sum, yearObj) => sum + (yearObj?.num_projects || 0),
    0
  )

  const years = yearKeys.map(year => (
    <span key={year} className="org-card-year">
      {year}
    </span>
  ))

  const visibleTechnologies = data.technologies.slice(0, 5)
  const extraTechCount = Math.max(0, data.technologies.length - 5)

  const orgUrl = `/organization/${slugify(data.name, { lower: true })}/`

  const card = (
    <article className="org-card-container">
      <div
        className="org-card-logo-container"
        style={{
          backgroundColor: data.image_background_color || "#ffffff",
        }}
      >
        <div
          className="org-card-logo"
          style={{
            backgroundImage: `url(${data.image_url})`,
          }}
          role="img"
          aria-label={`${data.name} logo`}
        />
        {isFirstTime2026 && (
          <span className="org-card-new-badge">New in 2026</span>
        )}
      </div>

      <div className="org-card-body">
        <div className="org-card-title-row">
          <h3 className="org-card-name" title={data.name}>
            {data.name}
          </h3>
          {!isMobile && (
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="org-card-external-icon"
              aria-hidden="true"
            />
          )}
        </div>

        <div className="org-card-meta-row">
          <span className="org-card-category" title={data.category}>
            {data.category}
          </span>
          {totalProjects > 0 && (
            <span className="org-card-project-count">
              {totalProjects} {totalProjects === 1 ? "project" : "projects"}
            </span>
          )}
        </div>

        <p className="org-card-description">{data.description}</p>

        <div className="org-card-footer">
          <div className="org-card-years-container">{years}</div>
          {visibleTechnologies.length > 0 && (
            <div className="org-card-technologies-container">
              {visibleTechnologies.map(tech => (
                <span key={tech} className="org-card-technology">
                  {tech}
                </span>
              ))}
              {extraTechCount > 0 && (
                <span className="org-card-technology-extra">
                  +{extraTechCount} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )

  return isMobile ? (
    <Link to={orgUrl} className="org-card-link-wrap">
      {card}
    </Link>
  ) : (
    <a
      href={orgUrl}
      target="_blank"
      rel="noreferrer"
      className="org-card-link-wrap"
    >
      {card}
    </a>
  )
}

OrgCard.propTypes = {
  data: PropTypes.object.isRequired,
}

const isSameOrg = (prevData, newData) => {
  return prevData.data.name === newData.data.name
}

export default memo(OrgCard, isSameOrg)
