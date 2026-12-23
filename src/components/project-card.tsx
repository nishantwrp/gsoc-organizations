import React from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faUser,
  faArrowUpRightFromSquare,
  faCode,
} from "@fortawesome/free-solid-svg-icons"
import type { Project } from "@/types/organization"

import "./project-card.css"

interface ProjectCardProps {
  data: Project
}

export function ProjectCard({ data }: ProjectCardProps) {
  const hasCodeUrl = Boolean(data.code_url && data.code_url !== "")

  return (
    <article className="project-card">
      <div className="project-card-body">
        <h3 className="project-card-title">{data.title}</h3>
        {data.student_name && (
          <div className="project-card-author">
            <FontAwesomeIcon
              icon={faUser}
              className="project-card-author-icon"
              aria-hidden="true"
            />
            <span>{data.student_name}</span>
          </div>
        )}
        {data.short_description && (
          <p className="project-card-description">{data.short_description}</p>
        )}
      </div>

      <div
        className={`project-card-actions ${
          hasCodeUrl ? "project-card-actions--dual" : ""
        }`}
      >
        <a
          className="project-card-btn project-card-btn--details"
          href={data.project_url}
          target="_blank"
          rel="noreferrer"
        >
          <span>More Details</span>
          <FontAwesomeIcon
            icon={faArrowUpRightFromSquare}
            className="project-card-btn-icon"
            aria-hidden="true"
          />
        </a>
        {hasCodeUrl && (
          <a
            className="project-card-btn project-card-btn--code"
            href={data.code_url}
            target="_blank"
            rel="noreferrer"
          >
            <FontAwesomeIcon
              icon={faCode}
              className="project-card-btn-icon"
              aria-hidden="true"
            />
            <span>Code</span>
          </a>
        )}
      </div>
    </article>
  )
}

export default ProjectCard
