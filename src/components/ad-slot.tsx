"use client"

import React, { useEffect, useRef } from "react"

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

interface AdSlotProps {
  adClient: string
  adSlot: string
  className?: string
}

export function AdSlot({ adClient, adSlot, className = "" }: AdSlotProps) {
  const insRef = useRef<HTMLModElement | null>(null)
  const pushedSlotRef = useRef<string | null>(null)

  useEffect(() => {
    if (!adClient || !adSlot) {
      return
    }

    const slotKey = `${adClient}:${adSlot}`
    const timer = setTimeout(() => {
      const insElement = insRef.current
      if (
        pushedSlotRef.current === slotKey ||
        !insElement ||
        insElement.getAttribute("data-adsbygoogle-status")
      ) {
        return
      }
      pushedSlotRef.current = slotKey
      try {
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
      } catch {
        // Ignore adsense errors in local/blocked environments
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [adClient, adSlot])

  if (!adClient || !adSlot) {
    return null
  }

  return (
    <div className={className}>
      <ins
        ref={insRef}
        key={`${adClient}:${adSlot}`}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={adClient}
        data-ad-slot={adSlot}
        data-ad-format="auto"
        data-full-width-responsive="false"
      />
    </div>
  )
}
