import React, {
  useMemo,
  useState,
  useCallback,
  useEffect,
  useRef,
  memo,
} from "react"
import debounce from "debounce"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons"

import "./search.css"

import { useAppDispatch, useAppSelector } from "../store"
import { getSearch, setSearch } from "../store/search"
import { EventBus } from "../utils/events"

const Search = () => {
  const search = useAppSelector(getSearch)
  const dispatch = useAppDispatch()
  const [searchText, setSearchText] = useState(search)
  const inputRef = useRef(null)

  const dispatchSetSearch = useCallback(
    value => {
      dispatch(setSearch(value))
    },
    [dispatch]
  )

  const debouncedDispatchSetSearch = useMemo(
    () => debounce(dispatchSetSearch, 180),
    [dispatchSetSearch]
  )

  const handleChange = useCallback(
    ({ target: { value } }) => {
      setSearchText(value)
      debouncedDispatchSetSearch(value)
    },
    [debouncedDispatchSetSearch]
  )

  const handleClear = useCallback(() => {
    setSearchText("")
    debouncedDispatchSetSearch.clear?.()
    dispatch(setSearch(""))
    inputRef.current?.focus()
  }, [debouncedDispatchSetSearch, dispatch])

  useEffect(() => {
    const unsubscribe = EventBus.subscribe("updateSearch", query => {
      setSearchText(query)
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    const handleKeyDown = event => {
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
        placeholder="Search organizations..."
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

export default memo(Search)
