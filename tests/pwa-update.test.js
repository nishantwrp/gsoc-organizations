import fs from "fs"
import os from "os"
import path from "path"
import vm from "vm"
import { describe, expect, it, vi } from "vitest"

import { createServiceWorkerUpdateManager } from "../src/utils/serviceWorkerUpdate"

const {
  HASH_COMMENT_PREFIX,
  appendContentHashToSw,
  computeSiteContentHash,
} = require("../scripts/sw-content-hash")
const {
  LEGACY_GATSBY_MIGRATION_MARKER,
  LEGACY_GATSBY_MIGRATION_SCRIPT,
  appendLegacyGatsbyMigrationToSw,
} = require("../scripts/postbuild-sw")

const createMockEventTarget = () => {
  const listeners = new Map()
  return {
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set())
      listeners.get(type).add(fn)
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn)
    },
    dispatch(type) {
      listeners.get(type)?.forEach(fn => fn())
    },
  }
}

const createMockEnv = ({
  initialController = null,
  registration = null,
  visibilityState = "visible",
  swUpdated = false,
} = {}) => {
  let nowValue = 100_000
  const swEvents = createMockEventTarget()
  const docEvents = createMockEventTarget()
  const timeouts = []
  const intervals = []

  const swContainer = {
    controller: initialController,
    getRegistration: vi.fn(async () => registration),
    addEventListener: swEvents.addEventListener.bind(swEvents),
    removeEventListener: swEvents.removeEventListener.bind(swEvents),
    _dispatch: swEvents.dispatch.bind(swEvents),
  }

  const doc = {
    visibilityState,
    addEventListener: docEvents.addEventListener.bind(docEvents),
    removeEventListener: docEvents.removeEventListener.bind(docEvents),
    _dispatch: docEvents.dispatch.bind(docEvents),
  }

  const reload = vi.fn()
  const win = { ___swUpdated: swUpdated }

  return {
    env: {
      window: win,
      document: doc,
      navigator: { serviceWorker: swContainer },
      now: () => nowValue,
      setInterval: (fn, ms) => {
        const entry = { fn, ms, cleared: false }
        intervals.push(entry)
        return entry
      },
      clearInterval: entry => {
        if (entry) entry.cleared = true
      },
      setTimeout: (fn, ms) => {
        const entry = { fn, ms, cleared: false }
        timeouts.push(entry)
        return entry
      },
      clearTimeout: entry => {
        if (entry) entry.cleared = true
      },
      reload,
    },
    swContainer,
    doc,
    win,
    reload,
    timeouts,
    intervals,
    advanceNow: ms => {
      nowValue += ms
    },
  }
}

describe("scripts/sw-content-hash", () => {
  it("computes deterministic hash that changes on data-only updates and appends cleanly to sw.js", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gsoc-sw-hash-test-"))
    try {
      fs.writeFileSync(
        path.join(tmpDir, "index.html"),
        "<html><body>v1</body></html>"
      )
      fs.mkdirSync(path.join(tmpDir, "page-data", "index"), { recursive: true })
      fs.writeFileSync(
        path.join(tmpDir, "page-data", "index", "page-data.json"),
        JSON.stringify({ orgs: ["Org A"] })
      )
      fs.writeFileSync(path.join(tmpDir, "sw.js"), "console.log('sw')\n")

      const hash1 = computeSiteContentHash(tmpDir)
      const hash1Repeat = computeSiteContentHash(tmpDir)
      expect(hash1).toBe(hash1Repeat)
      expect(hash1).toMatch(/^[a-f0-9]{64}$/)

      const appended1 = appendContentHashToSw(tmpDir)
      expect(appended1).toBe(hash1)
      expect(fs.readFileSync(path.join(tmpDir, "sw.js"), "utf8")).toContain(
        `${HASH_COMMENT_PREFIX}${hash1}`
      )

      // Data-only change should produce a different hash and replace prior comment without duplicating.
      fs.writeFileSync(
        path.join(tmpDir, "page-data", "index", "page-data.json"),
        JSON.stringify({ orgs: ["Org A", "Org B"] })
      )
      const appended2 = appendContentHashToSw(tmpDir)
      expect(appended2).not.toBe(hash1)

      const swContents = fs.readFileSync(path.join(tmpDir, "sw.js"), "utf8")
      expect(swContents).toContain(`${HASH_COMMENT_PREFIX}${appended2}`)
      expect(swContents.match(/site-content-hash:/g)).toHaveLength(1)
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  it("returns null when sw.js does not exist", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gsoc-sw-missing-"))
    try {
      expect(appendContentHashToSw(tmpDir)).toBeNull()
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true })
    }
  })
})

describe("src/utils/serviceWorkerUpdate", () => {
  it("notifies subscribers when update is ready and hides when dismissed", () => {
    const { env } = createMockEnv()
    const manager = createServiceWorkerUpdateManager(env)
    const listener = vi.fn()
    const unsubscribe = manager.subscribe(listener)

    expect(manager.getState()).toEqual({
      updateReady: false,
      dismissed: false,
      isVisible: false,
    })

    const workerV2 = { state: "installed" }
    manager.notifyUpdateReady({ waiting: workerV2 })

    expect(manager.getState()).toEqual({
      updateReady: true,
      dismissed: false,
      isVisible: true,
    })
    expect(listener).toHaveBeenCalledTimes(1)

    manager.dismissUpdate()
    expect(manager.getState()).toEqual({
      updateReady: true,
      dismissed: true,
      isVisible: false,
    })
    expect(listener).toHaveBeenCalledTimes(2)

    // Duplicate notification for the same worker should not re-open dismissed popup.
    manager.notifyUpdateReady({ active: workerV2 })
    expect(manager.getState().isVisible).toBe(false)
    expect(listener).toHaveBeenCalledTimes(2)

    // A brand-new worker later in the session should show the popup again.
    const workerV3 = { state: "installed" }
    manager.notifyUpdateReady({ waiting: workerV3 })
    expect(manager.getState().isVisible).toBe(true)
    expect(listener).toHaveBeenCalledTimes(3)

    unsubscribe()
  })

  it("does not show popup on initial SW install, but shows on subsequent controllerchange", () => {
    const workerV1 = { id: "v1" }
    const workerV2 = { id: "v2" }
    const { env, swContainer } = createMockEnv({ initialController: null })
    const manager = createServiceWorkerUpdateManager(env)
    const cleanup = manager.init()

    // First install claims client -> controllerchange fires while hadController was false.
    swContainer.controller = workerV1
    swContainer._dispatch("controllerchange")
    expect(manager.getState().isVisible).toBe(false)

    // Later update replaces controller -> popup must appear.
    swContainer.controller = workerV2
    swContainer._dispatch("controllerchange")
    expect(manager.getState().isVisible).toBe(true)

    cleanup()
  })

  it("detects already-waiting worker on init when a controller exists", async () => {
    const workerV1 = { id: "v1" }
    const workerV2 = { id: "v2" }
    const registration = { waiting: workerV2, update: vi.fn() }
    const { env } = createMockEnv({
      initialController: workerV1,
      registration,
    })
    const manager = createServiceWorkerUpdateManager(env)
    const cleanup = manager.init()

    await Promise.resolve()
    expect(manager.getState().isVisible).toBe(true)

    cleanup()
  })

  it("throttles update checks and checks again on visibilitychange after cooldown", async () => {
    const registration = { update: vi.fn(async () => {}) }
    const { env, doc, advanceNow } = createMockEnv({
      initialController: { id: "v1" },
      registration,
    })
    const manager = createServiceWorkerUpdateManager(env, {
      cooldownMs: 60_000,
    })
    const cleanup = manager.init()

    expect(await manager.checkForUpdate()).toBe(true)
    expect(registration.update).toHaveBeenCalledTimes(1)

    // Within cooldown: skipped.
    advanceNow(10_000)
    expect(await manager.checkForUpdate()).toBe(false)
    expect(registration.update).toHaveBeenCalledTimes(1)

    // After cooldown + tab becomes visible: triggers check.
    advanceNow(60_000)
    doc.visibilityState = "visible"
    doc._dispatch("visibilitychange")
    await Promise.resolve()
    await Promise.resolve()
    expect(registration.update).toHaveBeenCalledTimes(2)

    cleanup()
  })

  it("applies update via reload and clears runtime cache when ___swUpdated is unset", () => {
    const controller = { postMessage: vi.fn() }
    const { env, reload } = createMockEnv({
      initialController: controller,
      swUpdated: false,
    })
    const manager = createServiceWorkerUpdateManager(env)
    manager.notifyUpdateReady({ active: controller })
    manager.applyUpdate()

    expect(controller.postMessage).toHaveBeenCalledWith({
      gatsbyApi: "clearPathResources",
    })
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it("sends SKIP_WAITING and reloads on controllerchange when a waiting worker exists", () => {
    const waitingWorker = { postMessage: vi.fn() }
    const { env, swContainer, reload } = createMockEnv({
      initialController: { id: "v1" },
    })
    const manager = createServiceWorkerUpdateManager(env)
    manager.notifyUpdateReady({ waiting: waitingWorker })
    manager.applyUpdate()

    expect(waitingWorker.postMessage).toHaveBeenCalledWith({
      type: "SKIP_WAITING",
    })
    expect(reload).not.toHaveBeenCalled()

    swContainer._dispatch("controllerchange")
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it("handles SSR environment (null env) safely", async () => {
    const manager = createServiceWorkerUpdateManager(null)
    expect(manager.getState().isVisible).toBe(false)
    expect(await manager.checkForUpdate()).toBe(false)
    expect(() => manager.init()).not.toThrow()
    expect(() => manager.applyUpdate()).not.toThrow()
  })

  it("shows update popup immediately when controllerchange occurred before init", () => {
    const { env, win } = createMockEnv({
      initialController: { id: "v2" },
    })
    win.__gsocSwControllerChanged = true

    const manager = createServiceWorkerUpdateManager(env)
    const cleanup = manager.init()

    expect(manager.getState().isVisible).toBe(true)
    expect(win.__gsocSwControllerChanged).toBe(false)

    cleanup()
  })
})

describe("scripts/postbuild-sw legacy Gatsby migration", () => {
  const runMigrationScriptInSwSandbox = ({
    cacheNames = [],
    windowClients = [],
  } = {}) => {
    const listeners = new Map()
    const deletedCaches = []
    const deletedDbs = []
    const skipWaiting = vi.fn()
    const claim = vi.fn(async () => {})
    const matchAll = vi.fn(async () => windowClients)

    const selfMock = {
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, [])
        listeners.get(type).push(fn)
      },
      skipWaiting,
      clients: { claim, matchAll },
    }

    const cachesMock = {
      keys: vi.fn(async () => cacheNames),
      delete: vi.fn(async name => {
        deletedCaches.push(name)
        return true
      }),
    }

    const indexedDBMock = {
      deleteDatabase: vi.fn(name => {
        deletedDbs.push(name)
      }),
    }

    vm.runInNewContext(LEGACY_GATSBY_MIGRATION_SCRIPT, {
      self: selfMock,
      caches: cachesMock,
      indexedDB: indexedDBMock,
      URL,
    })

    const trigger = async (type, event = {}) => {
      const waitPromises = []
      const evt = {
        ...event,
        waitUntil: p => waitPromises.push(Promise.resolve(p)),
      }
      for (const fn of listeners.get(type) || []) {
        fn(evt)
      }
      await Promise.all(waitPromises)
    }

    return {
      trigger,
      skipWaiting,
      claim,
      matchAll,
      deletedCaches,
      deletedDbs,
    }
  }

  it("appends the migration script idempotently to sw.js", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gsoc-sw-mig-test-"))
    try {
      expect(appendLegacyGatsbyMigrationToSw(tmpDir)).toBe(false)

      fs.writeFileSync(path.join(tmpDir, "sw.js"), "console.log('sw')\n")
      expect(appendLegacyGatsbyMigrationToSw(tmpDir)).toBe(true)
      expect(appendLegacyGatsbyMigrationToSw(tmpDir)).toBe(true)

      const contents = fs.readFileSync(path.join(tmpDir, "sw.js"), "utf8")
      expect(contents.split(LEGACY_GATSBY_MIGRATION_MARKER)).toHaveLength(2)
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  it("clears legacy Gatsby caches/IDB and navigates open clients on migration activate", async () => {
    const homeClient = {
      url: "https://www.gsocorganizations.dev/",
      navigate: vi.fn(async () => {}),
    }
    const fallbackClient = {
      url: "https://www.gsocorganizations.dev/offline-plugin-app-shell-fallback/",
      navigate: vi.fn(async () => {}),
    }

    const sandbox = runMigrationScriptInSwSandbox({
      cacheNames: [
        "gatsby-plugin-offline-precache-v2-https://www.gsocorganizations.dev/",
        "gatsby-plugin-offline-runtime-https://www.gsocorganizations.dev/",
        "workbox-precache-v2-https://www.gsocorganizations.dev/",
        "gsoc-pages-cache",
      ],
      windowClients: [homeClient, fallbackClient],
    })

    await sandbox.trigger("activate")

    expect(sandbox.claim).toHaveBeenCalledTimes(1)
    expect(sandbox.deletedCaches).toEqual([
      "gatsby-plugin-offline-precache-v2-https://www.gsocorganizations.dev/",
      "gatsby-plugin-offline-runtime-https://www.gsocorganizations.dev/",
    ])
    expect(sandbox.deletedDbs).toEqual(["keyval-store"])
    expect(homeClient.navigate).toHaveBeenCalledWith(
      "https://www.gsocorganizations.dev/"
    )
    expect(fallbackClient.navigate).toHaveBeenCalledWith(
      "https://www.gsocorganizations.dev/"
    )
  })

  it("does not force-navigate clients on normal Next.js updates without legacy Gatsby caches", async () => {
    const homeClient = {
      url: "https://www.gsocorganizations.dev/",
      navigate: vi.fn(async () => {}),
    }

    const sandbox = runMigrationScriptInSwSandbox({
      cacheNames: [
        "workbox-precache-v2-https://www.gsocorganizations.dev/",
        "gsoc-pages-cache",
      ],
      windowClients: [homeClient],
    })

    await sandbox.trigger("activate")

    expect(sandbox.claim).toHaveBeenCalledTimes(1)
    expect(sandbox.deletedCaches).toEqual([])
    expect(sandbox.deletedDbs).toEqual([])
    expect(homeClient.navigate).not.toHaveBeenCalled()
  })

  it("handles SKIP_WAITING messages cleanly", async () => {
    const sandbox = runMigrationScriptInSwSandbox()
    await sandbox.trigger("message", { data: { type: "SKIP_WAITING" } })
    expect(sandbox.skipWaiting).toHaveBeenCalledTimes(1)
  })
})
