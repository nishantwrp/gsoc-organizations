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
  const pushedRef = useRef(false)

  useEffect(() => {
    if (pushedRef.current || !adClient || !adSlot) {
      return
    }
    pushedRef.current = true
    const timer = setTimeout(() => {
      try {
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
      } catch {
        // Ignore adsense errors in local/blocked environments
      }
    }, 1500)
    return () => clearTimeout(timer)
  }, [adClient, adSlot])

  if (!adClient || !adSlot) {
    return null
  }

  return (
    <div className={className}>
      <ins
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
