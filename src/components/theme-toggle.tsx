"use client"

import React, { memo } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faMoon, faSun } from "@fortawesome/free-solid-svg-icons"
import { useTheme } from "@/context/theme"

import "./theme-toggle.css"

interface ThemeToggleProps {
  compact?: boolean
}

function ThemeToggleComponent({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === "dark"

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const { left, top, width, height } =
      event.currentTarget.getBoundingClientRect()
    toggleTheme({ x: left + width / 2, y: top + height / 2 })
  }

  return (
    <button
      type="button"
      className={`theme-toggle-btn ${compact ? "theme-toggle-btn--compact" : ""}`}
      onClick={handleClick}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        <FontAwesomeIcon icon={isDark ? faSun : faMoon} />
      </span>
      {!compact && (
        <span className="theme-toggle-label">{isDark ? "Light" : "Dark"}</span>
      )}
    </button>
  )
}

export const ThemeToggle = memo(ThemeToggleComponent)
export default ThemeToggle
