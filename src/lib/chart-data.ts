import { getUnannouncedProjectsYear } from "./program-config"

export interface OrgChartData {
  years: string[]
  numProjects: number[]
}

export function createOrgChartData(
  allYears: readonly string[],
  orgYearData: Record<string, { num_projects: number }>,
  unannouncedYear: number | null = getUnannouncedProjectsYear()
): OrgChartData {
  const excludedYear =
    unannouncedYear !== null && unannouncedYear !== undefined
      ? String(unannouncedYear)
      : null

  const years = [...allYears]
    .sort((a, b) => Number(a) - Number(b))
    .filter(year => excludedYear === null || year !== excludedYear)
    .reduce<string[]>((yearsToPlot, year) => {
      if (yearsToPlot.length > 0) {
        yearsToPlot.push(year)
        return yearsToPlot
      }
      return Object.prototype.hasOwnProperty.call(orgYearData, year)
        ? [year]
        : []
    }, [])

  const numProjects = years.map(year =>
    Object.prototype.hasOwnProperty.call(orgYearData, year)
      ? orgYearData[year].num_projects
      : 0
  )

  return {
    years,
    numProjects,
  }
}
