import React from "react"
import Link from "next/link"
import type { HubItem } from "@/lib/seo-collections"
import { getProgramConfig } from "@/lib/data"
import { AppShell } from "./app-shell"
import { ErrorBoundary } from "./error-boundary"

import "./seo-collection-page.css"
import "./seo-hub-page.css"

interface SeoHubPageProps {
  pagePath: string
  heading: string
  metaDescription: string
  introText: string
  items: HubItem[]
}

export function SeoHubPage({
  pagePath,
  heading,
  metaDescription,
  introText,
  items,
}: SeoHubPageProps) {
  const config = getProgramConfig()
  const siteUrl = config.site.siteUrl
  const canonicalUrl = `${siteUrl}${pagePath}`

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: heading,
        description: metaDescription,
        url: canonicalUrl,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: items.slice(0, 60).map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.label,
            url: `${siteUrl}${item.to}`,
          })),
        },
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
            name: heading,
            item: canonicalUrl,
          },
        ],
      },
    ],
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
            <span className="seo-breadcrumb-sep" aria-hidden="true">
              /
            </span>
            <span className="seo-breadcrumb-current" aria-current="page">
              {heading}
            </span>
          </nav>

          <header className="seo-hero">
            <div className="seo-hero-main">
              <h1 className="seo-hero-title">{heading}</h1>
              <p className="seo-hero-intro">{introText}</p>
            </div>
          </header>

          <div className="seo-hub-grid">
            {items.map(item => (
              <Link key={item.to} href={item.to} className="seo-hub-card">
                <span className="seo-hub-card-title">{item.label}</span>
                <div className="seo-hub-card-meta">
                  <span className="seo-hub-card-pill">
                    {item.orgCount} {item.orgCount === 1 ? "org" : "orgs"}
                  </span>
                  {typeof item.activeLatestCount === "number" &&
                    item.latestYear && (
                      <span className="seo-hub-card-pill seo-hub-card-pill--accent">
                        {item.activeLatestCount} in {item.latestYear}
                      </span>
                    )}
                  {item.projectCount > 0 && (
                    <span className="seo-hub-card-sub">
                      {item.projectCount.toLocaleString()} projects
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </AppShell>
    </ErrorBoundary>
  )
}
