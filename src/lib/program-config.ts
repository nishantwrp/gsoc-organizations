import rawProgramConfig from "../../config/program.json"
import type { ProgramConfig, ProgramStage } from "@/types/organization"

export const PROGRAM_STAGES: readonly ProgramStage[] = Object.freeze([
  "programAnnounced",
  "orgsAnnounced",
  "projectsAnnounced",
  "programFinished",
])

export const FIRST_TIME_ORG_SHORTCUT = "First-time organizations"

const programConfig = rawProgramConfig as ProgramConfig

export function getProgramConfig(): ProgramConfig {
  return programConfig
}

export function getUnannouncedProjectsYear(
  config: Pick<ProgramConfig, "currentYear" | "programStage"> = programConfig
): number | null {
  return config.programStage === "orgsAnnounced" ? config.currentYear : null
}

export function isParticipatingUnannounced(
  orgYears: Record<string, unknown> | undefined,
  config: Pick<ProgramConfig, "currentYear" | "programStage"> = programConfig
): boolean {
  if (config.programStage !== "orgsAnnounced" || !orgYears) {
    return false
  }
  return Object.prototype.hasOwnProperty.call(
    orgYears,
    String(config.currentYear)
  )
}

export function getLatestPublishedYear(
  config: Pick<ProgramConfig, "currentYear" | "programStage"> = programConfig
): number {
  return config.programStage === "programAnnounced"
    ? config.currentYear - 1
    : config.currentYear
}

export function getFirstTimeShortcutYear(
  availableYears: readonly (number | string)[],
  config: Pick<ProgramConfig, "currentYear" | "programStage"> = programConfig
): number {
  const numericYears = availableYears
    .map(year => Number.parseInt(String(year), 10))
    .filter(year => !Number.isNaN(year))

  if (numericYears.includes(config.currentYear)) {
    return config.currentYear
  }

  return numericYears.length > 0
    ? Math.max(...numericYears)
    : config.currentYear
}
