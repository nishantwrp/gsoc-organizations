import React from "react"
import type { Metadata } from "next"
import {
  getFilterCatalog,
  getFirstTimeYear,
  getOrganizationSummaries,
  getProgramConfig,
} from "@/lib/data"
import { getSeoCollections } from "@/lib/seo-collections"
import { ErrorBoundary } from "@/components/error-boundary"
import { OrgExplorer } from "@/components/org-explorer"

export function generateMetadata(): Metadata {
  const config = getProgramConfig()
  const { earliestYear, latestYear, statsData } = getSeoCollections()
  const title = `GSoC Organizations (${earliestYear}–${latestYear}) — Explore & Filter by Tech Stack & Year`
  const description = `Explore and filter ${statsData.totalUniqueOrgs.toLocaleString()}+ Google Summer of Code organizations (${earliestYear}–${latestYear}) by technology, topic, category, and participation history across ${statsData.totalAllTimeProjects.toLocaleString()}+ completed projects.`

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: `${config.site.siteUrl}/`,
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `${config.site.siteUrl}/`,
      siteName: config.site.title,
      images: [
        {
          url: `${config.site.siteUrl}/images/screenshot.png`,
          alt: config.site.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${config.site.siteUrl}/images/screenshot.png`],
    },
  }
}

export default function HomePage() {
  const organizations = getOrganizationSummaries()
  const filterCatalog = getFilterCatalog()
  const firstTimeYear = getFirstTimeYear()
  const config = getProgramConfig()
  const { earliestYear, latestYear, statsData } = getSeoCollections()
  const siteUrl = config.site.siteUrl

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: config.site.title,
        url: `${siteUrl}/`,
        description: config.site.description,
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/?search={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Dataset",
        name: `Google Summer of Code Organizations Archive (${earliestYear}–${latestYear})`,
        description: `Structured directory of ${statsData.totalUniqueOrgs} Google Summer of Code mentoring organizations and ${statsData.totalAllTimeProjects.toLocaleString()} completed projects from ${earliestYear} to ${latestYear}.`,
        url: `${siteUrl}/`,
        license: "https://opensource.org/licenses/MIT",
        isAccessibleForFree: true,
        temporalCoverage: `${earliestYear}/${latestYear}`,
        distribution: [
          {
            "@type": "DataDownload",
            encodingFormat: "application/json",
            contentUrl: "https://api.gsocorganizations.dev/organizations.json",
          },
        ],
      },
    ],
  }

  return (
    <ErrorBoundary>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <OrgExplorer
        organizations={organizations}
        filterCatalog={filterCatalog}
        firstTimeYear={firstTimeYear}
        config={config}
      />
    </ErrorBoundary>
  )
}
