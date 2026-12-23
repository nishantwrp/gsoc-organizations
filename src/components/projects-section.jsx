import React, { useMemo, useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faMagnifyingGlass,
  faXmark,
  faFolderOpen,
} from "@fortawesome/free-solid-svg-icons"

import "./projects-section.css"

import ProjectCard from "./project-card"
import { getUnannouncedProjectsYear } from "../utils/programConfig"

const ProjectsSection = ({
  data,
  unannouncedYear = getUnannouncedProjectsYear(),
}) => {
  const excludedYear =
    unannouncedYear !== null && unannouncedYear !== undefined
      ? String(unannouncedYear)
      : null

  const yearEntries = useMemo(
    () =>
      Object.entries(data)
        .filter(([year]) => excludedYear === null || year !== excludedYear)
        .sort(([a], [b]) => Number(b) - Number(a)),
    [data, excludedYear]
  )

  const [selectedYear, setSelectedYear] = useState(
    yearEntries.length > 0 ? yearEntries[0][0] : ""
  )
  const [projectSearch, setProjectSearch] = useState("")

  const currentYearData = useMemo(() => {
    const match = yearEntries.find(([year]) => year === selectedYear)
    return match ? match[1] : yearEntries[0]?.[1]
  }, [yearEntries, selectedYear])

  const projects = currentYearData?.projects || []

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase()
    if (!q) return projects
    return projects.filter(project => {
      const title = (project.title || "").toLowerCase()
      const student = (project.student_name || "").toLowerCase()
      const desc = (project.short_description || "").toLowerCase()
      return title.includes(q) || student.includes(q) || desc.includes(q)
    })
  }, [projects, projectSearch])

  const handleSelectYear = year => {
    setSelectedYear(year)
    setProjectSearch("")
  }

  return (
    <div className="projects-section-container">
      <div className="projects-section-controls">
        <div
          className="projects-year-tabs"
          role="tablist"
          aria-label="GSoC participation years"
        >
          {yearEntries.map(([year, yearData]) => {
            const isActive = year === selectedYear
            const count = yearData?.projects?.length || 0
            return (
              <button
                key={year}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`projects-year-tab ${
                  isActive ? "projects-year-tab--active" : ""
                }`}
                onClick={() => handleSelectYear(year)}
              >
                <span>{year}</span>
                <span className="projects-year-tab-count">{count}</span>
              </button>
            )
          })}
        </div>

        {projects.length > 4 && (
          <div className="projects-search-wrap">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="projects-search-icon"
              aria-hidden="true"
            />
            <input
              type="text"
              className="projects-search-input"
              value={projectSearch}
              onChange={e => setProjectSearch(e.target.value)}
              placeholder={`Search ${selectedYear} projects...`}
              aria-label={`Search ${selectedYear} projects`}
            />
            {projectSearch && (
              <button
                type="button"
                className="projects-search-clear"
                onClick={() => setProjectSearch("")}
                aria-label="Clear project search"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            )}
          </div>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="projects-empty-box">
          <FontAwesomeIcon
            icon={faFolderOpen}
            className="projects-empty-icon"
            aria-hidden="true"
          />
          <p className="projects-empty-text">
            No completed projects recorded for {selectedYear}.
          </p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="projects-empty-box">
          <p className="projects-empty-text">
            No projects in {selectedYear} match &ldquo;{projectSearch}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="project-cards-grid">
          {filteredProjects.map((project, idx) => (
            <ProjectCard
              key={`${selectedYear}-${project.title}-${idx}`}
              data={project}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default ProjectsSection
