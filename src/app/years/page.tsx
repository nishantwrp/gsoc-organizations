import React from "react"
import type { Metadata } from "next"
import { getSeoCollections } from "@/lib/seo-collections"
import { buildPageMetadata } from "@/lib/seo-metadata"
import { SeoHubPage } from "@/components/seo-hub-page"

export function generateMetadata(): Metadata {
  const { earliestYear, latestYear, yearHubItems } = getSeoCollections()
  return buildPageMetadata({
    title: `GSoC Organizations by Year (${earliestYear}–${latestYear})`,
    description: `Browse Google Summer of Code mentoring organizations across all ${yearHubItems.length} cycles from ${earliestYear} to ${latestYear}, with annual project counts and participation history.`,
    pagePath: "/years/",
    keywords: [
      "gsoc organizations by year",
      "google summer of code archive",
      `gsoc ${latestYear} organizations`,
    ],
  })
}

export default function YearsHubPage() {
  const { earliestYear, latestYear, yearHubItems } = getSeoCollections()
  return (
    <SeoHubPage
      pagePath="/years/"
      heading={`GSoC Organizations by Year (${earliestYear}–${latestYear})`}
      metaDescription={`Browse Google Summer of Code mentoring organizations across all ${yearHubItems.length} cycles from ${earliestYear} to ${latestYear}.`}
      introText={`Explore every archived Google Summer of Code cycle from ${earliestYear} through ${latestYear}. Select a year to inspect participating organizations, completed projects, and newcomers.`}
      items={yearHubItems}
    />
  )
}
