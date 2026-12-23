"use client"

import React from "react"
import dynamic from "next/dynamic"
import type { YearlyStatRow } from "@/lib/seo-collections"

const DynamicStatsChart = dynamic(() => import("./stats-chart"), {
  ssr: false,
  loading: () => <div aria-busy="true" style={{ height: "100%" }} />,
})

export function StatsChartLazy({
  yearlyStats,
}: {
  yearlyStats: YearlyStatRow[]
}) {
  return <DynamicStatsChart yearlyStats={yearlyStats} />
}
