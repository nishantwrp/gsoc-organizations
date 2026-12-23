const filters = {
  "": "Other",
}

const filter = category => {
  const trimmed = (category || "").trim()
  if (Object.hasOwn(filters, trimmed)) {
    return filters[trimmed]
  }

  return trimmed
}

module.exports = {
  filter,
  filters,
}
