const fs = require("fs")
const path = require("path")
const slugify = require("slugify")
const {
  PROGRAM_STAGES,
  compileData,
  discoverYears,
  getProgramConfig,
  isValidProgramStage,
} = require("../api/compile-data")
const {
  nameFilters,
  technologyFilters,
  topicFilters,
} = require("../api/filters")
const { validateYearData } = require("./data-validation")

const errors = []

const assert = (condition, message) => {
  if (!condition) {
    errors.push(message)
  }
}

const dataDir = path.resolve(__dirname, "..", "api", "data")
const years = discoverYears(dataDir)
const config = getProgramConfig()

assert(years.length > 0, "No year JSON files discovered in api/data/")
assert(
  typeof config.currentYear === "number" && config.currentYear >= 2016,
  `Invalid config.currentYear: ${config.currentYear}`
)
assert(
  isValidProgramStage(config.programStage),
  `Invalid config.programStage: "${config.programStage}". Expected one of: ${PROGRAM_STAGES.join(", ")}`
)

const latestDataYear = years[years.length - 1]
if (config.programStage === "programAnnounced") {
  assert(
    config.currentYear >= latestDataYear,
    `config.currentYear (${config.currentYear}) must be >= latest dataset year (${latestDataYear}) during programAnnounced`
  )
} else if (isValidProgramStage(config.programStage)) {
  assert(
    years.includes(config.currentYear),
    `api/data/${config.currentYear}.json must exist when programStage is "${config.programStage}"`
  )
}

if (
  (config.programStage === "projectsAnnounced" ||
    config.programStage === "programFinished") &&
  years.includes(config.currentYear)
) {
  const currentYearData = JSON.parse(
    fs.readFileSync(path.join(dataDir, `${config.currentYear}.json`), "utf8")
  )
  const hasProjects = (currentYearData.organizations || []).some(
    org => Array.isArray(org.projects) && org.projects.length > 0
  )
  assert(
    hasProjects,
    `api/data/${config.currentYear}.json must contain projects when programStage is "${config.programStage}"`
  )
}

assert(
  typeof config.notification?.enabled === "boolean",
  "config.notification.enabled must be a boolean"
)
assert(
  Array.isArray(config.notification?.segments),
  "config.notification.segments must be an array"
)

// Validate filter maps have lowercase keys and values.
for (const [label, filterModule] of [
  ["technology-filters", technologyFilters],
  ["topic-filters", topicFilters],
]) {
  for (const [key, values] of Object.entries(filterModule.filters)) {
    assert(
      key === key.toLowerCase().trim(),
      `${label}: key "${key}" must be trimmed lowercase`
    )
    assert(
      Array.isArray(values),
      `${label}: value for "${key}" must be an array`
    )
    for (const val of values) {
      assert(
        typeof val === "string" &&
          val === val.toLowerCase().trim() &&
          val.length > 0,
        `${label}: target value "${val}" for key "${key}" must be non-empty trimmed lowercase`
      )
    }
  }
}

// Validate raw yearly data files.
const rawOrgNames = new Set()
let totalRawOrgRecords = 0

for (const year of years) {
  const filePath = path.join(dataDir, `${year}.json`)
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"))
  assert(
    Number.parseInt(data.year, 10) === year,
    `${year}.json: mismatched data.year (${data.year})`
  )
  assert(
    Array.isArray(data.organizations) && data.organizations.length > 0,
    `${year}.json: organizations must be a non-empty array`
  )
  for (const org of data.organizations || []) {
    totalRawOrgRecords++
    assert(
      typeof org.name === "string" && org.name.trim().length > 0,
      `${year}.json: organization missing name`
    )
    if (typeof org.name === "string") {
      rawOrgNames.add(org.name)
      rawOrgNames.add(org.name.trim())
    }
    assert(
      Array.isArray(org.technologies),
      `${year}.json: ${org.name} missing technologies array`
    )
    assert(
      Array.isArray(org.topics),
      `${year}.json: ${org.name} missing topics array`
    )
    assert(
      Array.isArray(org.projects),
      `${year}.json: ${org.name} missing projects array`
    )
  }
  for (const validationError of validateYearData(data, year)) {
    assert(false, validationError)
  }
}

// Validate name-filters entries match real dataset names and avoid chained aliases.
for (const [alias, canonical] of Object.entries(nameFilters.filters)) {
  assert(
    typeof alias === "string" && alias.trim().length > 0,
    `name-filters: alias key "${alias}" must be a non-empty string`
  )
  assert(
    typeof canonical === "string" &&
      canonical === canonical.trim() &&
      canonical.length > 0,
    `name-filters: canonical target "${canonical}" for "${alias}" must be a non-empty trimmed string`
  )
  assert(
    rawOrgNames.has(alias),
    `name-filters: alias "${alias}" does not match any raw organization name in api/data/*.json`
  )
  assert(
    !Object.hasOwn(nameFilters.filters, canonical),
    `name-filters: canonical target "${canonical}" for "${alias}" is itself an alias key`
  )
}

// Validate compiled organizations, slugs, and tag casing uniqueness.
const orgs = compileData()
assert(orgs.length > 0, "compileData() returned zero organizations")

const seenSlugs = new Map()
const seenTechs = new Map()
const seenTopics = new Map()
let totalCompiledOrgYears = 0

for (const org of orgs) {
  totalCompiledOrgYears += Object.keys(org.years).length
  const slug = slugify(org.name, { lower: true })
  assert(slug.length > 0, `Empty slug for organization "${org.name}"`)
  if (seenSlugs.has(slug)) {
    errors.push(
      `Duplicate slug "${slug}" for "${org.name}" and "${seenSlugs.get(slug)}"`
    )
  } else {
    seenSlugs.set(slug, org.name)
  }

  for (const tech of org.technologies) {
    const lower = tech.toLowerCase()
    if (seenTechs.has(lower) && seenTechs.get(lower) !== tech) {
      errors.push(
        `Case-duplicate technology: "${seenTechs.get(lower)}" vs "${tech}"`
      )
    } else {
      seenTechs.set(lower, tech)
    }
  }

  for (const topic of org.topics) {
    const lower = topic.toLowerCase()
    if (seenTopics.has(lower) && seenTopics.get(lower) !== topic) {
      errors.push(
        `Case-duplicate topic: "${seenTopics.get(lower)}" vs "${topic}"`
      )
    } else {
      seenTopics.set(lower, topic)
    }
  }
}

assert(
  totalCompiledOrgYears === totalRawOrgRecords,
  `Compiled org-year count (${totalCompiledOrgYears}) does not match raw org record count (${totalRawOrgRecords}); possible same-year merge collision`
)

if (errors.length > 0) {
  console.error(`Data validation failed with ${errors.length} error(s):`)
  for (const err of errors.slice(0, 50)) {
    console.error(`  - ${err}`)
  }
  process.exit(1)
}

console.log(
  `Data validation passed: ${years.length} years (${years[0]}-${years[years.length - 1]}), ${orgs.length} organizations, ${seenTechs.size} technologies, ${seenTopics.size} topics.`
)
