"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowUpRightFromSquare,
  faCheck,
  faLink,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons"
import type { OrganizationSummary } from "@/types/organization"
import { getOrgExtra, getUnclaimedGfiUrl } from "@/data/org-extras"
import OrgLogo from "./org-logo"

import "./compare-modal.css"

interface CompareModalProps {
  open: boolean
  organizations: OrganizationSummary[]
  onClose: () => void
  onRemove: (slug: string) => void
  onClear: () => void
}

export function CompareModal({
  open,
  organizations,
  onClose,
  onRemove,
  onClear,
}: CompareModalProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") return
    const slugs = organizations.map(o => o.slug).join(",")
    const url = `${window.location.origin}/?compare=${encodeURIComponent(slugs)}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div
      className="compare-modal-backdrop"
      onClick={event => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="compare-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-modal-title"
      >
        <div className="compare-modal-header">
          <div>
            <h2 id="compare-modal-title" className="compare-modal-title">
              Compare Organizations ({organizations.length}/4)
            </h2>
            <p className="compare-modal-subtitle">
              Side-by-side comparison of GSoC track record, stack, and other
              programs
            </p>
          </div>
          <div className="compare-modal-header-actions">
            {organizations.length > 0 && (
              <>
                <button
                  type="button"
                  className="compare-modal-action-btn"
                  onClick={handleCopyShareLink}
                >
                  <FontAwesomeIcon
                    icon={copied ? faCheck : faLink}
                    aria-hidden="true"
                  />
                  <span>{copied ? "Link Copied" : "Copy Share Link"}</span>
                </button>
                <button
                  type="button"
                  className="compare-modal-action-btn compare-modal-action-btn--muted"
                  onClick={onClear}
                >
                  <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </>
            )}
            <button
              type="button"
              className="compare-modal-close-btn"
              onClick={onClose}
              aria-label="Close comparison dialog"
            >
              <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="compare-modal-body">
          {organizations.length === 0 ? (
            <p className="compare-modal-empty">
              Select up to 4 organizations using the compare button on any
              organization card to compare them side by side.
            </p>
          ) : (
            <div className="compare-modal-table-wrap">
              <table className="compare-modal-table">
                <thead>
                  <tr>
                    <th className="compare-modal-label-col">Metric</th>
                    {organizations.map(org => (
                      <th key={org.slug} className="compare-modal-org-col">
                        <div className="compare-modal-org-head">
                          <OrgLogo
                            src={org.image_url}
                            name={org.name}
                            backgroundColor={org.image_background_color}
                            className="compare-modal-logo"
                          />
                          <Link
                            href={`/organization/${org.slug}/`}
                            className="compare-modal-org-link"
                          >
                            {org.name}
                          </Link>
                          <button
                            type="button"
                            className="compare-modal-remove-btn"
                            onClick={() => onRemove(org.slug)}
                            aria-label={`Remove ${org.name} from comparison`}
                          >
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>Category</th>
                    {organizations.map(org => (
                      <td key={org.slug}>{org.category}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>Years Active</th>
                    {organizations.map(org => {
                      const latest = org.years[org.years.length - 1]
                      const earliest = org.years[0]
                      return (
                        <td key={org.slug}>
                          <strong>
                            {org.years.length}{" "}
                            {org.years.length === 1 ? "yr" : "yrs"}
                          </strong>{" "}
                          {earliest && latest && (
                            <span className="compare-modal-muted">
                              (
                              {earliest === latest
                                ? earliest
                                : `${earliest}–${latest}`}
                              )
                            </span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                  <tr>
                    <th>Completed Projects</th>
                    {organizations.map(org => (
                      <td key={org.slug}>
                        <strong>{org.totalProjects.toLocaleString()}</strong>{" "}
                        {org.years.length > 0 && org.totalProjects > 0 && (
                          <span className="compare-modal-muted">
                            ({(org.totalProjects / org.years.length).toFixed(1)}
                            /yr)
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>Technologies</th>
                    {organizations.map(org => (
                      <td key={org.slug}>
                        <div className="compare-modal-pills">
                          {org.technologies.slice(0, 6).map(t => (
                            <span key={t} className="compare-modal-pill">
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>Other Programs</th>
                    {organizations.map(org => {
                      const extra = getOrgExtra(org.name)
                      return (
                        <td key={org.slug}>
                          {extra && extra.programs.length > 0 ? (
                            <div className="compare-modal-pills">
                              {extra.programs.map(p => (
                                <span
                                  key={p}
                                  className="compare-modal-pill compare-modal-pill--accent"
                                >
                                  {p}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="compare-modal-muted">GSoC</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                  <tr>
                    <th>Starter Issues</th>
                    {organizations.map(org => {
                      const extra = getOrgExtra(org.name)
                      const gfiUrl = extra
                        ? getUnclaimedGfiUrl(extra.github, extra.gfiLabel)
                        : null
                      return (
                        <td key={org.slug}>
                          <div className="compare-modal-links">
                            <Link
                              href={`/organization/${org.slug}/`}
                              className="compare-modal-inline-link"
                            >
                              Full profile →
                            </Link>
                            {gfiUrl && (
                              <a
                                href={gfiUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="compare-modal-inline-link"
                              >
                                Free GFIs{" "}
                                <FontAwesomeIcon
                                  icon={faArrowUpRightFromSquare}
                                  aria-hidden="true"
                                />
                              </a>
                            )}
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
