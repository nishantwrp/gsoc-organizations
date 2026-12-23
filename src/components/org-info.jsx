import React from "react"
import PropTypes from "prop-types"
import { Link } from "gatsby"
import { OutboundLink } from "gatsby-plugin-google-gtag"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faGlobe,
  faEnvelope,
  faComments,
  faAt,
  faBookOpen,
  faArrowUpRightFromSquare,
  faLightbulb,
} from "@fortawesome/free-solid-svg-icons"
import { faXTwitter } from "@fortawesome/free-brands-svg-icons"

import "./org-info.css"
import OrgLogo from "./org-logo"
import {
  getProgramConfig,
  isParticipatingUnannounced,
} from "../utils/programConfig"

const buildFilterUrl = (filterKey, value) => {
  const payload = { [filterKey]: [value] }
  return `/?filters=${encodeURIComponent(JSON.stringify(payload))}`
}

const OrgInfo = ({ data }) => {
  const config = getProgramConfig()
  const currentYearKey = String(config.currentYear)
  const yearKeys = Object.keys(data.years).sort().reverse()
  const showParticipatingBanner = isParticipatingUnannounced(data.years, config)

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
  ].filter(Boolean)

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
              <OutboundLink
                href={data.guide_url}
                rel="noreferrer"
                target="_blank"
                className="org-info-callout-link"
              >
                contribution guidelines
              </OutboundLink>{" "}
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
              <OutboundLink
                href={data.years[currentYearKey].projects_url}
                rel="noreferrer"
                target="_blank"
                className="org-info-callout-link"
              >
                GSoC {config.currentYear}
              </OutboundLink>
              .
              {!!data.ideas_url && (
                <>
                  {" "}
                  View the{" "}
                  <OutboundLink
                    href={data.ideas_url}
                    rel="noreferrer"
                    target="_blank"
                    className="org-info-callout-link"
                  >
                    ideas list
                  </OutboundLink>
                </>
              )}
              {!!data.guide_url && (
                <>
                  {" "}
                  and{" "}
                  <OutboundLink
                    href={data.guide_url}
                    rel="noreferrer"
                    target="_blank"
                    className="org-info-callout-link"
                  >
                    contribution guide
                  </OutboundLink>
                </>
              )}
              .
            </span>
          </div>
        )}

        <p className="org-info-description">{data.description}</p>

        <div className="org-info-actions">
          <OutboundLink
            href={data.url}
            rel="noreferrer"
            target="_blank"
            className="org-info-primary-btn"
          >
            <FontAwesomeIcon icon={faGlobe} />
            <span>Visit Website</span>
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="org-info-btn-ext"
            />
          </OutboundLink>

          {socialLinks.length > 0 && (
            <div className="org-info-social-row">
              {socialLinks.map(item => (
                <OutboundLink
                  key={item.key}
                  href={item.href}
                  rel="noreferrer"
                  target="_blank"
                  className="org-info-social-btn"
                  title={item.label}
                  aria-label={item.label}
                >
                  <FontAwesomeIcon icon={item.icon} />
                  <span>{item.label}</span>
                </OutboundLink>
              ))}
            </div>
          )}
        </div>

        <div className="org-info-meta-sections">
          <div className="org-info-meta-group">
            <h3 className="org-info-meta-label">Category</h3>
            <div className="org-info-pill-list">
              <Link
                to={buildFilterUrl("categories", data.category)}
                className="org-info-pill org-info-pill--category"
                title={`Browse organizations in ${data.category}`}
              >
                {data.category}
              </Link>
            </div>
          </div>

          <div className="org-info-meta-group">
            <h3 className="org-info-meta-label">
              GSoC Years{" "}
              <span className="org-info-meta-hint">
                (click to view archive)
              </span>
            </h3>
            <div className="org-info-pill-list">
              {yearKeys.map(year => (
                <OutboundLink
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
                  />
                </OutboundLink>
              ))}
            </div>
          </div>

          {data.technologies?.length > 0 && (
            <div className="org-info-meta-group">
              <h3 className="org-info-meta-label">Technologies</h3>
              <div className="org-info-pill-list">
                {data.technologies.map(tech => (
                  <Link
                    key={tech}
                    to={buildFilterUrl("technologies", tech)}
                    className="org-info-pill org-info-pill--tech"
                    title={`Find organizations using ${tech}`}
                  >
                    {tech}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {data.topics?.length > 0 && (
            <div className="org-info-meta-group">
              <h3 className="org-info-meta-label">Topics</h3>
              <div className="org-info-pill-list">
                {data.topics.map(topic => (
                  <Link
                    key={topic}
                    to={buildFilterUrl("topics", topic)}
                    className="org-info-pill org-info-pill--topic"
                    title={`Find organizations with topic ${topic}`}
                  >
                    {topic}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

OrgInfo.propTypes = {
  data: PropTypes.object.isRequired,
}

export default OrgInfo
