const path = require("path")
const { appendContentHashToSw } = require("./sw-content-hash")

const outDir = path.join(process.cwd(), "out")
const contentHash = appendContentHashToSw(outDir)
if (contentHash) {
  console.log(
    `Appended site content hash (${contentHash.slice(0, 12)}) to out/sw.js`
  )
}
