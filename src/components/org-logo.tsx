"use client"

import React, { memo, useCallback, useState } from "react"
import "./org-logo.css"

function getInitials(name: string): string {
  if (!name) return "?"
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return name.slice(0, 2).toUpperCase()
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

export function isNeutralLightColor(color?: string): boolean {
  if (!color) return true
  const trimmed = color.trim().toLowerCase()
  if (trimmed === "" || trimmed === "white" || trimmed === "transparent") {
    return true
  }

  let hex = trimmed.startsWith("#") ? trimmed.slice(1) : null
  if (!hex) return false

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map(ch => ch + ch)
      .join("")
  }
  if (hex.length !== 6 || !/^[0-9a-f]{6}$/.test(hex)) {
    return false
  }

  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)

  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  const chroma = Math.max(r, g, b) - Math.min(r, g, b)

  return luminance > 0.85 && chroma < 25
}

interface OrgLogoProps {
  src?: string
  name: string
  backgroundColor?: string
  priority?: boolean
  className?: string
  children?: React.ReactNode
}

function OrgLogoComponent({
  src,
  name,
  backgroundColor,
  priority = false,
  className = "",
  children,
}: OrgLogoProps) {
  const [loadState, setLoadState] = useState<{
    src: string | undefined
    status: "loading" | "loaded" | "error"
  }>({
    src,
    status: src ? "loading" : "error",
  })

  const status =
    loadState.src === src ? loadState.status : src ? "loading" : "error"
  const adaptForDarkMode = isNeutralLightColor(backgroundColor)

  const imgCallbackRef = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img || !src) return
      if (img.complete) {
        setLoadState({
          src,
          status: img.naturalWidth > 0 ? "loaded" : "error",
        })
      }
    },
    [src]
  )

  return (
    <div
      className={`org-logo-stage ${
        status === "loading" ? "org-logo-stage--loading" : ""
      } ${adaptForDarkMode ? "org-logo-stage--adaptive" : ""} ${className}`}
      style={{
        backgroundColor: backgroundColor || "#ffffff",
      }}
    >
      {status !== "error" && src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          ref={imgCallbackRef}
          src={src}
          alt={`${name} logo`}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className={`org-logo-img ${
            status === "loaded" ? "org-logo-img--loaded" : ""
          }`}
          onLoad={() => setLoadState({ src, status: "loaded" })}
          onError={() => setLoadState({ src, status: "error" })}
        />
      ) : (
        <div
          className="org-logo-fallback"
          aria-label={`${name} logo placeholder`}
        >
          {getInitials(name)}
        </div>
      )}
      {children}
    </div>
  )
}

export const OrgLogo = memo(OrgLogoComponent)
export default OrgLogo
