import React from "react"
import { createPortal } from "react-dom"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faMagnifyingGlass,
  faXmark,
  faCheck,
} from "@fortawesome/free-solid-svg-icons"

import "./filter-modal.css"

import FilterTemplate, {
  mapDispatchWithProps,
  mapStateWithProps,
} from "./filter-template"

class FilterModal extends FilterTemplate {
  constructor(props) {
    super(props, {
      open: false,
    })
    this.searchInputRef = React.createRef()
    this.handleKeyDown = this.handleKeyDown.bind(this)
  }

  componentDidUpdate(_prevProps, prevState) {
    if (!prevState.open && this.state.open) {
      if (typeof document !== "undefined") {
        this._prevOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"
      }
      if (typeof window !== "undefined") {
        window.addEventListener("keydown", this.handleKeyDown)
      }
      if (this.searchInputRef.current) {
        this.searchInputRef.current.focus()
      }
    } else if (prevState.open && !this.state.open) {
      this.cleanupModalListeners()
    }
  }

  componentWillUnmount() {
    if (this.state.open) {
      this.cleanupModalListeners()
    }
  }

  cleanupModalListeners() {
    if (typeof document !== "undefined") {
      document.body.style.overflow = this._prevOverflow || ""
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("keydown", this.handleKeyDown)
    }
  }

  handleKeyDown(event) {
    if (event.key === "Escape") {
      this.setState({ searchQuery: "", open: false })
    }
  }

  toggleModal(isOpen) {
    return () => {
      this.setState({
        searchQuery: "",
        open: isOpen,
      })
    }
  }

  clearSearch = () => {
    this.setState({ searchQuery: "" })
  }

  render() {
    const filteredIndexes = this.getFilteredOptionsIndexes()
    const selectedCount = this.getOptionIndexes(true).length
    const displayName = this.getDisplayableName()

    const triggerElement = React.isValidElement(this.props.trigger) ? (
      React.cloneElement(this.props.trigger, {
        onClick: event => {
          if (typeof this.props.trigger.props.onClick === "function") {
            this.props.trigger.props.onClick(event)
          }
          this.setState({ searchQuery: "", open: true })
        },
      })
    ) : (
      <span
        role="button"
        tabIndex={0}
        onClick={this.toggleModal(true)}
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            this.setState({ searchQuery: "", open: true })
          }
        }}
      >
        {this.props.trigger}
      </span>
    )

    const modalPortal =
      this.state.open && typeof document !== "undefined"
        ? createPortal(
            <div
              className="filter-modal-backdrop"
              onClick={this.toggleModal(false)}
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
                        onClick={this.toggleModal(false)}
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
                    />
                    <input
                      ref={this.searchInputRef}
                      type="text"
                      className="filter-modal-search-input"
                      value={this.state.searchQuery}
                      onChange={e => this.handleSearchQuery(e)}
                      placeholder={`Search all ${this.props.name}...`}
                      aria-label={`Search all ${this.props.name}`}
                    />
                    {this.state.searchQuery && (
                      <button
                        type="button"
                        className="filter-modal-search-clear"
                        onClick={this.clearSearch}
                        aria-label="Clear search"
                      >
                        <FontAwesomeIcon icon={faXmark} />
                      </button>
                    )}
                  </div>

                  {filteredIndexes.length === 0 ? (
                    <div className="filter-modal-empty">
                      No {this.props.name} match &ldquo;
                      {this.state.searchQuery}
                      &rdquo;
                    </div>
                  ) : (
                    <div className="filter-modal-grid">
                      {filteredIndexes.map(index => {
                        const option = this.getOptionFromIndex(index)
                        const checked = this.isIndexSelected(index)
                        const showCount =
                          typeof option.frequency === "number" &&
                          option.frequency > 0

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
                              onChange={this.toggleChecked(index)}
                            />
                            <span
                              className="filter-checkbox-box"
                              aria-hidden="true"
                            />
                            <span
                              className="filter-option-label"
                              title={option.name}
                            >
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
                    onClick={this.toggleModal(false)}
                  >
                    <FontAwesomeIcon icon={faCheck} />
                    <span>Done</span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null

    return (
      <div className="filter-modal">
        {triggerElement}
        {modalPortal}
      </div>
    )
  }
}

FilterModal.propTypes = {
  ...FilterTemplate.propTypes,
  trigger: PropTypes.node.isRequired,
}

FilterModal.defaultProps = {
  ...FilterTemplate.defaultProps,
}

export default connect(mapStateWithProps, mapDispatchWithProps)(FilterModal)
