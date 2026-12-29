"use client"

import React, { memo, useCallback, useEffect, useRef, useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons"
import { useExploreState } from "@/context/explore-state"

import "./search.css"

function SearchComponent() {
  const { search, setSearch } = useExploreState()
  const [draft, setDraft] = useState<{
    baseSearch: string
    value: string
  } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const searchText =
    draft !== null && draft.baseSearch === search ? draft.value : search

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }
  }, [search])

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [])

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.target.value
      setDraft({ baseSearch: search, value: nextValue })
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      debounceTimerRef.current = setTimeout(() => {
        debounceTimerRef.current = null
        setSearch(nextValue)
        setDraft(null)
      }, 180)
    },
    [search, setSearch]
  )

  const handleClear = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }
    setDraft(null)
    setSearch("")
    inputRef.current?.focus()
  }, [setSearch])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        const tag = document.activeElement?.tagName?.toLowerCase()
        if (tag !== "input" && tag !== "textarea" && tag !== "select") {
          event.preventDefault()
          inputRef.current?.focus()
        }
      } else if (
        event.key === "Escape" &&
        document.activeElement === inputRef.current
      ) {
        inputRef.current?.blur()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  return (
    <div className="search-wrapper">
      <span className="search-icon" aria-hidden="true">
        <FontAwesomeIcon icon={faMagnifyingGlass} />
      </span>
      <input
        ref={inputRef}
        type="text"
        className="search-input"
        value={searchText}
        onChange={handleChange}
        placeholder="Search orgs, tech, or topics..."
        aria-label="Search organizations"
      />
      {searchText ? (
        <button
          type="button"
          className="search-clear-btn"
          onClick={handleClear}
          aria-label="Clear search"
          title="Clear search"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      ) : (
        <kbd className="search-shortcut" aria-hidden="true">
          /
        </kbd>
      )}
    </div>
  )
}

export const Search = memo(SearchComponent)
export default Search
