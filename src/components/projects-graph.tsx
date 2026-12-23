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

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip)

interface ProjectsGraphCanvasProps {
  data: OrgChartData
}

export function ProjectsGraphCanvas({
  data: { years, numProjects },
}: ProjectsGraphCanvasProps) {
  const { theme } = useTheme()
  const isDark = theme === "dark"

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

  return <Bar data={chartData} options={chartOptions} />
}

export default ProjectsGraphCanvas
