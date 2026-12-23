"use client"

import React, { memo, useCallback, useEffect, useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowsRotate, faXmark } from "@fortawesome/free-solid-svg-icons"

import "./pwa-update-popup.css"

import {
  applyServiceWorkerUpdate,
  dismissServiceWorkerUpdate,
  getServiceWorkerUpdateState,
  initServiceWorkerUpdateMonitor,
  notifyServiceWorkerUpdateReady,
  subscribeToServiceWorkerUpdate,
} from "@/utils/serviceWorkerUpdate"

interface SwUpdateState {
  isVisible: boolean
}

function PwaUpdatePopupComponent() {
  const [isVisible, setIsVisible] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  useEffect(() => {
    const cleanupMonitor = initServiceWorkerUpdateMonitor()

    const unsubscribe = subscribeToServiceWorkerUpdate(
      (state: SwUpdateState) => {
        setIsVisible(state.isVisible)
        if (!state.isVisible) {
          setIsRefreshing(false)
        }
      }
    )

    // Sync initial state via microtask callback if already visible before mount.
    const initial = getServiceWorkerUpdateState()
    if (initial.isVisible) {
      queueMicrotask(() => setIsVisible(true))
    }

    // Register /sw.js cleanly in production browsers so returning visitors receive update prompts.
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then(registration => {
          const watchInstalling = (installing: ServiceWorker | null) => {
            if (!installing) return
            installing.addEventListener("statechange", () => {
              if (
                installing.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                notifyServiceWorkerUpdateReady(registration)
              }
            })
          }

          if (registration.waiting && navigator.serviceWorker.controller) {
            notifyServiceWorkerUpdateReady(registration)
          }
          if (registration.installing) {
            watchInstalling(registration.installing)
          }
          registration.addEventListener("updatefound", () => {
            watchInstalling(registration.installing)
          })
        })
        .catch(() => {
          // Service worker registration is optional (e.g. private browsing / blocked)
        })
    }

    return () => {
      unsubscribe()
      cleanupMonitor()
    }
  }, [])

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true)
    applyServiceWorkerUpdate()
  }, [])

  const handleDismiss = useCallback(() => {
    dismissServiceWorkerUpdate()
  }, [])

  if (!isVisible) {
    return null
  }

  return (
    <div
      className="pwa-update-popup"
      role="status"
      aria-live="polite"
      aria-label="Website update available"
    >
      <div className="pwa-update-popup-header">
        <span className="pwa-update-popup-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faArrowsRotate} spin={isRefreshing} />
        </span>
        <div className="pwa-update-popup-body">
          <p className="pwa-update-popup-title">Update available</p>
          <p className="pwa-update-popup-message">
            A new version of GSoC Organizations is ready. Refresh to load the
            latest updates.
          </p>
        </div>
        <button
          type="button"
          className="pwa-update-popup-close"
          onClick={handleDismiss}
          aria-label="Dismiss update notification"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </div>
      <div className="pwa-update-popup-actions">
        <button
          type="button"
          className="pwa-update-popup-btn pwa-update-popup-btn-secondary"
          onClick={handleDismiss}
        >
          Later
        </button>
        <button
          type="button"
          className="pwa-update-popup-btn pwa-update-popup-btn-primary"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <FontAwesomeIcon
            icon={faArrowsRotate}
            spin={isRefreshing}
            className="pwa-update-popup-btn-icon"
          />
          <span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
        </button>
      </div>
    </div>
  )
}

export const PwaUpdatePopup = memo(PwaUpdatePopupComponent)
export default PwaUpdatePopup
