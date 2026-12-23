"use client"

import dynamic from "next/dynamic"
import type { OrgChartData } from "@/lib/chart-data"
import "./projects-graph.css"

interface ProjectsGraphLazyProps {
  data: OrgChartData
  yearsParticipated?: number
}

const DynamicProjectsGraph = dynamic(() => import("./projects-graph"), {
  ssr: false,
  loading: () => (
    <div className="projects-graph-card" aria-busy="true">
      <div className="projects-graph-header">
        <div>
          <h2 className="projects-graph-title">Completed Projects by Year</h2>
          <p className="projects-graph-subtitle">
            Historical GSoC project volume across participation years
          </p>
        </div>
      </div>
      <div className="projects-graph-canvas-wrap" />
    </div>
  ),
})

export function ProjectsGraphLazy(props: ProjectsGraphLazyProps) {
  return <DynamicProjectsGraph {...props} />
}
