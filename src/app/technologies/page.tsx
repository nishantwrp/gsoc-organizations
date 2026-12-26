import React from "react"
import type { Metadata } from "next"
import { getSeoCollections } from "@/lib/seo-collections"
import { buildPageMetadata } from "@/lib/seo-metadata"
import { SeoHubPage } from "@/components/seo-hub-page"

export function generateMetadata(): Metadata {
  const { earliestYear, latestYear, techHubItems } = getSeoCollections()
  return buildPageMetadata({
    title: `GSoC Organizations by Technology (${techHubItems.length} Tech Stacks · ${earliestYear}–${latestYear})`,
    description: `Find Google Summer of Code mentoring organizations by programming language, framework, and tool — Python, C++, JavaScript, Rust, Go, React, Kubernetes, and ${techHubItems.length} total stacks.`,
    pagePath: "/technologies/",
    keywords: [
      "gsoc organizations by technology",
      "gsoc tech stacks",
      "gsoc python c++ javascript rust",
    ],
  })
}

export default function TechnologiesHubPage() {
  const { earliestYear, latestYear, techHubItems } = getSeoCollections()
  return (
    <SeoHubPage
      pagePath="/technologies/"
      heading="GSoC Organizations by Technology"
      metaDescription={`Find Google Summer of Code mentoring organizations across ${techHubItems.length} technologies (${earliestYear}–${latestYear}).`}
      introText={`Browse ${techHubItems.length} popular languages, frameworks, and tools used across Google Summer of Code organizations (${earliestYear}–${latestYear}), sorted by organization count.`}
      items={techHubItems}
    />
  )
}
