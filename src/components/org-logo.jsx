import React, { useState, useRef, useEffect, memo } from "react"
import PropTypes from "prop-types"

import "./org-logo.css"

const getInitials = name => {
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

export const isNeutralLightColor = color => {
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

const OrgLogo = ({
  src,
  name,
  backgroundColor,
  priority = false,
  className = "",
  children,
}) => {
  const [status, setStatus] = useState(src ? "loading" : "error")
  const imgRef = useRef(null)
  const adaptForDarkMode = isNeutralLightColor(backgroundColor)

  useEffect(() => {
    if (!src) {
      setStatus("error")
      return
    }
    const img = imgRef.current
    if (img && img.complete) {
      setStatus(img.naturalWidth > 0 ? "loaded" : "error")
    } else {
      setStatus("loading")
    }
  }, [src])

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
        <img
          key={src}
          ref={imgRef}
          src={src}
          alt={`${name} logo`}
          loading={priority ? "eager" : "lazy"}
          fetchpriority={priority ? "high" : "auto"}
          decoding="async"
          className={`org-logo-img ${
            status === "loaded" ? "org-logo-img--loaded" : ""
          }`}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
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

OrgLogo.propTypes = {
  src: PropTypes.string,
  name: PropTypes.string.isRequired,
  backgroundColor: PropTypes.string,
  priority: PropTypes.bool,
  className: PropTypes.string,
  children: PropTypes.node,
}

export default memo(OrgLogo)
