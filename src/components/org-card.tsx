"use client"

import React, { memo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons"
import type { OrganizationSummary } from "@/types/organization"
import OrgLogo from "./org-logo"

import "./org-card.css"

const MOBILE_MEDIA_QUERY = "(max-width: 991px)"

interface OrgCardProps {
  data: OrganizationSummary
  priority?: boolean
  firstTimeYear?: number | null
}

function OrgCardComponent({
  data,
  priority = false,
  firstTimeYear = null,
}: OrgCardProps) {
  const router = useRouter()
  const yearKeys = [...data.years].reverse()
  const isFirstTime =
    firstTimeYear !== null &&
    yearKeys.length === 1 &&
    yearKeys[0] === String(firstTimeYear)

  const visibleTechnologies = data.technologies.slice(0, 5)
  const extraTechCount = Math.max(0, data.technologies.length - 5)
  const orgUrl = `/organization/${data.slug}/`

  const handleCardClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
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
        window.matchMedia?.(MOBILE_MEDIA_QUERY).matches
      ) {
        event.preventDefault()
        router.push(orgUrl)
      }
    },
    [orgUrl, router]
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
            <h2 className="org-card-name" title={data.name}>
              {data.name}
            </h2>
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
            {data.totalProjects > 0 && (
              <span className="org-card-project-count">
                {data.totalProjects}{" "}
                {data.totalProjects === 1 ? "project" : "projects"}
              </span>
            )}
          </div>

          <p className="org-card-description">{data.description}</p>

          <div className="org-card-footer">
            <div className="org-card-years-container">
              {yearKeys.map(year => (
                <span key={year} className="org-card-year">
                  {year}
                </span>
              ))}
            </div>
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

export const OrgCard = memo(OrgCardComponent)
export default OrgCard
