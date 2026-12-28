function validateYearData(data, year) {
  const errors = []

  if (!Array.isArray(data.organizations)) {
    return [`${year}.json: organizations must be an array`]
  }

  for (const [index, org] of data.organizations.entries()) {
    const label =
      typeof org?.name === "string" && org.name.trim()
        ? org.name
        : `organization at index ${index}`

    if (!Array.isArray(org?.projects)) {
      errors.push(`${year}.json: ${label} projects must be an array`)
      continue
    }

    if (!Number.isInteger(org.num_projects) || org.num_projects < 0) {
      errors.push(
        `${year}.json: ${label} num_projects must be a non-negative integer`
      )
    } else if (org.num_projects !== org.projects.length) {
      errors.push(
        `${year}.json: ${label} num_projects (${org.num_projects}) does not match projects length (${org.projects.length})`
      )
    }

    for (const [projectIndex, project] of org.projects.entries()) {
      const projectLabel = `${label} project at index ${projectIndex}`
      if (!project || typeof project !== "object" || Array.isArray(project)) {
        errors.push(`${year}.json: ${projectLabel} must be an object`)
        continue
      }

      for (const field of ["title", "project_url"]) {
        if (typeof project[field] !== "string" || !project[field].trim()) {
          errors.push(`${year}.json: ${projectLabel} is missing ${field}`)
        }
      }
    }
  }

  return errors
}

module.exports = { validateYearData }
