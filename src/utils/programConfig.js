import programConfig from "../../config/program.json"

export const PROGRAM_STAGES = Object.freeze([
  "programAnnounced",
  "orgsAnnounced",
  "projectsAnnounced",
  "programFinished",
])

export const FIRST_TIME_ORG_SHORTCUT = "First-time organizations"

export const getProgramConfig = () => programConfig

export const getUnannouncedProjectsYear = (config = programConfig) => {
  return config.programStage === "orgsAnnounced" ? config.currentYear : null
}

export const isParticipatingUnannounced = (
  orgYears,
  config = programConfig
) => {
  if (config.programStage !== "orgsAnnounced" || !orgYears) {
    return false
  }
  return Object.prototype.hasOwnProperty.call(
    orgYears,
    String(config.currentYear)
  )
}

export const getFirstTimeShortcutYear = (
  availableYears,
  config = programConfig
) => {
  const numericYears = (availableYears || [])
    .map(y => Number.parseInt(y, 10))
    .filter(y => !Number.isNaN(y))

  if (numericYears.includes(config.currentYear)) {
    return config.currentYear
  }

  return numericYears.length > 0
    ? Math.max(...numericYears)
    : config.currentYear
}
