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
      } ${className}`}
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
