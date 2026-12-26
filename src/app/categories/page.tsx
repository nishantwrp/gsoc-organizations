import React from "react"
import type { Metadata } from "next"
import { getSeoCollections } from "@/lib/seo-collections"
import { buildPageMetadata } from "@/lib/seo-metadata"
import { SeoHubPage } from "@/components/seo-hub-page"

export function generateMetadata(): Metadata {
  const { earliestYear, latestYear, categoryHubItems } = getSeoCollections()
  return buildPageMetadata({
    title: `GSoC Organizations by Category (${earliestYear}–${latestYear})`,
    description: `Explore all ${categoryHubItems.length} Google Summer of Code organization categories (${earliestYear}–${latestYear}), from AI and Operating Systems to Science and Web.`,
    pagePath: "/categories/",
    keywords: [
      "gsoc organizations by category",
      "google summer of code categories",
    ],
  })
}

export default function CategoriesHubPage() {
  const { earliestYear, latestYear, categoryHubItems } = getSeoCollections()
  return (
    <SeoHubPage
      pagePath="/categories/"
      heading="GSoC Organizations by Category"
      metaDescription={`Explore all ${categoryHubItems.length} Google Summer of Code organization categories (${earliestYear}–${latestYear}).`}
      introText={`Browse ${categoryHubItems.length} official Google Summer of Code categories covering ${earliestYear}–${latestYear}, ranked by number of mentoring organizations.`}
      items={categoryHubItems}
    />
  )
}
