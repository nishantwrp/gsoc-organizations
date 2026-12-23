import React from "react"
import Link from "next/link"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faSliders, faArrowRight } from "@fortawesome/free-solid-svg-icons"
import type { SeoCollectionData } from "@/lib/seo-collections"
import { getFirstTimeYear, getProgramConfig } from "@/lib/data"
import { AppShell } from "./app-shell"
import { ErrorBoundary } from "./error-boundary"
import OrgCard from "./org-card"

import "./seo-collection-page.css"
import "@/pages/index.css"

interface SeoCollectionPageProps {
  collection: SeoCollectionData
}

export function SeoCollectionPage({ collection }: SeoCollectionPageProps) {
  const config = getProgramConfig()
  const firstTimeYear = getFirstTimeYear()
  const siteUrl = config.site.siteUrl
  const canonicalUrl = `${siteUrl}${collection.pagePath}`

  const breadcrumbItems = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: `${siteUrl}/`,
    },
    ...(collection.hubLabel && collection.hubPath
      ? [
          {
            "@type": "ListItem",
            position: 2,
            name: collection.hubLabel,
            item: `${siteUrl}${collection.hubPath}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: collection.heading,
            item: canonicalUrl,
          },
        ]
      : [
          {
            "@type": "ListItem",
            position: 2,
            name: collection.heading,
            item: canonicalUrl,
          },
        ]),
  ]

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "CollectionPage",
      name: collection.heading,
      description: collection.metaDescription,
      url: canonicalUrl,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: collection.organizations.length,
        itemListElement: collection.organizations
          .slice(0, 50)
          .map((org, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: org.name,
            url: `${siteUrl}/organization/${org.slug}/`,
          })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems,
    },
  ]

  if (collection.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: collection.faqs.map(faq => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    })
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": graph,
  }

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
            {collection.hubLabel && collection.hubPath && (
              <>
                <span className="seo-breadcrumb-sep" aria-hidden="true">
                  /
                </span>
                <Link href={collection.hubPath} className="seo-breadcrumb-link">
                  {collection.hubLabel}
                </Link>
              </>
            )}
            <span className="seo-breadcrumb-sep" aria-hidden="true">
              /
            </span>
            <span className="seo-breadcrumb-current" aria-current="page">
              {collection.heading}
            </span>
          </nav>

          <header className="seo-hero">
            <div className="seo-hero-main">
              <h1 className="seo-hero-title">{collection.heading}</h1>
              <p className="seo-hero-intro">{collection.introText}</p>
            </div>
            <div className="seo-hero-actions">
              <Link href={collection.explorerUrl} className="seo-primary-cta">
                <FontAwesomeIcon icon={faSliders} aria-hidden="true" />
                <span>Open in interactive explorer</span>
                <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
              </Link>
            </div>
          </header>

          {collection.stats.length > 0 && (
            <section className="seo-kpi-grid" aria-label="Summary statistics">
              {collection.stats.map(stat => (
                <div key={stat.label} className="seo-kpi-card">
                  <span className="seo-kpi-label">{stat.label}</span>
                  {stat.to ? (
                    <Link
                      href={stat.to}
                      className="seo-kpi-value seo-kpi-value--link"
                    >
                      {stat.value}
                    </Link>
                  ) : (
                    <span className="seo-kpi-value">{stat.value}</span>
                  )}
                </div>
              ))}
            </section>
          )}

          <section aria-label="Organizations list">
            <div className="index-org-cards-grid">
              {collection.organizations.map((org, idx) => (
                <OrgCard
                  key={org.slug}
                  data={org}
                  priority={idx < 4}
                  firstTimeYear={firstTimeYear}
                />
              ))}
            </div>
          </section>

          {collection.relatedLinks.length > 0 && (
            <section className="seo-section">
              <h2 className="seo-section-title">Related Collections</h2>
              <div className="seo-related-pills">
                {collection.relatedLinks.map(link => (
                  <Link
                    key={link.to}
                    href={link.to}
                    className="seo-related-pill"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {collection.faqs.length > 0 && (
            <section className="seo-section">
              <h2 className="seo-section-title">Frequently Asked Questions</h2>
              <div className="seo-faq-list">
                {collection.faqs.map(faq => (
                  <details key={faq.question} className="seo-faq-item" open>
                    <summary className="seo-faq-question">
                      {faq.question}
                    </summary>
                    <p className="seo-faq-answer">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
      </AppShell>
    </ErrorBoundary>
  )
}
