import React, { memo, useCallback } from "react"
import PropTypes from "prop-types"
import slugify from "slugify"
import { navigate } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons"

import "./org-card.css"
import OrgLogo from "./org-logo"

const MOBILE_MEDIA_QUERY = "(max-width: 991px)"

const OrgCard = ({ data, priority = false, firstTimeYear = null }) => {
  const yearKeys = Object.keys(data.years).sort().reverse()
  const isFirstTime =
    firstTimeYear !== null &&
    yearKeys.length === 1 &&
    yearKeys[0] === String(firstTimeYear)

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

  const handleCardClick = useCallback(
    event => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return
      }
      if (
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia(MOBILE_MEDIA_QUERY).matches
      ) {
        event.preventDefault()
        navigate(orgUrl)
      }
    },
    [orgUrl]
  )

  return (
    <a
      href={orgUrl}
      target="_blank"
      rel="noreferrer"
      className="org-card-link-wrap"
      onClick={handleCardClick}
    >
      <article className="org-card-container">
        <OrgLogo
          src={data.image_url}
          name={data.name}
          backgroundColor={data.image_background_color}
          priority={priority}
          className="org-card-logo-container"
        >
          {isFirstTime && (
            <span className="org-card-new-badge">New in {firstTimeYear}</span>
          )}
        </OrgLogo>

        <div className="org-card-body">
          <div className="org-card-title-row">
            <h3 className="org-card-name" title={data.name}>
              {data.name}
            </h3>
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="org-card-external-icon"
              aria-hidden="true"
            />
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
    </a>
  )
}

OrgCard.propTypes = {
  data: PropTypes.object.isRequired,
  priority: PropTypes.bool,
  firstTimeYear: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
}

const isSameOrg = (prevData, newData) => {
  return (
    prevData.data.name === newData.data.name &&
    prevData.priority === newData.priority &&
    prevData.firstTimeYear === newData.firstTimeYear
  )
}

export default memo(OrgCard, isSameOrg)
