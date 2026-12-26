import React from "react"
import type { Metadata } from "next"
import { getSeoCollections } from "@/lib/seo-collections"
import { buildPageMetadata } from "@/lib/seo-metadata"
import { SeoHubPage } from "@/components/seo-hub-page"

export function generateMetadata(): Metadata {
  const { earliestYear, latestYear, topicHubItems } = getSeoCollections()
  return buildPageMetadata({
    title: `GSoC Organizations by Topic (${topicHubItems.length} Domains · ${earliestYear}–${latestYear})`,
    description: `Discover Google Summer of Code mentoring organizations across ${topicHubItems.length} topics including machine learning, web development, cloud, security, graphics, and robotics.`,
    pagePath: "/topics/",
    keywords: [
      "gsoc organizations by topic",
      "google summer of code topics",
      "gsoc domains",
    ],
  })
}

export default function TopicsHubPage() {
  const { earliestYear, latestYear, topicHubItems } = getSeoCollections()
  return (
    <SeoHubPage
      pagePath="/topics/"
      heading="GSoC Organizations by Topic"
      metaDescription={`Discover Google Summer of Code mentoring organizations across ${topicHubItems.length} topics (${earliestYear}–${latestYear}).`}
      introText={`Explore ${topicHubItems.length} technical domains and problem areas represented in Google Summer of Code (${earliestYear}–${latestYear}).`}
      items={topicHubItems}
    />
  )
}
