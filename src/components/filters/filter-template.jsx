import React from "react"
import PropTypes from "prop-types"
import Fuse from "fuse.js"

import { addFilter, removeFilter } from "../../store/filters"

class FilterTemplate extends React.Component {
  constructor(props, initialStates) {
    super(props)

    this.state = {
      ...initialStates,
      searchQuery: "",
    }
  }

  getDisplayableName() {
    return this.props.name.charAt(0).toUpperCase() + this.props.name.slice(1)
  }

  getAllOptions() {
    return this.props.choices
  }

  getOptionFromIndex(index) {
    return this.getAllOptions()[index]
  }

  isOptionSelected(option) {
    return this.props.filters.includes(option.name)
  }

  isIndexSelected(index) {
    return this.isOptionSelected(this.getOptionFromIndex(index))
  }

  toggleChecked(index) {
    return () => {
      const option = this.getOptionFromIndex(index).name
      this.isIndexSelected(index)
        ? this.props.removeFilter(option)
        : this.props.addFilter(option)
    }
  }

  getFuseSearch() {
    const options = this.getAllOptions()
    if (this._fuseChoices !== options || !this._fuseInstance) {
      this._fuseChoices = options
      this._fuseInstance = new Fuse(options, {
        threshold: 0.3,
        keys: ["name"],
      })
    }
    return this._fuseInstance
  }

  handleSearchQuery(e, input) {
    const value = input ? input.value : e.target.value
    this.setState(state => {
      return {
        ...state,
        searchQuery: value,
      }
    })
  }

  getOptionIndexes(selected) {
    const indexes = []
    this.getAllOptions().forEach((value, index) => {
      if (this.isOptionSelected(value) === selected) {
        indexes.push(index)
      }
    })
    return indexes
  }

  getSortedOptionIndexes() {
    const sortOrder = this.props.order === "asc" ? 1 : -1

    const allOptions = this.getAllOptions()
    const indexedOptions = allOptions.map((item, idx) => ({ item, idx }))

    indexedOptions.sort((aWrap, bWrap) => {
      const a = aWrap.item
      const b = bWrap.item

      if (this.isOptionSelected(a) ^ this.isOptionSelected(b)) {
        return this.isOptionSelected(a) ? -1 : 1
      }

      if (this.props.sortBy === "name") {
        return (a.name > b.name ? 1 : a.name < b.name ? -1 : 0) * sortOrder
      }

      if (this.props.sortBy === "frequency") {
        return a.frequency === b.frequency
          ? a.name > b.name
            ? 1
            : -1
          : a.frequency > b.frequency
            ? -1
            : 1
      }

      return 0
    })

    return indexedOptions.map(wrap => wrap.idx)
  }

  getCheckboxLabel(index) {
    if (this.props.sortBy === "frequency") {
      return `${this.getAllOptions()[index].name} (${
        this.getAllOptions()[index].frequency
      })`
    }

    return this.getAllOptions()[index].name
  }

  getFilteredOptionsIndexes() {
    let filteredOptionIndexes = this.getSortedOptionIndexes()

    if (this.state.searchQuery !== "") {
      const fuse = this.getFuseSearch()
      filteredOptionIndexes = fuse
        .search(this.state.searchQuery)
        .map(res => res.refIndex)
    }

    return filteredOptionIndexes
  }

  render() {
    return <></>
  }
}

FilterTemplate.propTypes = {
  name: PropTypes.string.isRequired,
  sortBy: PropTypes.oneOf(["name", "frequency"]).isRequired,
  order: PropTypes.oneOf(["asc", "desc"]),
}

FilterTemplate.defaultProps = {
  order: "asc",
}

export const mapStateWithProps = (state, ownProps) => {
  return { filters: state.filters[ownProps.name] }
}

export const mapDispatchWithProps = (dispatch, ownProps) => {
  return {
    addFilter: val => dispatch(addFilter({ val, name: ownProps.name })),
    removeFilter: val => dispatch(removeFilter({ val, name: ownProps.name })),
  }
}

export default FilterTemplate
