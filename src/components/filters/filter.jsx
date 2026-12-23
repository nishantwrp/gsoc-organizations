import React from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faChevronDown,
  faMagnifyingGlass,
  faXmark,
} from "@fortawesome/free-solid-svg-icons"

import "./filter.css"

import FilterTemplate, {
  mapDispatchWithProps,
  mapStateWithProps,
} from "./filter-template"
import FilterModal from "./filter-modal"

class Filter extends FilterTemplate {
  DEFAULT_OPTIONS_DISPLAYED = 6

  constructor(props) {
    super(props, {
      expanded: true,
    })
  }

  toggleExpanded = () => {
    this.setState(prev => ({ expanded: !prev.expanded }))
  }

  clearSearch = () => {
    this.setState({ searchQuery: "" })
  }

  render() {
    const allOptions = this.getAllOptions()
    const selectedCount = this.getOptionIndexes(true).length
    const filteredIndexes = this.getFilteredOptionsIndexes()

    const maxOptionsDisplayed = Math.max(
      selectedCount,
      this.DEFAULT_OPTIONS_DISPLAYED
    )
    const numOptionsDisplayed = Math.min(
      maxOptionsDisplayed,
      filteredIndexes.length
    )
    const visibleIndexes = filteredIndexes.slice(0, numOptionsDisplayed)
    const displayModalOption = allOptions.length > numOptionsDisplayed
    const showSearch = allOptions.length > this.DEFAULT_OPTIONS_DISPLAYED

    return (
      <section
        className={`filter-section ${
          this.props.showDivider ? "filter-section--bordered" : ""
        }`}
      >
        <button
          type="button"
          className="filter-section-header"
          onClick={this.toggleExpanded}
          aria-expanded={this.state.expanded}
        >
          <span className="filter-section-title">
            <span>{this.getDisplayableName()}</span>
            {selectedCount > 0 && (
              <span className="filter-section-count">{selectedCount}</span>
            )}
          </span>
          <FontAwesomeIcon
            icon={faChevronDown}
            className={`filter-section-chevron ${
              this.state.expanded ? "filter-section-chevron--open" : ""
            }`}
          />
        </button>

        {this.state.expanded && (
          <div className="filter-section-body">
            {showSearch && (
              <div className="filter-search-wrap">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="filter-search-icon"
                />
                <input
                  type="text"
                  className="filter-search-input"
                  value={this.state.searchQuery}
                  placeholder={`Search ${this.props.name}...`}
                  aria-label={`Search ${this.props.name}`}
                  onChange={e => this.handleSearchQuery(e)}
                />
                {this.state.searchQuery && (
                  <button
                    type="button"
                    className="filter-search-clear"
                    onClick={this.clearSearch}
                    aria-label={`Clear ${this.props.name} search`}
                  >
                    <FontAwesomeIcon icon={faXmark} />
                  </button>
                )}
              </div>
            )}

            <div className="filter-options-list">
              {visibleIndexes.length === 0 ? (
                <div className="filter-no-matches">No matches found</div>
              ) : (
                visibleIndexes.map(index => {
                  const option = this.getOptionFromIndex(index)
                  const checked = this.isIndexSelected(index)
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
                        onChange={this.toggleChecked(index)}
                      />
                      <span
                        className="filter-checkbox-box"
                        aria-hidden="true"
                      />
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
              <FilterModal
                name={this.props.name}
                choices={this.props.choices}
                sortBy={this.props.sortBy}
                order={this.props.order}
                trigger={
                  <button type="button" className="filter-view-more-btn">
                    View all ({allOptions.length})
                  </button>
                }
              />
            )}
          </div>
        )}
      </section>
    )
  }
}

Filter.propTypes = {
  ...FilterTemplate.propTypes,
  showDivider: PropTypes.bool,
}

Filter.defaultProps = {
  ...FilterTemplate.defaultProps,
  showDivider: true,
}

export default connect(mapStateWithProps, mapDispatchWithProps)(Filter)
