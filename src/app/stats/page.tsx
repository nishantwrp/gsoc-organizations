import React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { getProgramConfig } from "@/lib/data"
import { getSeoCollections } from "@/lib/seo-collections"
import { buildPageMetadata } from "@/lib/seo-metadata"
import { getOrgPath, getYearPath } from "@/lib/slug"
import { AppShell } from "@/components/app-shell"
import { ErrorBoundary } from "@/components/error-boundary"
import { StatsChartLazy } from "@/components/stats-chart-lazy"

import "@/components/seo-collection-page.css"
import "./stats.css"

export function generateMetadata(): Metadata {
  const { statsData } = getSeoCollections()
  return buildPageMetadata({
    title: `GSoC Statistics & Trends (${statsData.earliestYear}–${statsData.latestYear})`,
    description: `Data-driven Google Summer of Code analytics (${statsData.earliestYear}–${statsData.latestYear}): ${statsData.totalUniqueOrgs} unique organizations, ${statsData.totalAllTimeProjects.toLocaleString()} completed projects, top organizations, veteran orgs, and top technologies.`,
    pagePath: "/stats/",
    keywords: [
      "gsoc statistics",
      "google summer of code stats",
      "gsoc trends",
      `gsoc ${statsData.latestYear} statistics`,
      "top gsoc organizations",
    ],
  })
}

export default function StatsPage() {
  const config = getProgramConfig()
  const { statsData } = getSeoCollections()
  const siteUrl = config.site.siteUrl
  const canonicalUrl = `${siteUrl}/stats/`

  const faqs = [
    {
      question: `How many unique organizations have participated in GSoC (${statsData.earliestYear}–${statsData.latestYear})?`,
      answer: `${statsData.totalUniqueOrgs} unique open-source organizations have participated across ${statsData.totalCycles} Google Summer of Code cycles from ${statsData.earliestYear} to ${statsData.latestYear}, completing ${statsData.totalAllTimeProjects.toLocaleString()} archived projects.`,
    },
    {
      question: `Which organizations have participated in every GSoC cycle since ${statsData.earliestYear}?`,
      answer: `${statsData.veteranOrgs.length} veteran organizations have participated in all ${statsData.totalCycles} archived cycles, including ${statsData.veteranOrgs
        .slice(0, 6)
        .map(o => o.name)
        .join(", ")}.`,
    },
    {
      question:
        "What are the most common technologies among GSoC organizations?",
      answer: `The most frequently listed technologies across GSoC organizations are ${statsData.topTechnologies
        .slice(0, 8)
        .map(t => `${t.displayName} (${t.frequency} orgs)`)
        .join(", ")}.`,
    },
  ]

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Dataset",
        name: `Google Summer of Code Statistics (${statsData.earliestYear}–${statsData.latestYear})`,
        description: `Yearly counts of mentoring organizations, completed projects, top organizations, and technology distributions across GSoC ${statsData.earliestYear}–${statsData.latestYear}.`,
        url: canonicalUrl,
        temporalCoverage: `${statsData.earliestYear}/${statsData.latestYear}`,
        isAccessibleForFree: true,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${siteUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Program Statistics",
            item: canonicalUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map(faq => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  }

  const maxTechFreq = statsData.topTechnologies[0]?.frequency || 1
  const maxCatFreq = statsData.categoriesSorted[0]?.frequency || 1

  return (
    <ErrorBoundary>
      <AppShell>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />

        <div className="seo-collection-page">
          <nav className="seo-breadcrumb" aria-label="Breadcrumb">
            <Link href="/" className="seo-breadcrumb-link">
              Home
            </Link>
            <span className="seo-breadcrumb-sep" aria-hidden="true">
              /
            </span>
            <span className="seo-breadcrumb-current" aria-current="page">
              Program Statistics
            </span>
          </nav>

          <header className="seo-hero">
            <div className="seo-hero-main">
              <h1 className="seo-hero-title">
                GSoC Program Statistics ({statsData.earliestYear}–
                {statsData.latestYear})
              </h1>
              <p className="seo-hero-intro">
                Historical analytics across {statsData.totalCycles} Google
                Summer of Code cycles — tracking {statsData.totalUniqueOrgs}{" "}
                unique mentoring organizations,{" "}
                {statsData.totalAllTimeProjects.toLocaleString()} completed
                projects, technology trends, and recurring veteran communities.
              </p>
            </div>
          </header>

          <section className="seo-kpi-grid" aria-label="Headline statistics">
            <div className="seo-kpi-card">
              <span className="seo-kpi-label">Unique Organizations</span>
              <span className="seo-kpi-value">
                {statsData.totalUniqueOrgs.toLocaleString()}
              </span>
            </div>
            <div className="seo-kpi-card">
              <span className="seo-kpi-label">Completed Projects</span>
              <span className="seo-kpi-value">
                {statsData.totalAllTimeProjects.toLocaleString()}
              </span>
            </div>
            <div className="seo-kpi-card">
              <span className="seo-kpi-label">
                GSoC {statsData.latestYear} Orgs
              </span>
              <Link
                href={getYearPath(statsData.latestYear)}
                className="seo-kpi-value seo-kpi-value--link"
              >
                {statsData.latestStats.orgCount}
              </Link>
            </div>
            <div className="seo-kpi-card">
              <span className="seo-kpi-label">
                Every-Year Veterans ({statsData.totalCycles} yrs)
              </span>
              <span className="seo-kpi-value">
                {statsData.veteranOrgs.length}
              </span>
            </div>
          </section>

          <section className="stats-card">
            <div className="stats-card-header">
              <h2 className="stats-card-title">
                Organizations &amp; Completed Projects by Year
              </h2>
              <p className="stats-card-subtitle">
                Annual participation volume across GSoC {statsData.earliestYear}
                –{statsData.latestYear}
              </p>
            </div>
            <div className="stats-chart-wrap">
              <StatsChartLazy yearlyStats={statsData.yearlyStats} />
            </div>
            <div className="stats-table-wrap">
              <table className="stats-table">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Organizations</th>
                    <th>Completed Projects</th>
                    <th>Avg / Org</th>
                    <th>Median / Org</th>
                  </tr>
                </thead>
                <tbody>
                  {[...statsData.yearlyStats].reverse().map(row => (
                    <tr key={row.year}>
                      <td>
                        <Link
                          href={getYearPath(row.year)}
                          className="stats-table-link"
                        >
                          GSoC {row.year}
                        </Link>
                      </td>
                      <td>{row.orgCount}</td>
                      <td>{row.totalProjects.toLocaleString()}</td>
                      <td>{row.avgProjects}</td>
                      <td>{row.medianProjects}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="stats-two-col">
            <section className="stats-card">
              <div className="stats-card-header">
                <h2 className="stats-card-title">Top 15 Technologies</h2>
                <Link href="/technologies/" className="stats-card-more">
                  View all →
                </Link>
              </div>
              <div className="stats-bars">
                {statsData.topTechnologies.map(tech => (
                  <Link
                    key={tech.name}
                    href={tech.to}
                    className="stats-bar-row"
                  >
                    <div className="stats-bar-meta">
                      <span className="stats-bar-label">
                        {tech.displayName}
                      </span>
                      <span className="stats-bar-count">
                        {tech.frequency} orgs
                      </span>
                    </div>
                    <div className="stats-bar-track">
                      <div
                        className="stats-bar-fill stats-bar-fill--primary"
                        style={{
                          width: `${Math.round((tech.frequency / maxTechFreq) * 100)}%`,
                        }}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            <section className="stats-card">
              <div className="stats-card-header">
                <h2 className="stats-card-title">Organizations by Category</h2>
                <Link href="/categories/" className="stats-card-more">
                  View all →
                </Link>
              </div>
              <div className="stats-bars">
                {statsData.categoriesSorted.map(cat => (
                  <Link key={cat.name} href={cat.to} className="stats-bar-row">
                    <div className="stats-bar-meta">
                      <span className="stats-bar-label">{cat.name}</span>
                      <span className="stats-bar-count">
                        {cat.frequency} orgs
                      </span>
                    </div>
                    <div className="stats-bar-track">
                      <div
                        className="stats-bar-fill stats-bar-fill--secondary"
                        style={{
                          width: `${Math.round((cat.frequency / maxCatFreq) * 100)}%`,
                        }}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          <section className="stats-card">
            <div className="stats-card-header">
              <h2 className="stats-card-title">
                Top 20 Organizations by Completed Projects
              </h2>
              <p className="stats-card-subtitle">
                Cumulative accepted GSoC projects ({statsData.earliestYear}–
                {statsData.latestYear})
              </p>
            </div>
            <div className="stats-table-wrap">
              <table className="stats-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Organization</th>
                    <th>Category</th>
                    <th>Years</th>
                    <th>{statsData.latestYear}</th>
                    <th>All-Time Projects</th>
                  </tr>
                </thead>
                <tbody>
                  {statsData.topOrgsAllTime.map((org, idx) => (
                    <tr key={org.slug}>
                      <td>{idx + 1}</td>
                      <td>
                        <Link
                          href={getOrgPath(org.name)}
                          className="stats-table-link"
                        >
                          {org.name}
                        </Link>
                      </td>
                      <td>{org.category}</td>
                      <td>{org.yearsCount}</td>
                      <td>{org.latestYearProjects || "—"}</td>
                      <td className="stats-table-strong">
                        {org.totalProjects.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {statsData.veteranOrgs.length > 0 && (
            <section className="stats-card">
              <div className="stats-card-header">
                <h2 className="stats-card-title">
                  Every-Year Veteran Organizations ({statsData.earliestYear}–
                  {statsData.latestYear})
                </h2>
                <p className="stats-card-subtitle">
                  {statsData.veteranOrgs.length} organizations that participated
                  in all {statsData.totalCycles} archived GSoC cycles
                </p>
              </div>
              <div className="seo-related-pills">
                {statsData.veteranOrgs.map(org => (
                  <Link
                    key={org.slug}
                    href={getOrgPath(org.name)}
                    className="seo-related-pill"
                  >
                    {org.name} ({org.totalProjects})
                  </Link>
                ))}
              </div>
            </section>
          )}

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
      </AppShell>
    </ErrorBoundary>
  )
}
