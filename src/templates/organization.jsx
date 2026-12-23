import React from "react"
import slugify from "slugify"
import { graphql } from "gatsby"

import "./organization.css"

import Layout from "../layouts/layout"
import OrgInfo from "../components/org-info"
import ProjectsGraph from "../components/projects-graph"
import ProjectsSection from "../components/projects-section"
import SEO from "../components/seo"
import { createOrgChartData } from "../utils/chartData"
import { getUnannouncedProjectsYear } from "../utils/programConfig"

const OrganizationPage = ({ pageContext: { organization }, data }) => {
  const unannouncedYear = getUnannouncedProjectsYear()
  const metaTitle = `${organization.name} | ${data.site.siteMetadata.title}`
  const metaDescription = `View and analyse the years of participation, technologies, number of projects, etc of ${organization.name} in Google Summer of Code.`
  const meta = [
    {
      name: "description",
      content: metaDescription,
    },
    {
      name: "keywords",
      content:
        "gsoc, analysis, organizations, statistics, filter, years, google summer of code, technologies, topics, categories, projects",
    },
    {
      property: "og:type",
      content: "website",
    },
    {
      property: "og:title",
      content: metaTitle,
    },
    {
      property: "og:description",
      content: metaDescription,
    },
    {
      property: "og:image",
      content: organization.image_url,
    },
    {
      property: "og:site_name",
      content: data.site.siteMetadata.title,
    },
    {
      property: "og:url",
      content: `${data.site.siteMetadata.siteUrl}/organization/${slugify(
        organization.name,
        { lower: true }
      )}/`,
    },
    {
      name: "twitter:card",
      content: "summary_large_image",
    },
    {
      name: "twitter:title",
      content: metaTitle,
    },
    {
      name: "twitter:description",
      content: metaDescription,
    },
    {
      name: "twitter:image",
      content: organization.image_url,
    },
  ]

  const orgChartData = createOrgChartData(
    data.filter.years.map(item => item.name),
    organization.years,
    unannouncedYear
  )

  const participationYears = Object.keys(organization.years).sort()
  const totalProjects = Object.values(organization.years).reduce(
    (sum, y) => sum + (y?.num_projects || 0),
    0
  )

  React.useEffect(() => {
    const timer = setTimeout(() => {
      try {
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
      } catch (e) {
        // Ignore adsense errors in local/blocked environments
      }
    }, 2000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Layout>
      <SEO title={organization.name} meta={meta} />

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
          <OrgInfo data={organization} />
        </div>
        <div className="org-page-overview-col org-page-right-stack">
          {!!orgChartData.years.length && (
            <ProjectsGraph
              data={orgChartData}
              yearsParticipated={participationYears.length}
            />
          )}
          <div className="organization-graph-ad-container">
            <ins
              className="adsbygoogle"
              style={{ display: "block" }}
              data-ad-client="ca-pub-9769516184087442"
              data-ad-slot="9135360049"
              data-ad-format="auto"
              data-full-width-responsive="false"
            ></ins>
          </div>
        </div>
      </div>

      {!!Object.keys(organization.years).filter(
        y => unannouncedYear === null || y !== String(unannouncedYear)
      ).length && (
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
    </Layout>
  )
}

export const query = graphql`
  query {
    site {
      siteMetadata {
        title
        siteUrl
      }
    }
    filter {
      years {
        name
      }
    }
  }
`

export default OrganizationPage
