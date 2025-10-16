import { defineStore } from 'pinia'

interface FilterState {
  dateRange: [Date | null, Date | null]
  searchTerm: string
  selectedSection: string | null
}

export const useFilterStore = defineStore('filter', {
  state: (): FilterState => ({
    dateRange: [null, null],
    searchTerm: '',
    selectedSection: null
  }),

  actions: {
    setDateRange(range: [Date | null, Date | null]) {
      this.dateRange = range
    },

    setSearchTerm(term: string) {
      this.searchTerm = term
    },

    setSelectedSection(section: string | null) {
      this.selectedSection = section
    },

    resetFilters() {
      this.dateRange = [null, null]
      this.searchTerm = ''
      this.selectedSection = null
    }
  },

  getters: {
    hasActiveFilters: (state) => {
      return !!(
        state.dateRange[0] ||
        state.dateRange[1] ||
        state.searchTerm ||
        state.selectedSection
      )
    }
  }
})
