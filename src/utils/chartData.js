import { getUnannouncedProjectsYear } from "./programConfig"

export const createOrgChartData = (
  allYears,
  orgYearData,
  unannouncedYear = getUnannouncedProjectsYear()
) => {
  const excludedYear =
    unannouncedYear !== null && unannouncedYear !== undefined
      ? String(unannouncedYear)
      : null

  const years = [...allYears]
    .sort((a, b) => Number(a) - Number(b))
    .filter(item => excludedYear === null || String(item) !== excludedYear)
    .reduce((yearsToPlot, year) => {
      if (yearsToPlot.length !== 0) {
        yearsToPlot.push(year)
        return yearsToPlot
      } else {
        return Object.prototype.hasOwnProperty.call(orgYearData, year)
          ? [year]
          : []
      }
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
