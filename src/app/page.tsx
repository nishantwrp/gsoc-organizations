import React from "react"
import type { Metadata } from "next"
import {
  getFilterCatalog,
  getFirstTimeYear,
  getOrganizationSummaries,
  getProgramConfig,
} from "@/lib/data"
import { ErrorBoundary } from "@/components/error-boundary"
import { OrgExplorer } from "@/components/org-explorer"

export function generateMetadata(): Metadata {
  const config = getProgramConfig()
  return {
    title: {
      absolute: `Home | ${config.site.title}`,
    },
    alternates: {
      canonical: `${config.site.siteUrl}/`,
    },
  }
}

export default function HomePage() {
  const organizations = getOrganizationSummaries()
  const filterCatalog = getFilterCatalog()
  const firstTimeYear = getFirstTimeYear()
  const config = getProgramConfig()

  return (
    <ErrorBoundary>
      <OrgExplorer
        organizations={organizations}
        filterCatalog={filterCatalog}
        firstTimeYear={firstTimeYear}
        config={config}
      />
    </ErrorBoundary>
  )
}
