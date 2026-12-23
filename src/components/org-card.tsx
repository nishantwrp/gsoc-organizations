"use client"

import React, { memo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowUpRightFromSquare,
  faArrowRightArrowLeft,
  faStar,
} from "@fortawesome/free-solid-svg-icons"
import type { OrganizationSummary } from "@/types/organization"
import { getOrgExtra } from "@/data/org-extras"
import OrgLogo from "./org-logo"

import "./org-card.css"

const MOBILE_MEDIA_QUERY = "(max-width: 991px)"

interface OrgCardProps {
  data: OrganizationSummary
  priority?: boolean
  firstTimeYear?: number | null
  isSaved?: boolean
  isCompared?: boolean
  compareDisabled?: boolean
  onToggleSave?: (slug: string) => void
  onToggleCompare?: (slug: string) => void
}

function OrgCardComponent({
  data,
  priority = false,
  firstTimeYear = null,
  isSaved = false,
  isCompared = false,
  compareDisabled = false,
  onToggleSave,
  onToggleCompare,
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
  const extra = getOrgExtra(data.name)
  const hasQuickActions = Boolean(onToggleSave || onToggleCompare)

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
    <div className="org-card-shell">
      {hasQuickActions && (
        <div className="org-card-quick-actions">
          {onToggleSave && (
            <button
              type="button"
              className={`org-card-icon-action ${isSaved ? "org-card-icon-action--saved" : ""}`}
              onClick={event => {
                event.stopPropagation()
                onToggleSave(data.slug)
              }}
              aria-label={
                isSaved
                  ? `Remove ${data.name} from saved shortlist`
                  : `Save ${data.name} to shortlist`
              }
              aria-pressed={isSaved}
              title={isSaved ? "Saved in shortlist" : "Save to shortlist"}
            >
              <FontAwesomeIcon icon={faStar} aria-hidden="true" />
            </button>
          )}
          {onToggleCompare && (
            <button
              type="button"
              className={`org-card-icon-action ${isCompared ? "org-card-icon-action--compared" : ""}`}
              disabled={!isCompared && compareDisabled}
              onClick={event => {
                event.stopPropagation()
                onToggleCompare(data.slug)
              }}
              aria-label={
                isCompared
                  ? `Remove ${data.name} from comparison`
                  : `Add ${data.name} to comparison`
              }
              aria-pressed={isCompared}
              title={
                isCompared
                  ? "Remove from compare"
                  : compareDisabled
                    ? "Compare limit reached (4 max)"
                    : "Compare side-by-side"
              }
            >
              <FontAwesomeIcon
                icon={faArrowRightArrowLeft}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      )}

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

            {extra && extra.programs.length > 0 && (
              <div className="org-card-programs-row">
                {extra.programs.slice(0, 2).map(prog => (
                  <span key={prog} className="org-card-program-pill">
                    Also in {prog}
                  </span>
                ))}
              </div>
            )}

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
    </div>
  )
}

export const OrgCard = memo(OrgCardComponent)
export default OrgCard
