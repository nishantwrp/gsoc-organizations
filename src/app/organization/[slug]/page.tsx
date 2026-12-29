import React from "react"
import type { Metadata } from "next"
import Link from "next/link"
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
import { getSeoCollections } from "@/lib/seo-collections"
import { getCategoryPath } from "@/lib/slug"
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

  const participationYears = Object.keys(organization.years).sort()
  const totalProjects = Object.values(organization.years).reduce(
    (sum, yearData) => sum + (yearData?.num_projects || 0),
    0
  )
  const yearRange =
    participationYears.length > 1
      ? `${participationYears[0]}–${participationYears[participationYears.length - 1]}`
      : (participationYears[0] ?? "")
  const topTechs = organization.technologies.slice(0, 5).join(", ")
  const summaryPrefix = `${organization.name} is a ${organization.category} Google Summer of Code organization (${participationYears.length} ${participationYears.length === 1 ? "year" : "years"}${yearRange ? `, ${yearRange}` : ""}${totalProjects > 0 ? `, ${totalProjects} projects` : ""}).`
  const techSuffix = topTechs ? ` Tech stack: ${topTechs}.` : ""
  const descTrimmed = organization.description
    ? ` ${organization.description}`
    : ""
  const metaDescription = `${summaryPrefix}${techSuffix}${descTrimmed}`.slice(
    0,
    300
  )

  const metaTitle = `${organization.name} | ${config.site.title}`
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
  const { qualifiedTechnologyNames, qualifiedTopicNames } = getSeoCollections()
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

  const siteUrl = config.site.siteUrl
  const categoryPath = getCategoryPath(organization.category)

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: organization.name,
        url: organization.url,
        logo: organization.image_url,
        description: organization.description,
        sameAs: [organization.twitter_url, organization.blog_url].filter(
          Boolean
        ),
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
            name: organization.category,
            item: `${siteUrl}${categoryPath}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: organization.name,
            item: `${siteUrl}/organization/${organization.slug}/`,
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

        <nav className="org-page-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="org-page-breadcrumb-link">
            Home
          </Link>
          <span className="org-page-breadcrumb-sep" aria-hidden="true">
            /
          </span>
          <Link href={categoryPath} className="org-page-breadcrumb-link">
            {organization.category}
          </Link>
          <span className="org-page-breadcrumb-sep" aria-hidden="true">
            /
          </span>
          <span className="org-page-breadcrumb-current" aria-current="page">
            {organization.name}
          </span>
        </nav>

        <div className="org-page-header">
          <div className="org-page-header-main">
            <h1 className="org-page-title">{organization.name}</h1>
            <div className="org-page-badges">
              <Link href={categoryPath} className="org-page-category-pill">
                {organization.category}
              </Link>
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
            <OrgInfo
              data={organization}
              config={config}
              qualifiedTechnologies={qualifiedTechnologyNames}
              qualifiedTopics={qualifiedTopicNames}
            />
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
