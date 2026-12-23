/* GSoC Organizations Service Worker (handles update prompts & legacy cache cleanup) */
const CACHE_NAME = "gsoc-orgs-v2"

self.addEventListener("install", () => {
  // Wait for user confirmation via PwaUpdatePopup (SKIP_WAITING) when an older SW controls the page.
})

self.addEventListener("activate", event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting()
  }
})
