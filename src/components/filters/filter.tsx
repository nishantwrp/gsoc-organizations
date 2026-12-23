"use client"

import React, { useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faChevronDown,
  faMagnifyingGlass,
  faXmark,
} from "@fortawesome/free-solid-svg-icons"
import type { FilterKey, FilterOption } from "@/types/organization"
import { useExploreState } from "@/context/explore-state"
import { useFilterOptions } from "@/hooks/use-filter-options"
import { FilterModal } from "./filter-modal"

import "./filter.css"

const DEFAULT_OPTIONS_DISPLAYED = 6

interface FilterSectionProps {
  name: FilterKey
  choices: readonly FilterOption[]
  sortBy: "name" | "frequency"
  order?: "asc" | "desc"
  showDivider?: boolean
}

export function FilterSection({
  name,
  choices,
  sortBy,
  order = "asc",
  showDivider = true,
}: FilterSectionProps) {
  const { filters, toggleFilter } = useExploreState()
  const [expanded, setExpanded] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  const selected = filters[name]
  const selectedSet = new Set(selected)
  const selectedCount = selected.length
  const displayName = name.charAt(0).toUpperCase() + name.slice(1)

  const { searchQuery, setSearchQuery, filteredOptions } = useFilterOptions({
    choices,
    selected,
    sortBy,
    order,
  })

  const maxOptionsDisplayed = Math.max(selectedCount, DEFAULT_OPTIONS_DISPLAYED)
  const visibleOptions = filteredOptions.slice(0, maxOptionsDisplayed)
  const displayModalOption = choices.length > visibleOptions.length
  const showSearch = choices.length > DEFAULT_OPTIONS_DISPLAYED

  const handleToggle = (value: string) => {
    toggleFilter(name, value)
  }

  return (
    <section
      className={`filter-section ${
        showDivider ? "filter-section--bordered" : ""
      }`}
    >
      <button
        type="button"
        className="filter-section-header"
        onClick={() => setExpanded(prev => !prev)}
        aria-expanded={expanded}
      >
        <span className="filter-section-title">
          <span>{displayName}</span>
          {selectedCount > 0 && (
            <span className="filter-section-count">{selectedCount}</span>
          )}
        </span>
        <FontAwesomeIcon
          icon={faChevronDown}
          className={`filter-section-chevron ${
            expanded ? "filter-section-chevron--open" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {expanded && (
        <div className="filter-section-body">
          {showSearch && (
            <div className="filter-search-wrap">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="filter-search-icon"
                aria-hidden="true"
              />
              <input
                type="text"
                className="filter-search-input"
                value={searchQuery}
                placeholder={`Search ${name}...`}
                aria-label={`Search ${name}`}
                onChange={event => setSearchQuery(event.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="filter-search-clear"
                  onClick={() => setSearchQuery("")}
                  aria-label={`Clear ${name} search`}
                >
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              )}
            </div>
          )}

          <div className="filter-options-list">
            {visibleOptions.length === 0 ? (
              <div className="filter-no-matches">No matches found</div>
            ) : (
              visibleOptions.map(option => {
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
                      onChange={() => handleToggle(option.name)}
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
              })
            )}
          </div>

          {displayModalOption && (
            <div className="filter-modal">
              <button
                type="button"
                className="filter-view-more-btn"
                onClick={() => setModalOpen(true)}
              >
                View all ({choices.length})
              </button>
              <FilterModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                name={name}
                displayName={displayName}
                choices={choices}
                selected={selected}
                sortBy={sortBy}
                order={order}
                onToggle={handleToggle}
              />
            </div>
          )}
        </div>
      )}
    </section>
  )
}
