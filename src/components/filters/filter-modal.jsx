import React from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { Modal } from "semantic-ui-react"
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

    return (
      <div className="filter-modal">
        <Modal
          onClose={this.toggleModal(false)}
          onOpen={this.toggleModal(true)}
          open={this.state.open}
          trigger={this.props.trigger}
          size="small"
          role="dialog"
          aria-modal="true"
          aria-label={`Filter by ${this.getDisplayableName()}`}
        >
          <Modal.Header>
            <div className="filter-modal-header-row">
              <span>Filter by {this.getDisplayableName()}</span>
              {selectedCount > 0 && (
                <span className="filter-modal-selected-pill">
                  {selectedCount} selected
                </span>
              )}
            </div>
          </Modal.Header>
          <Modal.Content className="filter-modal-content" scrolling>
            <div className="filter-modal-search-wrap">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="filter-modal-search-icon"
              />
              <input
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
                No {this.props.name} match &ldquo;{this.state.searchQuery}
                &rdquo;
              </div>
            ) : (
              <div className="filter-modal-grid">
                {filteredIndexes.map(index => {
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
                })}
              </div>
            )}
          </Modal.Content>
          <Modal.Actions>
            <button
              type="button"
              className="filter-modal-done-btn"
              onClick={this.toggleModal(false)}
            >
              <FontAwesomeIcon icon={faCheck} />
              <span>Done</span>
            </button>
          </Modal.Actions>
        </Modal>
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
