const crypto = require("crypto")
const fs = require("fs")
const path = require("path")

const HASH_COMMENT_PREFIX = "// site-content-hash: "
const HASH_COMMENT_REGEX = /\n?\/\/ site-content-hash: [a-f0-9]+\s*$/

/**
 * Recursively collects all `.json` files under `dir`, returning paths sorted
 * deterministically using POSIX separators.
 * @param {string} dir
 * @param {string} rootDir
 * @returns {string[]}
 */
const collectJsonFiles = (dir, rootDir) => {
  if (!fs.existsSync(dir)) return []

  const results = []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  entries.sort((a, b) => a.name.localeCompare(b.name))

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectJsonFiles(fullPath, rootDir))
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      results.push(fullPath)
    }
  }

  return results
}

/**
 * Computes a deterministic SHA-256 content hash over the built site's HTML
 * entrypoint and all generated `page-data` JSON files so data-only rebuilds
 * also produce a byte-different `sw.js` and trigger PWA update prompts.
 * @param {string} publicDir
 * @returns {string}
 */
const collectFilesByExt = (dir, extensions) => {
  if (!fs.existsSync(dir)) return []

  const results = []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  entries.sort((a, b) => a.name.localeCompare(b.name))

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectFilesByExt(fullPath, extensions))
    } else if (
      entry.isFile() &&
      extensions.some(ext => entry.name.endsWith(ext))
    ) {
      results.push(fullPath)
    }
  }

  return results
}

const computeSiteContentHash = publicDir => {
  const hash = crypto.createHash("sha256")
  const filesToHash = []

  const indexHtmlPath = path.join(publicDir, "index.html")
  if (fs.existsSync(indexHtmlPath)) {
    filesToHash.push(indexHtmlPath)
  }

  const sitemapPath = path.join(publicDir, "sitemap.xml")
  if (fs.existsSync(sitemapPath)) {
    filesToHash.push(sitemapPath)
  }

  const pageDataDir = path.join(publicDir, "page-data")
  filesToHash.push(...collectJsonFiles(pageDataDir, publicDir))

  const nextStaticDir = path.join(publicDir, "_next", "static")
  filesToHash.push(...collectFilesByExt(nextStaticDir, [".js", ".css"]))

  for (const filePath of filesToHash) {
    const relPath = path.relative(publicDir, filePath).split(path.sep).join("/")
    hash.update(relPath)
    hash.update("\0")
    hash.update(fs.readFileSync(filePath))
    hash.update("\0")
  }

  return hash.digest("hex")
}

/**
 * Appends (or replaces) the site content hash comment in `public/sw.js`.
 * @param {string} publicDir
 * @returns {string | null}
 */
const appendContentHashToSw = publicDir => {
  const swPath = path.join(publicDir, "sw.js")
  if (!fs.existsSync(swPath)) {
    return null
  }

  const contentHash = computeSiteContentHash(publicDir)
  const existingSw = fs.readFileSync(swPath, "utf8")
  const cleanedSw = existingSw.replace(HASH_COMMENT_REGEX, "").trimEnd()
  const updatedSw = `${cleanedSw}\n\n${HASH_COMMENT_PREFIX}${contentHash}\n`

  fs.writeFileSync(swPath, updatedSw, "utf8")
  return contentHash
}

module.exports = {
  HASH_COMMENT_PREFIX,
  computeSiteContentHash,
  appendContentHashToSw,
}
