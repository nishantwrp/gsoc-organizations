const path = require("path")
const slugify = require("slugify")
const {
  compileData,
  getFirstTimeShortcutYear,
  getProgramConfig,
} = require("./api/compile-data")
const { appendContentHashToSw } = require("./scripts/sw-content-hash")

const getAllNodesData = organizations => {
  const programConfig = getProgramConfig()
  const filtersIndexes = {
    years: {},
    technologies: {},
    topics: {},
    categories: {},
  }

  const allYears = []
  const allTechnologies = []
  const allTopics = []
  const allCategories = []

  for (const organization of organizations) {
    const years = Object.keys(organization.years)
    const technologies = organization.technologies
    const topics = organization.topics
    const category = organization.category

    if (!(category in filtersIndexes.categories)) {
      allCategories.push({
        name: category,
        frequency: 1,
      })
      filtersIndexes.categories[category] = allCategories.length - 1
    } else {
      allCategories[filtersIndexes.categories[category]].frequency++
    }

    for (const topic of topics) {
      if (!(topic in filtersIndexes.topics)) {
        allTopics.push({
          name: topic,
          frequency: 1,
        })
        filtersIndexes.topics[topic] = allTopics.length - 1
      } else {
        allTopics[filtersIndexes.topics[topic]].frequency++
      }
    }

    for (const technology of technologies) {
      if (!(technology in filtersIndexes.technologies)) {
        allTechnologies.push({
          name: technology,
          frequency: 1,
        })
        filtersIndexes.technologies[technology] = allTechnologies.length - 1
      } else {
        allTechnologies[filtersIndexes.technologies[technology]].frequency++
      }
    }

    for (const year of years) {
      if (!(year in filtersIndexes.years)) {
        allYears.push({
          name: year,
          frequency: 1,
        })
        filtersIndexes.years[year] = allYears.length - 1
      } else {
        allYears[filtersIndexes.years[year]].frequency++
      }
    }
  }

  const firstTimeYear = getFirstTimeShortcutYear(
    programConfig,
    allYears.map(item => Number.parseInt(item.name, 10))
  )
  const firstTimeYearKey = String(firstTimeYear)
  const firstTimeOrgCount = organizations.filter(org => {
    const orgYears = Object.keys(org.years)
    return orgYears.length === 1 && orgYears[0] === firstTimeYearKey
  }).length

  const shortcuts =
    firstTimeOrgCount > 0
      ? [{ name: "First-time organizations", frequency: firstTimeOrgCount }]
      : []

  return {
    Filter: {
      years: allYears,
      topics: allTopics,
      categories: allCategories,
      technologies: allTechnologies,
      shortcuts,
    },
    Organization: organizations,
  }
}

let cachedOrganizations = null
const getCompiledOrganizations = () => {
  if (!cachedOrganizations) {
    cachedOrganizations = compileData()
  }
  return cachedOrganizations
}

exports.sourceNodes = async ({
  actions,
  createNodeId,
  createContentDigest,
}) => {
  const { createNode } = actions

  const addNode = (nodeType, id, nodeObject) => {
    const gatsbyNode = {
      ...nodeObject,
      id: createNodeId(`${nodeType}-${id}`),
      parent: null,
      children: [],
      internal: {
        type: nodeType,
        contentDigest: createContentDigest(nodeObject),
        content: JSON.stringify(nodeObject),
      },
    }
    createNode(gatsbyNode)
  }

  const organizations = getCompiledOrganizations()
  const nodesData = getAllNodesData(organizations)

  for (const [nodeType, nodeObjects] of Object.entries(nodesData)) {
    if (Array.isArray(nodeObjects)) {
      for (const [index, nodeObject] of Object.entries(nodeObjects)) {
        addNode(nodeType, index, nodeObject)
      }
    } else {
      addNode(nodeType, "id", nodeObjects)
    }
  }
}

exports.createPages = ({ actions: { createPage } }) => {
  const organizations = getCompiledOrganizations()
  for (const organization of organizations) {
    const compactYears = {}
    for (const [year, yearData] of Object.entries(organization.years)) {
      compactYears[year] = {
        ...yearData,
        projects: yearData.projects.map(project => {
          const { description: _description, ...compactProject } = project
          return compactProject
        }),
      }
    }

    createPage({
      path: `organization/${slugify(organization.name, { lower: true })}/`,
      component: require.resolve("./src/templates/organization.jsx"),
      context: {
        organization: {
          ...organization,
          years: compactYears,
        },
      },
    })
  }
}

exports.onPostBuild = ({ reporter }) => {
  const publicDir = path.join(process.cwd(), "public")
  const contentHash = appendContentHashToSw(publicDir)
  if (contentHash) {
    reporter.info(
      `Appended site content hash (${contentHash.slice(0, 12)}) to public/sw.js`
    )
  }
}
