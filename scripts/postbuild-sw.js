const path = require("path")
const { generateSW } = require("workbox-build")
const { appendContentHashToSw } = require("./sw-content-hash")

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
    // Keep skipWaiting: false so returning visitors see PwaUpdatePopup and
    // activate the new SW via { type: "SKIP_WAITING" } when they click Refresh.
    skipWaiting: false,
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

  const contentHash = appendContentHashToSw(outDir)
  console.log(
    `Generated Workbox SW (${count} precached files, ${(size / 1024).toFixed(1)} KB)` +
      (contentHash
        ? ` and appended site content hash (${contentHash.slice(0, 12)}) to out/sw.js`
        : "")
  )
}

buildServiceWorker().catch(error => {
  console.error("Failed to generate Workbox service worker:", error)
  process.exit(1)
})
