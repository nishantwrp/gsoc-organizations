"use client"

import React, { useMemo } from "react"
import dynamic from "next/dynamic"
import type { OrgChartData } from "@/lib/chart-data"
import "./projects-graph.css"

interface ProjectsGraphLazyProps {
  data: OrgChartData
  yearsParticipated?: number
}

const DynamicProjectsGraphCanvas = dynamic(() => import("./projects-graph"), {
  ssr: false,
  loading: () => <div aria-busy="true" style={{ height: "100%" }} />,
})

export function ProjectsGraphLazy({
  data,
  yearsParticipated,
}: ProjectsGraphLazyProps) {
  const { years, numProjects } = data

  const stats = useMemo(() => {
    const total = numProjects.reduce((sum, n) => sum + n, 0)
    const activeYears =
      yearsParticipated || numProjects.filter(n => n > 0).length
    const avg = activeYears > 0 ? (total / activeYears).toFixed(1) : "0"
    const peak = numProjects.length ? Math.max(...numProjects) : 0
    const peakIndex = numProjects.indexOf(peak)
    const peakYear = peakIndex >= 0 ? years[peakIndex] : "—"
    return { total, activeYears, avg, peak, peakYear }
  }, [years, numProjects, yearsParticipated])

  return (
    <div className="projects-graph-card">
      <div className="projects-graph-header">
        <div>
          <h2 className="projects-graph-title">Completed Projects by Year</h2>
          <p className="projects-graph-subtitle">
            Historical GSoC project volume across participation years
          </p>
        </div>
      </div>

      <div className="projects-graph-stats">
        <div className="projects-stat-item">
          <span className="projects-stat-value">{stats.total}</span>
          <span className="projects-stat-label">Total Projects</span>
        </div>
        <div className="projects-stat-item">
          <span className="projects-stat-value">{stats.activeYears}</span>
          <span className="projects-stat-label">Years Active</span>
        </div>
        <div className="projects-stat-item">
          <span className="projects-stat-value">{stats.avg}</span>
          <span className="projects-stat-label">Avg / Year</span>
        </div>
        <div className="projects-stat-item">
          <span className="projects-stat-value">
            {stats.peak}
            {stats.peak > 0 && (
              <span className="projects-stat-sub"> ({stats.peakYear})</span>
            )}
          </span>
          <span className="projects-stat-label">Peak Year</span>
        </div>
      </div>

      <div className="projects-graph-canvas-wrap">
        <DynamicProjectsGraphCanvas data={data} />
      </div>
    </div>
  )
}
