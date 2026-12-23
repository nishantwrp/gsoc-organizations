"use client"

import React, { useMemo } from "react"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
} from "chart.js"
import { Bar } from "react-chartjs-2"
import type { YearlyStatRow } from "@/lib/seo-collections"
import { useTheme } from "@/context/theme"

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface StatsChartProps {
  yearlyStats: YearlyStatRow[]
}

export function StatsChart({ yearlyStats }: StatsChartProps) {
  const { theme } = useTheme()
  const isDark = theme === "dark"

  const chartData = useMemo(
    () => ({
      labels: yearlyStats.map(row => row.year),
      datasets: [
        {
          label: "Completed Projects",
          data: yearlyStats.map(row => row.totalProjects),
          backgroundColor: isDark
            ? "rgba(62, 177, 199, 0.82)"
            : "rgba(20, 99, 115, 0.82)",
          hoverBackgroundColor: isDark ? "#5cc4d8" : "#0e4d5a",
          borderRadius: 6,
          borderSkipped: false as const,
          yAxisID: "y",
        },
        {
          label: "Organizations",
          data: yearlyStats.map(row => row.orgCount),
          backgroundColor: isDark
            ? "rgba(242, 135, 56, 0.85)"
            : "rgba(217, 93, 0, 0.82)",
          hoverBackgroundColor: isDark ? "#ff9d52" : "#b84d00",
          borderRadius: 6,
          borderSkipped: false as const,
          yAxisID: "y1",
        },
      ],
    }),
    [yearlyStats, isDark]
  )

  const chartOptions = useMemo<ChartOptions<"bar">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false,
      },
      plugins: {
        legend: {
          position: "top",
          labels: {
            color: isDark ? "#a8b3c2" : "#4b5563",
            boxWidth: 12,
            font: { size: 12, weight: 600 },
          },
        },
        tooltip: {
          backgroundColor: isDark ? "#1f2937" : "#111827",
          titleColor: "#f9fafb",
          bodyColor: "#e5e7eb",
          padding: 10,
          cornerRadius: 8,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: isDark ? "#26303d" : "#e5e7eb" },
          ticks: {
            color: isDark ? "#9ca3af" : "#6b7280",
            font: { size: 12, weight: 600 },
          },
        },
        y: {
          type: "linear",
          position: "left",
          beginAtZero: true,
          title: {
            display: true,
            text: "Projects",
            color: isDark ? "#9ca3af" : "#6b7280",
            font: { size: 11, weight: 600 },
          },
          grid: {
            color: isDark
              ? "rgba(148, 163, 184, 0.12)"
              : "rgba(15, 23, 42, 0.06)",
          },
          ticks: {
            precision: 0,
            color: isDark ? "#9ca3af" : "#6b7280",
          },
        },
        y1: {
          type: "linear",
          position: "right",
          beginAtZero: true,
          title: {
            display: true,
            text: "Organizations",
            color: isDark ? "#9ca3af" : "#6b7280",
            font: { size: 11, weight: 600 },
          },
          grid: { drawOnChartArea: false },
          ticks: {
            precision: 0,
            color: isDark ? "#9ca3af" : "#6b7280",
          },
        },
      },
    }),
    [isDark]
  )

  return <Bar data={chartData} options={chartOptions} />
}

export default StatsChart
