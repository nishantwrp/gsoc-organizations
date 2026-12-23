const fs = require("fs")
const path = require("path")
const {
  technologyFilters,
  topicFilters,
  categoryFilters,
  nameFilters,
} = require("./filters")

const resolveRepoPath = (...segments) => {
  const fromDir = path.resolve(__dirname, "..", ...segments)
  if (fs.existsSync(fromDir)) {
    return fromDir
  }
  return path.resolve(process.cwd(), ...segments)
}

const DEFAULT_DATA_DIR = resolveRepoPath("api", "data")
const PROGRAM_CONFIG_PATH = resolveRepoPath("config", "program.json")

const PROGRAM_STAGES = Object.freeze([
  "programAnnounced",
  "orgsAnnounced",
  "projectsAnnounced",
  "programFinished",
])

const isValidProgramStage = stage => PROGRAM_STAGES.includes(stage)

const getUnannouncedProjectsYear = config => {
  return config.programStage === "orgsAnnounced" ? config.currentYear : null
}

const getFirstTimeShortcutYear = (config, availableYears) => {
  if (availableYears.includes(config.currentYear)) {
    return config.currentYear
  }
  return availableYears.length > 0
    ? Math.max(...availableYears)
    : config.currentYear
}

const getProgramConfig = () => {
  return JSON.parse(fs.readFileSync(PROGRAM_CONFIG_PATH, "utf8"))
}

const discoverYears = (dataDir = DEFAULT_DATA_DIR) => {
  return fs
    .readdirSync(dataDir)
    .filter(file => /^\d{4}\.json$/.test(file))
    .map(file => Number.parseInt(file.slice(0, 4), 10))
    .sort((a, b) => a - b)
}

class DisjointSet {
  constructor(size) {
    this._parents = new Int32Array(size)
    this._ranks = new Int32Array(size)
    for (let i = 0; i < size; i++) {
      this._parents[i] = i
    }
  }

  find(index) {
    let root = index
    while (this._parents[root] !== root) {
      root = this._parents[root]
    }
    let current = index
    while (this._parents[current] !== root) {
      const next = this._parents[current]
      this._parents[current] = root
      current = next
    }
    return root
  }

  union(a, b) {
    const rootA = this.find(a)
    const rootB = this.find(b)
    if (rootA === rootB) {
      return
    }
    if (this._ranks[rootA] < this._ranks[rootB]) {
      this._parents[rootA] = rootB
    } else if (this._ranks[rootA] > this._ranks[rootB]) {
      this._parents[rootB] = rootA
    } else {
      this._parents[rootB] = rootA
      this._ranks[rootA]++
    }
  }
}

const normalizeUrlKey = rawUrl => {
  if (!rawUrl || typeof rawUrl !== "string") {
    return null
  }
  try {
    const parsed = new URL(rawUrl)
    const host = parsed.host.startsWith("www.")
      ? parsed.host.slice(4)
      : parsed.host
    return `${host}${parsed.pathname}`
  } catch {
    return null
  }
}

const updateYears = (
  combinedJson,
  year,
  projects_url,
  num_projects,
  projects
) => {
  combinedJson.years[year] = {
    projects_url,
    num_projects,
    projects,
  }
}

const updateUniqueList = (target, items) => {
  const existing = new Set(target)
  for (const item of items) {
    if (!existing.has(item)) {
      existing.add(item)
      target.push(item)
    }
  }
}

// Recursively apply merge filters until no more merges are possible.
const getFinalFilterList = (rawFilterList, mergeFilterFn) => {
  const applyMergeFilters = rawFilters => {
    const dedupedFilters = new Set()
    for (const filter of rawFilters) {
      const mergedFilters = mergeFilterFn(filter)
      for (const mergedFilter of mergedFilters) {
        dedupedFilters.add(mergedFilter)
      }
    }
    return Array.from(dedupedFilters)
  }

  let finalFilterList = [...rawFilterList].sort()
  let nextFilterList = applyMergeFilters(rawFilterList).sort()
  let iterations = 0

  while (
    finalFilterList.length !== nextFilterList.length ||
    finalFilterList.some((value, idx) => value !== nextFilterList[idx])
  ) {
    finalFilterList = nextFilterList
    nextFilterList = applyMergeFilters(finalFilterList).sort()
    iterations++

    if (iterations >= 15) {
      console.error(
        "Too many iterations in applyMergeFilters",
        finalFilterList,
        nextFilterList
      )
      throw new Error(
        "Too many iterations in applyMergeFilters, there's probably a cycle in the merge filters."
      )
    }
  }

  return finalFilterList
}

const BASIC_PROPERTIES = [
  "name",
  "image_url",
  "image_background_color",
  "description",
  "url",
  "irc_channel",
  "contact_email",
  "mailing_list",
  "twitter_url",
  "blog_url",
  "category",
  "ideas_url",
  "guide_url",
]

const updateOrg = (combinedJson, orgJson, isFreshData) => {
  const { projects_url, topics, technologies, num_projects, projects, year } =
    orgJson

  for (const prop of BASIC_PROPERTIES) {
    combinedJson[prop] = orgJson[prop] || combinedJson[prop]
  }

  updateYears(combinedJson, year, projects_url, num_projects, projects)
  if (isFreshData) {
    updateUniqueList(combinedJson.topics, topics)
    updateUniqueList(combinedJson.technologies, technologies)
  }
}

const applyFilters = orgJson => {
  orgJson.name = nameFilters.filter(orgJson.name)
  orgJson.category = categoryFilters.filter(orgJson.category)
  // AI curated filters can sometimes have un-ordered mergings (e.g. [b->c, a->b] instead of [a->b, b->c]).
  // This is why we need to apply the filters recursively.
  orgJson.topics = getFinalFilterList(orgJson.topics, topicFilters.filter)
  orgJson.technologies = getFinalFilterList(
    orgJson.technologies,
    technologyFilters.filter
  )
}

const getCombinedOrgJson = (orgList, freshnessWindowYears = 3) => {
  const combinedJson = {
    name: "",
    url: "",
    image_url: "",
    image_background_color: "",
    description: "",
    category: "",
    topics: [],
    technologies: [],
    years: {},
    irc_channel: "",
    contact_email: "",
    mailing_list: "",
    twitter_url: "",
    blog_url: "",
    ideas_url: "",
    guide_url: "",
  }

  const sortedOrgList = [...orgList].sort((a, b) => a.year - b.year)

  for (let yearIndex = 0; yearIndex < sortedOrgList.length; yearIndex++) {
    // Discard topics/technologies older than the freshness window of participations.
    const isFreshData = sortedOrgList.length - yearIndex <= freshnessWindowYears
    updateOrg(combinedJson, sortedOrgList[yearIndex], isFreshData)
  }

  return combinedJson
}

const compileData = (options = {}) => {
  const dataDir = options.dataDir || DEFAULT_DATA_DIR
  const years = options.years || discoverYears(dataDir)
  const freshnessWindowYears =
    options.freshnessWindowYears ?? getProgramConfig().freshnessWindowYears ?? 3

  const allOrgRecords = []

  for (const year of years) {
    const filePath = path.join(dataDir, `${year}.json`)
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"))
    const parsedYear = Number.parseInt(data.year, 10)

    for (const currentOrg of data.organizations) {
      applyFilters(currentOrg)
      currentOrg.year = parsedYear
      allOrgRecords.push(currentOrg)
    }
  }

  const dsu = new DisjointSet(allOrgRecords.length)
  const nameToIndex = new Map()
  const urlToIndex = new Map()

  for (let i = 0; i < allOrgRecords.length; i++) {
    const org = allOrgRecords[i]
    const nameKey = org.name.toUpperCase()
    const existingByName = nameToIndex.get(nameKey)
    if (existingByName !== undefined) {
      dsu.union(i, existingByName)
    } else {
      nameToIndex.set(nameKey, i)
    }

    const urlKey = normalizeUrlKey(org.url)
    if (urlKey !== null) {
      const existingByUrl = urlToIndex.get(urlKey)
      if (existingByUrl !== undefined) {
        dsu.union(i, existingByUrl)
      } else {
        urlToIndex.set(urlKey, i)
      }
    }
  }

  const groups = new Map()
  for (let i = 0; i < allOrgRecords.length; i++) {
    const root = dsu.find(i)
    let group = groups.get(root)
    if (!group) {
      group = []
      groups.set(root, group)
    }
    group.push(allOrgRecords[i])
  }

  const gsocOrganizations = []
  for (const orgList of groups.values()) {
    gsocOrganizations.push(getCombinedOrgJson(orgList, freshnessWindowYears))
  }

  return gsocOrganizations.sort((a, b) => {
    if (a.name === b.name) {
      return 0
    }
    return a.name > b.name ? 1 : -1
  })
}

module.exports = {
  PROGRAM_STAGES,
  isValidProgramStage,
  getUnannouncedProjectsYear,
  getFirstTimeShortcutYear,
  compileData,
  discoverYears,
  getProgramConfig,
  normalizeUrlKey,
  DisjointSet,
  getFinalFilterList,
}
