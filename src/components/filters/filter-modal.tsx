"use client"

import React, { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faMagnifyingGlass,
  faXmark,
  faCheck,
} from "@fortawesome/free-solid-svg-icons"
import type { FilterKey, FilterOption } from "@/types/organization"
import { useFilterOptions } from "@/hooks/use-filter-options"

import "./filter-modal.css"

interface FilterModalProps {
  open: boolean
  onClose: () => void
  name: FilterKey
  displayName: string
  choices: readonly FilterOption[]
  selected: readonly string[]
  sortBy: "name" | "frequency"
  order?: "asc" | "desc"
  onToggle: (value: string) => void
}

export function FilterModal({
  open,
  onClose,
  name,
  displayName,
  choices,
  selected,
  sortBy,
  order = "asc",
  onToggle,
}: FilterModalProps) {
  const { searchQuery, setSearchQuery, filteredOptions } = useFilterOptions({
    choices,
    selected,
    sortBy,
    order,
  })
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) {
      return
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    searchInputRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchQuery("")
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [open, onClose, setSearchQuery])

  if (!open || typeof document === "undefined") {
    return null
  }

  const handleClose = () => {
    setSearchQuery("")
    onClose()
  }

  const selectedSet = new Set(selected)
  const selectedCount = selected.length

  return createPortal(
    <div
      className="filter-modal-backdrop"
      onClick={handleClose}
      role="presentation"
    >
      <div
        className="filter-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={`Filter by ${displayName}`}
        onClick={event => event.stopPropagation()}
      >
        <div className="filter-modal-header">
          <div className="filter-modal-header-row">
            <span>Filter by {displayName}</span>
            <div className="filter-modal-header-actions">
              {selectedCount > 0 && (
                <span className="filter-modal-selected-pill">
                  {selectedCount} selected
                </span>
              )}
              <button
                type="button"
                className="filter-modal-close-btn"
                onClick={handleClose}
                aria-label={`Close ${displayName} filter modal`}
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
          </div>
        </div>

        <div className="filter-modal-content">
          <div className="filter-modal-search-wrap">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="filter-modal-search-icon"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              className="filter-modal-search-input"
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
              placeholder={`Search all ${name}...`}
              aria-label={`Search all ${name}`}
            />
            {searchQuery && (
              <button
                type="button"
                className="filter-modal-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            )}
          </div>

          {filteredOptions.length === 0 ? (
            <div className="filter-modal-empty">
              No {name} match &ldquo;{searchQuery}&rdquo;
            </div>
          ) : (
            <div className="filter-modal-grid">
              {filteredOptions.map(option => {
                const checked = selectedSet.has(option.name)
                const showCount =
                  typeof option.frequency === "number" && option.frequency > 0

                return (
                  <label
                    key={option.name}
                    className={`filter-option-row ${
                      checked ? "filter-option-row--selected" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="filter-checkbox-native"
                      checked={checked}
                      onChange={() => onToggle(option.name)}
                    />
                    <span className="filter-checkbox-box" aria-hidden="true" />
                    <span className="filter-option-label" title={option.name}>
                      {option.name}
                    </span>
                    {showCount && (
                      <span className="filter-option-freq">
                        {option.frequency}
                      </span>
                    )}
                  </label>
                )
              })}
            </div>
          )}
        </div>

        <div className="filter-modal-actions">
          <button
            type="button"
            className="filter-modal-done-btn"
            onClick={handleClose}
          >
            <FontAwesomeIcon icon={faCheck} />
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
