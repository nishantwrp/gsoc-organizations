const DEFAULT_UPDATE_CHECK_COOLDOWN_MS = 60 * 1000
const DEFAULT_PERIODIC_CHECK_INTERVAL_MS = 30 * 60 * 1000
const RELOAD_FALLBACK_TIMEOUT_MS = 1000

const getDefaultEnv = () => {
  if (typeof window === "undefined") {
    return null
  }

  return {
    window,
    document: typeof document !== "undefined" ? document : null,
    navigator: typeof navigator !== "undefined" ? navigator : null,
    now: () => Date.now(),
    setInterval: (fn, ms) => window.setInterval(fn, ms),
    clearInterval: id => window.clearInterval(id),
    setTimeout: (fn, ms) => window.setTimeout(fn, ms),
    clearTimeout: id => window.clearTimeout(id),
    reload: () => window.location.reload(),
  }
}

export const createServiceWorkerUpdateManager = (customEnv, options = {}) => {
  const cooldownMs = options.cooldownMs ?? DEFAULT_UPDATE_CHECK_COOLDOWN_MS
  const periodicIntervalMs =
    options.periodicIntervalMs ?? DEFAULT_PERIODIC_CHECK_INTERVAL_MS

  const listeners = new Set()
  let updateReady = false
  let dismissed = false
  let initialized = false
  let reloading = false
  let lastCheckTimestamp = 0
  let currentRegistration = null
  let lastNotifiedWorker = null

  const resolveEnv = () =>
    customEnv !== undefined ? customEnv : getDefaultEnv()

  const getState = () => ({
    updateReady,
    dismissed,
    isVisible: updateReady && !dismissed,
  })

  const emit = () => {
    const snapshot = getState()
    listeners.forEach(listener => listener(snapshot))
  }

  const getIncomingWorker = (registration, env) => {
    return (
      registration?.waiting ||
      registration?.installing ||
      registration?.active ||
      env?.navigator?.serviceWorker?.controller ||
      null
    )
  }

  const notifyUpdateReady = registration => {
    const env = resolveEnv()
    if (registration) {
      currentRegistration = registration
    }

    const incomingWorker = getIncomingWorker(currentRegistration, env)
    if (
      incomingWorker &&
      incomingWorker === lastNotifiedWorker &&
      updateReady
    ) {
      return
    }

    if (incomingWorker) {
      lastNotifiedWorker = incomingWorker
    }

    updateReady = true
    dismissed = false
    emit()
  }

  const dismissUpdate = () => {
    if (dismissed) return
    dismissed = true
    emit()
  }

  const subscribe = listener => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  const checkForUpdate = (force = false) => {
    const env = resolveEnv()
    const swContainer = env?.navigator?.serviceWorker
    if (!swContainer || typeof swContainer.getRegistration !== "function") {
      return Promise.resolve(false)
    }

    const now = env.now()
    if (!force && now - lastCheckTimestamp < cooldownMs) {
      return Promise.resolve(false)
    }
    lastCheckTimestamp = now

    return swContainer
      .getRegistration()
      .then(registration => {
        if (!registration) return false
        currentRegistration = registration

        if (registration.waiting && swContainer.controller) {
          notifyUpdateReady(registration)
        }

        if (typeof registration.update === "function") {
          return Promise.resolve(registration.update())
            .then(() => true)
            .catch(() => false)
        }

        return false
      })
      .catch(() => false)
  }

  const applyUpdate = () => {
    const env = resolveEnv()
    if (!env || reloading) return
    reloading = true

    const swContainer = env.navigator?.serviceWorker
    const waitingWorker = currentRegistration?.waiting

    if (waitingWorker && typeof waitingWorker.postMessage === "function") {
      let didReload = false
      const triggerReload = () => {
        if (didReload) return
        didReload = true
        env.clearTimeout(fallbackTimer)
        if (
          swContainer &&
          typeof swContainer.removeEventListener === "function"
        ) {
          swContainer.removeEventListener("controllerchange", triggerReload)
        }
        env.reload()
      }

      const fallbackTimer = env.setTimeout(
        triggerReload,
        RELOAD_FALLBACK_TIMEOUT_MS
      )

      if (swContainer && typeof swContainer.addEventListener === "function") {
        swContainer.addEventListener("controllerchange", triggerReload)
      }

      waitingWorker.postMessage({ type: "SKIP_WAITING" })
      return
    }

    // Ensure runtime caches (e.g. StaleWhileRevalidate page-data JSON) are
    // cleared if this tab learned of the update without Gatsby's ___swUpdated flag.
    if (
      !env.window?.___swUpdated &&
      swContainer?.controller &&
      typeof swContainer.controller.postMessage === "function"
    ) {
      swContainer.controller.postMessage({
        gatsbyApi: "clearPathResources",
      })
    }

    env.reload()
  }

  const init = () => {
    const env = resolveEnv()
    const swContainer = env?.navigator?.serviceWorker
    if (initialized || !swContainer) {
      return () => {}
    }
    initialized = true

    // Only treat controllerchange as a website update when a previous service
    // worker was already controlling the page (never on initial SW install).
    let hasController = Boolean(swContainer.controller)

    const handleControllerChange = () => {
      if (env.window && env.window.__gsocSwControllerChanged) {
        env.window.__gsocSwControllerChanged = false
      }
      if (!hasController) {
        hasController = true
        return
      }
      if (!reloading) {
        notifyUpdateReady(currentRegistration)
      }
    }

    const handleVisibilityChange = () => {
      if (env.document?.visibilityState === "visible") {
        checkForUpdate()
      }
    }

    if (typeof swContainer.addEventListener === "function") {
      swContainer.addEventListener("controllerchange", handleControllerChange)
    }

    if (env.document && typeof env.document.addEventListener === "function") {
      env.document.addEventListener("visibilitychange", handleVisibilityChange)
    }

    const intervalId = env.setInterval(() => {
      if (!env.document || env.document.visibilityState === "visible") {
        checkForUpdate()
      }
    }, periodicIntervalMs)

    if (env.window?.__gsocSwControllerChanged) {
      env.window.__gsocSwControllerChanged = false
      notifyUpdateReady(currentRegistration)
    }

    if (typeof swContainer.getRegistration === "function") {
      swContainer
        .getRegistration()
        .then(registration => {
          if (!registration) return
          currentRegistration = registration
          if (registration.waiting && swContainer.controller) {
            notifyUpdateReady(registration)
          }
        })
        .catch(() => {})
    }

    return () => {
      initialized = false
      env.clearInterval(intervalId)
      if (typeof swContainer.removeEventListener === "function") {
        swContainer.removeEventListener(
          "controllerchange",
          handleControllerChange
        )
      }
      if (
        env.document &&
        typeof env.document.removeEventListener === "function"
      ) {
        env.document.removeEventListener(
          "visibilitychange",
          handleVisibilityChange
        )
      }
    }
  }

  return {
    getState,
    subscribe,
    notifyUpdateReady,
    dismissUpdate,
    applyUpdate,
    checkForUpdate,
    init,
  }
}

export const swUpdateManager = createServiceWorkerUpdateManager()

export const getServiceWorkerUpdateState = () => swUpdateManager.getState()
export const subscribeToServiceWorkerUpdate = listener =>
  swUpdateManager.subscribe(listener)
export const notifyServiceWorkerUpdateReady = registration =>
  swUpdateManager.notifyUpdateReady(registration)
export const dismissServiceWorkerUpdate = () => swUpdateManager.dismissUpdate()
export const applyServiceWorkerUpdate = () => swUpdateManager.applyUpdate()
export const checkForServiceWorkerUpdate = force =>
  swUpdateManager.checkForUpdate(force)
export const initServiceWorkerUpdateMonitor = () => swUpdateManager.init()
