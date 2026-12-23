"use client"

import React, { useMemo } from "react"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  type ChartOptions,
} from "chart.js"
import { Bar } from "react-chartjs-2"
import type { OrgChartData } from "@/lib/chart-data"
import { useTheme } from "@/context/theme"

import "./projects-graph.css"

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip)

interface ProjectsGraphProps {
  data: OrgChartData
  yearsParticipated?: number
}

export function ProjectsGraph({
  data: { years, numProjects },
  yearsParticipated,
}: ProjectsGraphProps) {
  const { theme } = useTheme()
  const isDark = theme === "dark"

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

  const chartData = useMemo(
    () => ({
      labels: years,
      datasets: [
        {
          label: "Completed projects",
          backgroundColor: isDark
            ? "rgba(62, 177, 199, 0.82)"
            : "rgba(20, 99, 115, 0.8)",
          hoverBackgroundColor: isDark ? "#f28738" : "#d95d00",
          borderRadius: 6,
          borderSkipped: false as const,
          data: numProjects,
          maxBarThickness: 42,
        },
      ],
    }),
    [years, numProjects, isDark]
  )

  const chartOptions = useMemo<ChartOptions<"bar">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: false,
        },
        legend: {
          display: false,
        },
        tooltip: {
          enabled: true,
          backgroundColor: isDark ? "#1f2937" : "#111827",
          titleColor: "#f9fafb",
          bodyColor: "#e5e7eb",
          padding: 10,
          cornerRadius: 8,
          displayColors: false,
          callbacks: {
            label: ctx =>
              `${ctx.parsed.y} ${ctx.parsed.y === 1 ? "project" : "projects"}`,
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          border: {
            color: isDark ? "#26303d" : "#e5e7eb",
          },
          ticks: {
            color: isDark ? "#9ca3af" : "#6b7280",
            font: {
              size: 12,
              weight: 600,
            },
          },
        },
        y: {
          beginAtZero: true,
          border: {
            display: false,
          },
          grid: {
            color: isDark
              ? "rgba(148, 163, 184, 0.12)"
              : "rgba(15, 23, 42, 0.06)",
          },
          ticks: {
            precision: 0,
            color: isDark ? "#9ca3af" : "#6b7280",
            font: {
              size: 12,
            },
          },
        },
      },
    }),
    [isDark]
  )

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
        <Bar data={chartData} options={chartOptions} />
      </div>
    </div>
  )
}

export default ProjectsGraph
