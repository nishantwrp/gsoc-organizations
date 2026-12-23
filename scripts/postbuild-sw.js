const fs = require("fs")
const path = require("path")
const { generateSW } = require("workbox-build")
const { appendContentHashToSw } = require("./sw-content-hash")

const LEGACY_GATSBY_MIGRATION_MARKER = "// legacy-gatsby-sw-migration"

/**
 * Service worker snippet that handles one-time migration from the legacy
 * `gatsby-plugin-offline` service worker:
 * - Deletes orphaned `gatsby-plugin-offline*` caches and `keyval-store` IDB.
 * - Immediately navigates/reloads open legacy tabs & standalone PWAs onto the
 *   new Next.js app so returning visitors are never stuck on the cached Gatsby
 *   app shell.
 * - No-ops on subsequent Next.js-to-Next.js updates (where no legacy Gatsby
 *   caches exist), allowing PwaUpdatePopup to prompt users normally.
 */
const LEGACY_GATSBY_MIGRATION_SCRIPT = `${LEGACY_GATSBY_MIGRATION_MARKER}
self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting()
  }
})

self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      await self.clients.claim()
      const cacheNames = await caches.keys()
      const legacyGatsbyCaches = cacheNames.filter(name =>
        name.startsWith("gatsby-plugin-offline")
      )
      if (legacyGatsbyCaches.length === 0) {
        return
      }
      await Promise.all(legacyGatsbyCaches.map(name => caches.delete(name)))
      try {
        if (typeof indexedDB !== "undefined") {
          indexedDB.deleteDatabase("keyval-store")
        }
      } catch {
        // Ignore IndexedDB cleanup errors in restricted environments
      }
      const windowClients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      await Promise.all(
        windowClients.map(client => {
          if (typeof client.navigate !== "function") {
            return Promise.resolve()
          }
          let targetUrl = client.url
          try {
            const parsed = new URL(client.url)
            if (
              parsed.pathname.startsWith("/offline-plugin-app-shell-fallback")
            ) {
              targetUrl = new URL("/", client.url).href
            }
          } catch {
            // Fall back to client.url if URL parsing fails
          }
          return client.navigate(targetUrl).catch(() => undefined)
        })
      )
    })()
  )
})
`

/**
 * Appends the legacy Gatsby migration handler to `sw.js` if not already present.
 * @param {string} outDir
 * @returns {boolean}
 */
const appendLegacyGatsbyMigrationToSw = outDir => {
  const swPath = path.join(outDir, "sw.js")
  if (!fs.existsSync(swPath)) {
    return false
  }

  const existingSw = fs.readFileSync(swPath, "utf8")
  if (existingSw.includes(LEGACY_GATSBY_MIGRATION_MARKER)) {
    return true
  }

  const updatedSw = `${existingSw.trimEnd()}\n\n${LEGACY_GATSBY_MIGRATION_SCRIPT}`
  fs.writeFileSync(swPath, updatedSw, "utf8")
  return true
}

async function buildServiceWorker() {
  const outDir = path.join(process.cwd(), "out")
  const swDest = path.join(outDir, "sw.js")

  const { count, size, warnings } = await generateSW({
    swDest,
    globDirectory: outDir,
    // Precache the app shell, manifest, icons, and core Next.js static assets.
    // Individual organization HTML pages are cached on-demand via runtimeCaching
    // so initial SW install stays fast and lightweight (matching gatsby-plugin-offline).
    globPatterns: [
      "index.html",
      "404.html",
      "manifest.webmanifest",
      "images/*.{png,ico}",
      "_next/static/chunks/*.{js,css}",
      "_next/static/media/*.woff2",
    ],
    globIgnores: ["sw.js", "workbox-*.js"],
    // Activate immediately (matching gatsby-plugin-offline) so legacy Gatsby
    // clients—which never send SKIP_WAITING—never get trapped with this SW
    // stuck in "waiting". On future Next.js updates, controllerchange triggers
    // PwaUpdatePopup so users still get a clean refresh prompt.
    skipWaiting: true,
    clientsClaim: true,
    cleanupOutdatedCaches: true,
    runtimeCaching: [
      {
        urlPattern: ({ request, sameOrigin }) =>
          sameOrigin && request.mode === "navigate",
        handler: "NetworkFirst",
        options: {
          cacheName: "gsoc-pages-cache",
          networkTimeoutSeconds: 3,
          expiration: {
            maxEntries: 150,
            maxAgeSeconds: 30 * 24 * 60 * 60,
          },
        },
      },
      {
        urlPattern: ({ url, sameOrigin }) =>
          sameOrigin &&
          (url.pathname.startsWith("/_next/static/") ||
            url.pathname.startsWith("/images/")),
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "gsoc-static-assets-cache",
          expiration: {
            maxEntries: 250,
            maxAgeSeconds: 30 * 24 * 60 * 60,
          },
        },
      },
      {
        urlPattern: ({ url }) =>
          url.origin === "https://summerofcode.withgoogle.com" ||
          url.origin === "https://lh3.googleusercontent.com",
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "gsoc-org-logos-cache",
          cacheableResponse: {
            statuses: [0, 200],
          },
          expiration: {
            maxEntries: 300,
            maxAgeSeconds: 14 * 24 * 60 * 60,
          },
        },
      },
    ],
  })

  if (warnings.length > 0) {
    console.warn("Workbox warnings:", warnings.join("\n"))
  }

  appendLegacyGatsbyMigrationToSw(outDir)

  const contentHash = appendContentHashToSw(outDir)
  console.log(
    `Generated Workbox SW (${count} precached files, ${(size / 1024).toFixed(1)} KB)` +
      (contentHash
        ? ` and appended site content hash (${contentHash.slice(0, 12)}) to out/sw.js`
        : "")
  )
}

if (require.main === module) {
  buildServiceWorker().catch(error => {
    console.error("Failed to generate Workbox service worker:", error)
    process.exit(1)
  })
}

module.exports = {
  LEGACY_GATSBY_MIGRATION_MARKER,
  LEGACY_GATSBY_MIGRATION_SCRIPT,
  appendLegacyGatsbyMigrationToSw,
  buildServiceWorker,
}
