"use client"

import React, { useMemo, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowUpRightFromSquare,
  faBookOpen,
  faCheck,
  faCircleCheck,
  faCircleXmark,
  faCompass,
  faCopy,
  faMagnifyingGlass,
  faRotateLeft,
} from "@fortawesome/free-solid-svg-icons"
import { faGithub } from "@fortawesome/free-brands-svg-icons"

import "./seo-collection-page.css"
import "./contribute-hub.css"

export interface ChecklistStep {
  id: string
  title: string
  detail: string
}

export interface StarterOrgEntry {
  name: string
  slug: string
  category: string
  description: string
  technologies: string[]
  yearsCount: number
  latestYear: string
  totalProjects: number
  guideUrl: string | null
  githubUrl: string
  gfiUrl: string
  gfiLabel: string
  programs: string[]
  beginnerNote: string
}

interface ContributeHubProps {
  steps: ChecklistStep[]
  starterOrgs: StarterOrgEntry[]
}

const STORAGE_KEY = "gsoc-orgs-first-pr-checklist-v1"
const checklistListeners = new Set<() => void>()

function subscribeChecklist(listener: () => void): () => void {
  checklistListeners.add(listener)
  return () => {
    checklistListeners.delete(listener)
  }
}

function getChecklistSnapshot(): string {
  if (typeof window === "undefined") return "[]"
  try {
    return window.localStorage.getItem(STORAGE_KEY) || "[]"
  } catch {
    return "[]"
  }
}

function writeChecklist(ids: string[]): void {
  try {
    if (ids.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY)
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
    }
  } catch {
    // Ignore storage errors
  }
  checklistListeners.forEach(listener => listener())
}

const STACK_FILTERS = [
  "All",
  "python",
  "javascript",
  "typescript",
  "c++",
  "c",
  "rust",
  "go",
  "java",
  "react",
  "django",
  "flutter",
  "kotlin",
  "kubernetes",
]

const STACK_LABELS: Record<string, string> = {
  All: "All Stacks",
  python: "Python",
  javascript: "JavaScript",
  typescript: "TypeScript",
  "c++": "C++",
  c: "C",
  rust: "Rust",
  go: "Go",
  java: "Java",
  react: "React",
  django: "Django",
  flutter: "Flutter",
  kotlin: "Kotlin",
  kubernetes: "Kubernetes",
}

const PR_TEMPLATE = `## Summary
Fixes #<issue-number>

- Briefly explain what bug this fixes or what improvement this adds.
- Keep scope focused on a single issue.

## How I Verified This
- [ ] Built and ran the project locally
- [ ] Added or updated unit tests (\`<test command>\`)
- [ ] Ran linter / formatter cleanly

## Notes for Reviewers
- Any trade-offs, edge cases, or screenshots (if UI changed).`

export function ContributeHub({ steps, starterOrgs }: ContributeHubProps) {
  const checklistRaw = useSyncExternalStore(
    subscribeChecklist,
    getChecklistSnapshot,
    () => "[]"
  )
  const completedIds = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(checklistRaw)
      return Array.isArray(parsed)
        ? parsed.filter((v): v is string => typeof v === "string")
        : []
    } catch {
      return []
    }
  }, [checklistRaw])

  const [selectedStack, setSelectedStack] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [copiedTemplate, setCopiedTemplate] = useState(false)

  const toggleStep = (id: string) => {
    const next = completedIds.includes(id)
      ? completedIds.filter(item => item !== id)
      : [...completedIds, id]
    writeChecklist(next)
  }

  const resetChecklist = () => {
    writeChecklist([])
  }

  const filteredOrgs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return starterOrgs.filter(org => {
      if (selectedStack !== "All") {
        const hasTech = org.technologies.some(
          t => t.toLowerCase() === selectedStack
        )
        if (!hasTech) return false
      }
      if (q) {
        const haystack =
          `${org.name} ${org.category} ${org.technologies.join(" ")} ${org.beginnerNote} ${org.programs.join(" ")}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [starterOrgs, selectedStack, searchQuery])

  const progressPct = Math.round((completedIds.length / steps.length) * 100)

  const handleCopyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(PR_TEMPLATE)
      setCopiedTemplate(true)
      setTimeout(() => setCopiedTemplate(false), 2200)
    } catch {
      // Fallback ignored
    }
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
          First Contributions
        </span>
      </nav>

      <header className="seo-hero">
        <div className="seo-hero-main">
          <h1 className="seo-hero-title">
            Make Your First Open Source Contribution
          </h1>
          <p className="seo-hero-intro">
            Go from browsing organizations to landing your first merged pull
            request. Follow the 6-step playbook, find genuinely unclaimed{" "}
            <code>good first issue</code> tickets across {starterOrgs.length}{" "}
            curated GSoC/LFX/Outreachy organizations, and avoid the common
            newcomer pitfalls maintainers flag.
          </p>
        </div>
        <div className="seo-hero-actions">
          <Link href="/programs/" className="seo-primary-cta">
            <FontAwesomeIcon icon={faCompass} aria-hidden="true" />
            <span>Explore Programs</span>
          </Link>
        </div>
      </header>

      {/* Interactive 6-step checklist */}
      <section
        className="contribute-card"
        aria-label="First merged PR checklist"
      >
        <div className="contribute-card-header">
          <div>
            <h2 className="contribute-card-title">
              Your First Merged PR Checklist
            </h2>
            <p className="contribute-card-subtitle">
              Progress is saved automatically in your browser — check off each
              milestone as you go.
            </p>
          </div>
          <div className="contribute-progress-controls">
            <span className="contribute-progress-pill">
              {completedIds.length} / {steps.length} complete ({progressPct}%)
            </span>
            {completedIds.length > 0 && (
              <button
                type="button"
                className="contribute-text-btn"
                onClick={resetChecklist}
              >
                <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div
          className="contribute-progress-bar"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="First contribution checklist progress"
        >
          <div
            className="contribute-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <ol className="contribute-checklist">
          {steps.map((step, index) => {
            const checked = completedIds.includes(step.id)
            return (
              <li
                key={step.id}
                className={`contribute-step ${checked ? "contribute-step--done" : ""}`}
              >
                <label className="contribute-step-label">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleStep(step.id)}
                    className="contribute-step-checkbox"
                  />
                  <span className="contribute-step-num" aria-hidden="true">
                    {checked ? <FontAwesomeIcon icon={faCheck} /> : index + 1}
                  </span>
                  <span className="contribute-step-copy">
                    <span className="contribute-step-title">{step.title}</span>
                    <span className="contribute-step-detail">
                      {step.detail}
                    </span>
                  </span>
                </label>
              </li>
            )
          })}
        </ol>
      </section>

      {/* Starter org finder with live unclaimed GFI search */}
      <section
        className="contribute-card"
        aria-label="Find starter organizations with unclaimed good first issues"
      >
        <div className="contribute-card-header">
          <div>
            <h2 className="contribute-card-title">
              Starter-Friendly Organizations &amp; Live Unclaimed Issues
            </h2>
            <p className="contribute-card-subtitle">
              Every &ldquo;Free Good First Issues&rdquo; link queries GitHub
              live with <code>is:open no:assignee -linked:pr</code> so you only
              see issues nobody has already claimed.
            </p>
          </div>
        </div>

        <div className="contribute-finder-controls">
          <div className="contribute-search-wrap">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="contribute-search-icon"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Filter starter orgs by name, stack, or program (e.g. LFX, Rust, Django)..."
              aria-label="Filter starter organizations"
              className="contribute-search-input"
            />
          </div>

          <div
            className="contribute-stack-pills"
            role="group"
            aria-label="Filter by technology stack"
          >
            {STACK_FILTERS.map(stack => (
              <button
                key={stack}
                type="button"
                className={`contribute-stack-pill ${selectedStack === stack ? "contribute-stack-pill--active" : ""}`}
                onClick={() => setSelectedStack(stack)}
                aria-pressed={selectedStack === stack}
              >
                {STACK_LABELS[stack] ?? stack}
              </button>
            ))}
          </div>

          <p className="contribute-result-count" aria-live="polite">
            Showing {filteredOrgs.length} of {starterOrgs.length} curated
            starter organizations
          </p>
        </div>

        {filteredOrgs.length > 0 ? (
          <div className="contribute-org-grid">
            {filteredOrgs.map(org => (
              <article key={org.slug} className="contribute-org-card">
                <div className="contribute-org-top">
                  <Link
                    href={`/organization/${org.slug}/`}
                    className="contribute-org-name"
                  >
                    {org.name}
                  </Link>
                  <div className="contribute-org-meta">
                    <span>
                      {org.yearsCount} {org.yearsCount === 1 ? "yr" : "yrs"}
                    </span>
                    {org.totalProjects > 0 && (
                      <span>
                        {org.totalProjects}{" "}
                        {org.totalProjects === 1 ? "project" : "projects"}
                      </span>
                    )}
                    {org.latestYear && <span>Last: {org.latestYear}</span>}
                  </div>
                </div>

                {org.programs.length > 0 && (
                  <div className="contribute-org-programs">
                    {org.programs.map(prog => (
                      <Link
                        key={prog}
                        href="/programs/"
                        className="contribute-program-badge"
                      >
                        Also in {prog}
                      </Link>
                    ))}
                  </div>
                )}

                <p className="contribute-org-note">{org.beginnerNote}</p>

                <div className="contribute-org-techs">
                  {org.technologies.slice(0, 5).map(tech => (
                    <span key={tech} className="contribute-org-tech">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="contribute-org-actions">
                  <a
                    href={org.gfiUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="contribute-gfi-btn"
                    title={`Search unclaimed '${org.gfiLabel}' issues in ${org.name}`}
                  >
                    <span>Free Good First Issues</span>
                    <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      aria-hidden="true"
                    />
                  </a>
                  <a
                    href={org.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="contribute-icon-link"
                    title={`${org.name} on GitHub`}
                  >
                    <FontAwesomeIcon icon={faGithub} aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                  {org.guideUrl && (
                    <a
                      href={org.guideUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="contribute-icon-link"
                      title={`${org.name} contribution guide`}
                    >
                      <FontAwesomeIcon icon={faBookOpen} aria-hidden="true" />
                      <span>Guide</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="contribute-empty">
            <p>No starter organizations match that filter yet.</p>
            <button
              type="button"
              className="contribute-gfi-btn"
              onClick={() => {
                setSelectedStack("All")
                setSearchQuery("")
              }}
            >
              Show all starter organizations
            </button>
          </div>
        )}
      </section>

      {/* Anti-spam Etiquette Do / Don't */}
      <section className="contribute-etiquette-grid" aria-label="OSS Etiquette">
        <div className="contribute-card contribute-etiquette-card contribute-etiquette-card--do">
          <h2 className="contribute-etiquette-title">
            <FontAwesomeIcon
              icon={faCircleCheck}
              className="contribute-do-icon"
              aria-hidden="true"
            />
            <span>What Maintainers Appreciate</span>
          </h2>
          <ul className="contribute-etiquette-list">
            <li>
              Read <code>CONTRIBUTING.md</code> and set up the project locally
              before posting in chat.
            </li>
            <li>
              Verify an issue is open, unassigned, and has no linked PR before
              starting work.
            </li>
            <li>
              Include reproduction steps, tests, and a concise explanation of
              why your change works.
            </li>
            <li>
              Start with real bug fixes, missing test coverage, or broken docs
              examples — not cosmetic typo PRs.
            </li>
          </ul>
        </div>

        <div className="contribute-card contribute-etiquette-card contribute-etiquette-card--dont">
          <h2 className="contribute-etiquette-title">
            <FontAwesomeIcon
              icon={faCircleXmark}
              className="contribute-dont-icon"
              aria-hidden="true"
            />
            <span>What to Avoid (Anti-Spam Rules)</span>
          </h2>
          <ul className="contribute-etiquette-list">
            <li>
              Don&apos;t comment &ldquo;assign me please&rdquo; on 10 issues at
              once without investigating any of them.
            </li>
            <li>
              Don&apos;t submit unreviewed AI-generated code or giant formatting
              rewrites you can&apos;t explain.
            </li>
            <li>
              Don&apos;t DM mentors privately asking &ldquo;how do I get
              selected for GSoC?&rdquo; — ask in public channels.
            </li>
            <li>
              Don&apos;t ping maintainers every few hours; most are volunteers
              reviewing in their spare time.
            </li>
          </ul>
        </div>
      </section>

      {/* Copyable clean PR template */}
      <section className="contribute-card" aria-label="Pull Request template">
        <div className="contribute-card-header">
          <div>
            <h2 className="contribute-card-title">
              Clean First Pull Request Template
            </h2>
            <p className="contribute-card-subtitle">
              If a repository doesn&apos;t provide its own PR template, use this
              concise structure to make review effortless.
            </p>
          </div>
          <button
            type="button"
            className="contribute-copy-btn"
            onClick={handleCopyTemplate}
          >
            <FontAwesomeIcon
              icon={copiedTemplate ? faCheck : faCopy}
              aria-hidden="true"
            />
            <span>{copiedTemplate ? "Copied!" : "Copy template"}</span>
          </button>
        </div>
        <pre className="contribute-pr-code">
          <code>{PR_TEMPLATE}</code>
        </pre>
      </section>
    </div>
  )
}
