import React from "react"
import Link from "next/link"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faGlobe,
  faEnvelope,
  faComments,
  faAt,
  faBookOpen,
  faArrowUpRightFromSquare,
  faLightbulb,
  faCodePullRequest,
  faSeedling,
} from "@fortawesome/free-solid-svg-icons"
import { faGithub, faXTwitter } from "@fortawesome/free-brands-svg-icons"
import type { Organization, ProgramConfig } from "@/types/organization"
import { isParticipatingUnannounced } from "@/lib/program-config"
import { getCategoryPath, getTechnologyPath, getTopicPath } from "@/lib/slug"
import { buildFilterUrl } from "@/lib/url-state"
import {
  getGitHubOrgUrl,
  getOrgExtra,
  getUnclaimedGfiUrl,
} from "@/data/org-extras"
import OrgLogo from "./org-logo"

import "./org-info.css"

interface OrgInfoProps {
  data: Organization
  config: ProgramConfig
  qualifiedTechnologies?: Set<string>
  qualifiedTopics?: Set<string>
}

export function OrgInfo({
  data,
  config,
  qualifiedTechnologies,
  qualifiedTopics,
}: OrgInfoProps) {
  const currentYearKey = String(config.currentYear)
  const yearKeys = Object.keys(data.years).sort().reverse()
  const showParticipatingBanner = isParticipatingUnannounced(data.years, config)
  const extra = getOrgExtra(data.name)
  const githubUrl = extra ? getGitHubOrgUrl(extra.github) : null
  const gfiUrl = extra ? getUnclaimedGfiUrl(extra.github, extra.gfiLabel) : null

  const socialLinks = [
    data.twitter_url && {
      key: "twitter",
      href: data.twitter_url,
      label: "X / Twitter",
      icon: faXTwitter,
    },
    data.mailing_list && {
      key: "mailing_list",
      href: data.mailing_list,
      label: "Mailing List",
      icon: faEnvelope,
    },
    data.irc_channel && {
      key: "irc",
      href: data.irc_channel,
      label: "Chat / IRC",
      icon: faComments,
    },
    data.contact_email && {
      key: "email",
      href: data.contact_email,
      label: "Email",
      icon: faAt,
    },
    data.blog_url && {
      key: "blog",
      href: data.blog_url,
      label: "Blog",
      icon: faBookOpen,
    },
  ].filter(Boolean) as Array<{
    key: string
    href: string
    label: string
    icon: typeof faGlobe
  }>

  return (
    <div className="org-info-card">
      <OrgLogo
        src={data.image_url}
        name={data.name}
        backgroundColor={data.image_background_color}
        priority={true}
        className="org-info-logo-container"
      />

      <div className="org-info-body">
        {!showParticipatingBanner && !!data.guide_url && (
          <div className="org-info-callout">
            <FontAwesomeIcon
              icon={faLightbulb}
              className="org-info-callout-icon"
              aria-hidden="true"
            />
            <span>
              View the official{" "}
              <a
                href={data.guide_url}
                rel="noreferrer"
                target="_blank"
                className="org-info-callout-link"
              >
                contribution guidelines
              </a>{" "}
              for {data.name}.
            </span>
          </div>
        )}

        {showParticipatingBanner && (
          <div className="org-info-callout">
            <FontAwesomeIcon
              icon={faLightbulb}
              className="org-info-callout-icon"
              aria-hidden="true"
            />
            <span>
              {data.name} is participating in{" "}
              <a
                href={data.years[currentYearKey].projects_url}
                rel="noreferrer"
                target="_blank"
                className="org-info-callout-link"
              >
                GSoC {config.currentYear}
              </a>
              .
              {!!data.ideas_url && (
                <>
                  {" "}
                  View the{" "}
                  <a
                    href={data.ideas_url}
                    rel="noreferrer"
                    target="_blank"
                    className="org-info-callout-link"
                  >
                    ideas list
                  </a>
                </>
              )}
              {!!data.guide_url && (
                <>
                  {" "}
                  and{" "}
                  <a
                    href={data.guide_url}
                    rel="noreferrer"
                    target="_blank"
                    className="org-info-callout-link"
                  >
                    contribution guide
                  </a>
                </>
              )}
              .
            </span>
          </div>
        )}

        <p className="org-info-description">{data.description}</p>

        {extra?.beginnerNote && (
          <div className="org-info-newcomer-box">
            <FontAwesomeIcon
              icon={faSeedling}
              className="org-info-newcomer-icon"
              aria-hidden="true"
            />
            <div className="org-info-newcomer-copy">
              <strong className="org-info-newcomer-heading">
                First-time contributor tip:
              </strong>{" "}
              <span>{extra.beginnerNote}</span>{" "}
              <Link href="/contribute/" className="org-info-newcomer-link">
                Read the First-Contribution Playbook →
              </Link>
            </div>
          </div>
        )}

        <div className="org-info-actions">
          <div className="org-info-primary-row">
            <a
              href={data.url}
              rel="noreferrer"
              target="_blank"
              className="org-info-primary-btn"
            >
              <FontAwesomeIcon icon={faGlobe} aria-hidden="true" />
              <span>Visit Website</span>
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                className="org-info-btn-ext"
                aria-hidden="true"
              />
            </a>

            {gfiUrl && (
              <a
                href={gfiUrl}
                rel="noreferrer"
                target="_blank"
                className="org-info-gfi-btn"
                title={`Search open, unassigned '${extra?.gfiLabel || "good first issue"}' issues with no linked PR`}
              >
                <FontAwesomeIcon icon={faCodePullRequest} aria-hidden="true" />
                <span>Free Good First Issues</span>
                <FontAwesomeIcon
                  icon={faArrowUpRightFromSquare}
                  className="org-info-btn-ext"
                  aria-hidden="true"
                />
              </a>
            )}

            {githubUrl && (
              <a
                href={githubUrl}
                rel="noreferrer"
                target="_blank"
                className="org-info-github-btn"
              >
                <FontAwesomeIcon icon={faGithub} aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
          </div>

          {socialLinks.length > 0 && (
            <div className="org-info-social-row">
              {socialLinks.map(item => (
                <a
                  key={item.key}
                  href={item.href}
                  rel="noreferrer"
                  target="_blank"
                  className="org-info-social-btn"
                  title={item.label}
                >
                  <FontAwesomeIcon icon={item.icon} aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="org-info-meta-sections">
          {extra && extra.programs.length > 0 && (
            <div className="org-info-meta-group">
              <h2 className="org-info-meta-label">Also Participates In</h2>
              <div className="org-info-pill-list">
                {extra.programs.map(programName => (
                  <Link
                    key={programName}
                    href="/programs/"
                    className="org-info-pill org-info-pill--program"
                    title={`Explore ${programName} in Open Source Programs`}
                  >
                    {programName}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="org-info-meta-group">
            <h2 className="org-info-meta-label">Category</h2>
            <div className="org-info-pill-list">
              <Link
                href={getCategoryPath(data.category)}
                className="org-info-pill org-info-pill--category"
                title={`Browse organizations in ${data.category}`}
              >
                {data.category}
              </Link>
            </div>
          </div>

          <div className="org-info-meta-group">
            <h2 className="org-info-meta-label">
              GSoC Years{" "}
              <span className="org-info-meta-hint">
                (click to view archive)
              </span>
            </h2>
            <div className="org-info-pill-list">
              {yearKeys.map(year => (
                <a
                  key={year}
                  href={data.years[year].projects_url}
                  rel="noreferrer"
                  target="_blank"
                  className="org-info-pill org-info-pill--year"
                  title={`Open ${data.name} on GSoC ${year} archive`}
                >
                  <span>{year}</span>
                  <FontAwesomeIcon
                    icon={faArrowUpRightFromSquare}
                    className="org-info-pill-ext"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>

          {data.technologies.length > 0 && (
            <div className="org-info-meta-group">
              <h2 className="org-info-meta-label">Technologies</h2>
              <div className="org-info-pill-list">
                {data.technologies.map(tech => {
                  const href = qualifiedTechnologies?.has(tech)
                    ? getTechnologyPath(tech)
                    : buildFilterUrl("technologies", tech)
                  return (
                    <Link
                      key={tech}
                      href={href}
                      className="org-info-pill org-info-pill--tech"
                      title={`Find organizations using ${tech}`}
                    >
                      {tech}
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {data.topics.length > 0 && (
            <div className="org-info-meta-group">
              <h2 className="org-info-meta-label">Topics</h2>
              <div className="org-info-pill-list">
                {data.topics.map(topic => {
                  const href = qualifiedTopics?.has(topic)
                    ? getTopicPath(topic)
                    : buildFilterUrl("topics", topic)
                  return (
                    <Link
                      key={topic}
                      href={href}
                      className="org-info-pill org-info-pill--topic"
                      title={`Find organizations with topic ${topic}`}
                    >
                      {topic}
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrgInfo
