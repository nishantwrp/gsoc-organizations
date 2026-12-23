import React from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import "@/templates/organization.css"

import {
  getAllOrganizations,
  getAllYears,
  getOrganizationBySlug,
  getProgramConfig,
} from "@/lib/data"
import { createOrgChartData } from "@/lib/chart-data"
import { getUnannouncedProjectsYear } from "@/lib/program-config"
import { AppShell } from "@/components/app-shell"
import { ErrorBoundary } from "@/components/error-boundary"
import { OrgInfo } from "@/components/org-info"
import { ProjectsGraphLazy } from "@/components/projects-graph-lazy"
import { ProjectsSection } from "@/components/projects-section"
import { AdSlot } from "@/components/ad-slot"

export const dynamicParams = false

interface OrganizationPageParams {
  slug: string
}

export function generateStaticParams(): OrganizationPageParams[] {
  return getAllOrganizations().map(org => ({ slug: org.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<OrganizationPageParams>
}): Promise<Metadata> {
  const { slug } = await params
  const organization = getOrganizationBySlug(slug)
  const config = getProgramConfig()

  if (!organization) {
    return {
      title: "Organization Not Found",
    }
  }

  const metaTitle = `${organization.name} | ${config.site.title}`
  const metaDescription = `View and analyse the years of participation, technologies, number of projects, etc of ${organization.name} in Google Summer of Code.`
  const canonicalUrl = `${config.site.siteUrl}/organization/${organization.slug}/`

  return {
    title: organization.name,
    description: metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      title: metaTitle,
      description: metaDescription,
      url: canonicalUrl,
      siteName: config.site.title,
      images: organization.image_url
        ? [
            {
              url: organization.image_url,
              alt: organization.name,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: organization.image_url ? [organization.image_url] : undefined,
    },
  }
}

export default async function OrganizationPage({
  params,
}: {
  params: Promise<OrganizationPageParams>
}) {
  const { slug } = await params
  const organization = getOrganizationBySlug(slug)

  if (!organization) {
    notFound()
  }

  const config = getProgramConfig()
  const allYears = getAllYears()
  const unannouncedYear = getUnannouncedProjectsYear(config)
  const orgChartData = createOrgChartData(
    allYears,
    organization.years,
    unannouncedYear
  )

  const participationYears = Object.keys(organization.years).sort()
  const totalProjects = Object.values(organization.years).reduce(
    (sum, yearData) => sum + (yearData?.num_projects || 0),
    0
  )

  const hasVisibleProjectsSection =
    Object.keys(organization.years).filter(
      year => unannouncedYear === null || year !== String(unannouncedYear)
    ).length > 0

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: organization.name,
    url: organization.url,
    logo: organization.image_url,
    description: organization.description,
    sameAs: [organization.twitter_url, organization.blog_url].filter(Boolean),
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

        <div className="org-page-header">
          <div className="org-page-header-main">
            <h1 className="org-page-title">{organization.name}</h1>
            <div className="org-page-badges">
              <span className="org-page-category-pill">
                {organization.category}
              </span>
              <span className="org-page-stat-pill">
                {participationYears.length}{" "}
                {participationYears.length === 1 ? "year" : "years"} in GSoC
              </span>
              {totalProjects > 0 && (
                <span className="org-page-stat-pill">
                  {totalProjects} completed{" "}
                  {totalProjects === 1 ? "project" : "projects"}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="org-page-overview-grid">
          <div className="org-page-overview-col">
            <OrgInfo data={organization} config={config} />
          </div>
          <div className="org-page-overview-col org-page-right-stack">
            {orgChartData.years.length > 0 && (
              <ProjectsGraphLazy
                data={orgChartData}
                yearsParticipated={participationYears.length}
              />
            )}
            <AdSlot
              adClient={config.analytics.adClientId}
              adSlot={config.analytics.orgAdSlot}
              className="organization-graph-ad-container"
            />
          </div>
        </div>

        {hasVisibleProjectsSection && (
          <section className="org-page-projects-block">
            <div className="org-page-section-header">
              <h2 className="org-page-section-title">Past Projects</h2>
              <p className="org-page-section-subtitle">
                Browse accepted GSoC projects by year
              </p>
            </div>
            <ProjectsSection
              data={organization.years}
              unannouncedYear={unannouncedYear}
            />
          </section>
        )}
      </AppShell>
    </ErrorBoundary>
  )
}
