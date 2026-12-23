import React, { memo } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faCode } from "@fortawesome/free-solid-svg-icons"

interface LogoProps {
  size?: number
  color?: string
}

function LogoComponent({ size = 16, color }: LogoProps) {
  const boxSize = Math.round(size * 1.65)
  const logoStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: `${boxSize}px`,
    height: `${boxSize}px`,
    borderRadius: "10px",
    backgroundColor: color ? "transparent" : "var(--accent-primary-soft)",
    border: `1.5px solid ${color || "var(--accent-primary-border)"}`,
    color: color || "var(--accent-primary)",
    fontSize: `${size}px`,
    flexShrink: 0,
  }

  return (
    <span style={logoStyle} aria-hidden="true">
      <FontAwesomeIcon icon={faCode} />
    </span>
  )
}

export const Logo = memo(LogoComponent)
export default Logo
