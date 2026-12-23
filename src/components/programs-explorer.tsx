"use client"

import React, { useMemo, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowUpRightFromSquare,
  faCalendarPlus,
  faCodePullRequest,
  faCheck,
  faRotateLeft,
} from "@fortawesome/free-solid-svg-icons"
import {
  type OpenSourceProgram,
  buildProgramIcsContent,
  getProgramLiveStatus,
} from "@/data/programs"

import "./seo-collection-page.css"
import "./programs-explorer.css"

const emptySubscribe = () => () => {}

interface ProgramsExplorerProps {
  programs: OpenSourceProgram[]
  orgNameToSlug: Record<string, string>
  faqs: Array<{ question: string; answer: string }>
}

const ALL_TRACKS = [
  "All",
  "Code",
  "AI/ML",
  "Cloud",
  "Systems",
  "Web",
  "Security",
  "Docs",
  "Design",
  "Science",
]

export function ProgramsExplorer({
  programs,
  orgNameToSlug,
  faqs,
}: ProgramsExplorerProps) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
  const [paidOnly, setPaidOnly] = useState(false)
  const [nonStudentOk, setNonStudentOk] = useState(false)
  const [beginnerOnly, setBeginnerOnly] = useState(false)
  const [selectedTrack, setSelectedTrack] = useState("All")

  const now = useMemo(() => (isHydrated ? new Date() : null), [isHydrated])

  const filteredPrograms = useMemo(() => {
    return programs.filter(prog => {
      if (paidOnly && !prog.paid) return false
      if (nonStudentOk && prog.studentOnly) return false
      if (beginnerOnly && !prog.beginnerFriendly) return false
      if (selectedTrack !== "All" && !prog.tracks.includes(selectedTrack)) {
        return false
      }
      return true
    })
  }, [programs, paidOnly, nonStudentOk, beginnerOnly, selectedTrack])

  const hasActiveFilters =
    paidOnly || nonStudentOk || beginnerOnly || selectedTrack !== "All"

  const paidCount = programs.filter(p => p.paid).length
  const nonStudentCount = programs.filter(p => !p.studentOnly).length
  const beginnerCount = programs.filter(p => p.beginnerFriendly).length

  const handleDownloadIcs = (program: OpenSourceProgram) => {
    const ics = buildProgramIcsContent(program)
    if (!ics) return
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${program.id}-deadline.ics`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleReset = () => {
    setPaidOnly(false)
    setNonStudentOk(false)
    setBeginnerOnly(false)
    setSelectedTrack("All")
  }

  return (
    <div className="seo-collection-page">
      <nav className="seo-breadcrumb" aria-label="Breadcrumb">
        <Link href="/" className="seo-breadcrumb-link">
          Home
        </Link>
        <span className="seo-breadcrumb-sep" aria-hidden="true">
          /
        </span>
        <span className="seo-breadcrumb-current" aria-current="page">
          Open Source Programs
        </span>
      </nav>

      <header className="seo-hero">
        <div className="seo-hero-main">
          <h1 className="seo-hero-title">
            Open Source Mentorship &amp; Early-Career Programs
          </h1>
          <p className="seo-hero-intro">
            Go beyond Google Summer of Code — compare {programs.length} paid
            internships, year-round fellowships, and beginner mentorship
            programs including LFX Mentorship, Outreachy, Code for GovTech
            (C4GT), MLH Fellowship, Summer of Bitcoin, and OSPP.
          </p>
        </div>
        <div className="seo-hero-actions">
          <Link href="/contribute/" className="seo-primary-cta">
            <FontAwesomeIcon icon={faCodePullRequest} aria-hidden="true" />
            <span>First Contribution Guide</span>
          </Link>
        </div>
      </header>

      <section className="seo-kpi-grid" aria-label="Programs summary">
        <div className="seo-kpi-card">
          <span className="seo-kpi-label">Curated Programs</span>
          <span className="seo-kpi-value">{programs.length}</span>
        </div>
        <div className="seo-kpi-card">
          <span className="seo-kpi-label">Paid / Stipend</span>
          <span className="seo-kpi-value">{paidCount}</span>
        </div>
        <div className="seo-kpi-card">
          <span className="seo-kpi-label">Open to Non-Students</span>
          <span className="seo-kpi-value">{nonStudentCount}</span>
        </div>
        <div className="seo-kpi-card">
          <span className="seo-kpi-label">Beginner-Friendly</span>
          <span className="seo-kpi-value">{beginnerCount}</span>
        </div>
      </section>

      <section
        className="programs-filter-bar"
        aria-label="Filter mentorship programs"
      >
        <div className="programs-filter-toggles">
          <button
            type="button"
            className={`programs-toggle-btn ${paidOnly ? "programs-toggle-btn--active" : ""}`}
            onClick={() => setPaidOnly(v => !v)}
            aria-pressed={paidOnly}
          >
            {paidOnly && <FontAwesomeIcon icon={faCheck} aria-hidden="true" />}
            <span>Paid only</span>
          </button>
          <button
            type="button"
            className={`programs-toggle-btn ${nonStudentOk ? "programs-toggle-btn--active" : ""}`}
            onClick={() => setNonStudentOk(v => !v)}
            aria-pressed={nonStudentOk}
          >
            {nonStudentOk && (
              <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
            )}
            <span>Open to non-students</span>
          </button>
          <button
            type="button"
            className={`programs-toggle-btn ${beginnerOnly ? "programs-toggle-btn--active" : ""}`}
            onClick={() => setBeginnerOnly(v => !v)}
            aria-pressed={beginnerOnly}
          >
            {beginnerOnly && (
              <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
            )}
            <span>Beginner-friendly</span>
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              className="programs-reset-btn"
              onClick={handleReset}
            >
              <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <div className="programs-track-row" role="group" aria-label="Track">
          {ALL_TRACKS.map(track => (
            <button
              key={track}
              type="button"
              className={`programs-track-pill ${selectedTrack === track ? "programs-track-pill--active" : ""}`}
              onClick={() => setSelectedTrack(track)}
              aria-pressed={selectedTrack === track}
            >
              {track}
            </button>
          ))}
        </div>

        <p className="programs-result-count" aria-live="polite">
          Showing {filteredPrograms.length} of {programs.length} programs
        </p>
      </section>

      {filteredPrograms.length > 0 ? (
        <section className="programs-grid" aria-label="Program cards">
          {filteredPrograms.map(prog => {
            const status = now
              ? getProgramLiveStatus(prog, now)
              : prog.applicationWindow.rolling
                ? {
                    key: "rolling" as const,
                    label: "Rolling / Periodic",
                    tone: "info" as const,
                  }
                : {
                    key: "upcoming" as const,
                    label: "Scheduled cycle",
                    tone: "neutral" as const,
                  }

            const linkedOrgs = prog.featuredOrgs
              .map(name => ({ name, slug: orgNameToSlug[name] }))
              .filter(item => Boolean(item.slug))

            return (
              <article key={prog.id} className="program-card">
                <div className="program-card-top">
                  <div className="program-card-badges">
                    <span
                      className={`program-status-pill program-status-pill--${status.tone}`}
                    >
                      {status.label}
                    </span>
                    <span
                      className={`program-badge ${prog.paid ? "program-badge--paid" : "program-badge--community"}`}
                    >
                      {prog.paid ? "Paid" : "Community / Unpaid"}
                    </span>
                    {!prog.studentOnly && (
                      <span className="program-badge">Non-students OK</span>
                    )}
                  </div>
                  <h2 className="program-card-title">{prog.name}</h2>
                  <p className="program-card-org">
                    {prog.organizer} · {prog.region}
                  </p>
                </div>

                <p className="program-card-tagline">{prog.tagline}</p>

                <dl className="program-card-facts">
                  <div>
                    <dt>Stipend</dt>
                    <dd>{prog.stipend}</dd>
                  </div>
                  <div>
                    <dt>Cadence</dt>
                    <dd>{prog.cadence}</dd>
                  </div>
                  <div>
                    <dt>Typical Window</dt>
                    <dd>{prog.applicationWindow.label}</dd>
                  </div>
                  <div>
                    <dt>Eligibility</dt>
                    <dd>{prog.eligibility.join(" · ")}</dd>
                  </div>
                </dl>

                <div className="program-card-tracks">
                  {prog.tracks.map(t => (
                    <span key={t} className="program-track-chip">
                      {t}
                    </span>
                  ))}
                </div>

                {linkedOrgs.length > 0 && (
                  <div className="program-card-orgs">
                    <span className="program-card-orgs-label">
                      Overlapping GSoC orgs:
                    </span>
                    <div className="program-card-org-links">
                      {linkedOrgs.map(item => (
                        <Link
                          key={item.slug}
                          href={`/organization/${item.slug}/`}
                          className="program-org-chip"
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="program-card-actions">
                  <a
                    href={prog.url}
                    target="_blank"
                    rel="noreferrer"
                    className="program-primary-btn"
                  >
                    <span>Official Website</span>
                    <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      aria-hidden="true"
                    />
                  </a>
                  {prog.applicationWindow.openDate && (
                    <button
                      type="button"
                      className="program-secondary-btn"
                      onClick={() => handleDownloadIcs(prog)}
                      title={`Download .ics calendar reminder for ${prog.shortName}`}
                    >
                      <FontAwesomeIcon
                        icon={faCalendarPlus}
                        aria-hidden="true"
                      />
                      <span>Add .ics</span>
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </section>
      ) : (
        <div className="programs-empty">
          <p>No programs match the current filter combination.</p>
          <button
            type="button"
            className="program-primary-btn"
            onClick={handleReset}
          >
            Reset filters
          </button>
        </div>
      )}

      <section className="programs-calendar-card">
        <div className="programs-calendar-header">
          <h2 className="seo-section-title">Year-Round Program Calendar</h2>
          <p className="programs-calendar-sub">
            Don&apos;t wait once a year for GSoC — plan applications across all
            four quarters. Always verify final dates on each official site.
          </p>
        </div>
        <div className="programs-table-wrap">
          <table className="programs-table">
            <thead>
              <tr>
                <th>Program</th>
                <th>Cadence</th>
                <th>Typical Application Window</th>
                <th>Stipend</th>
                <th>Eligibility</th>
              </tr>
            </thead>
            <tbody>
              {programs.map(prog => (
                <tr key={prog.id}>
                  <td>
                    <a
                      href={prog.timelineUrl || prog.url}
                      target="_blank"
                      rel="noreferrer"
                      className="programs-table-link"
                    >
                      {prog.shortName}
                    </a>
                  </td>
                  <td>{prog.cadence}</td>
                  <td>{prog.applicationWindow.label}</td>
                  <td>{prog.stipend}</td>
                  <td>
                    {prog.studentOnly
                      ? "University students"
                      : "Students & non-students"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="seo-section">
        <h2 className="seo-section-title">Frequently Asked Questions</h2>
        <div className="seo-faq-list">
          {faqs.map(faq => (
            <details key={faq.question} className="seo-faq-item" open>
              <summary className="seo-faq-question">{faq.question}</summary>
              <p className="seo-faq-answer">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
