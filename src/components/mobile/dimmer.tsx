"use client"

import React, { memo } from "react"
import "./dimmer.css"

interface DimmerProps {
  onClick: () => void
  isSidebarVisible: boolean
}

function DimmerComponent({ onClick, isSidebarVisible }: DimmerProps) {
  return (
    <div
      className="mobile-dimmer"
      onClick={onClick}
      style={isSidebarVisible ? undefined : { display: "none" }}
      aria-hidden="true"
    />
  )
}

export const Dimmer = memo(DimmerComponent)
export default Dimmer
