import PropTypes from 'prop-types'
import { useTrip } from '../context/TripProvider'
import { useState } from 'react'
import { mockSettings, setFailMode } from '../mocks/settings'
import { buttonClass, inputClass, tagOptions } from '../utils/helpers'

const currencies = ['L.E.', 'USD', 'EUR']

const selectedTagClass =
  'rounded border border-blue-800 bg-blue-800 px-3 py-1 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'

export default function Toolbar({
  filters,
  onFiltersChange,
  currency,
  onCurrencyChange,
  theme,
  onThemeToggle,
  onSeedData,
}) {
  const { undo, redo, canUndo, canRedo } = useTrip()

  const [failMode, setFailModeState] = useState(mockSettings.failMode)

  const toggleTag = (tag) => {
    const tags = filters.tags.includes(tag)
      ? filters.tags.filter((item) => item !== tag)
      : [...filters.tags, tag]
    onFiltersChange({ ...filters, tags })
  }

  return (
    <section aria-label="Search, filters and preferences" className="mb-4 grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="searchInput" className="sr-only">
          Search activities
        </label>
        <input
          id="searchInput"
          type="search"
          className={`${inputClass} max-w-xs`}
          placeholder="Search activities..."
          value={filters.query}
          onChange={(event) => onFiltersChange({ ...filters, query: event.target.value })}
        />

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {tagOptions.map((tag) => {
            const isSelected = filters.tags.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={isSelected}
                className={isSelected ? selectedTagClass : buttonClass}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            )
          })}
        </div>
        <p className="sr-only" aria-live="polite">
          {filters.query || filters.tags.length > 0
            ? `Filters active. Search: ${filters.query || 'none'}. Categories: ${filters.tags.join(', ') || 'all'}.`
            : 'No activity filters are active.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="currencySelect" className="font-medium">
          Currency
        </label>
        <select
          id="currencySelect"
          className="rounded border border-gray-500 bg-white px-2 py-1 text-gray-900 dark:bg-gray-800 dark:text-gray-100"
          value={currency}
          onChange={(event) => onCurrencyChange(event.target.value)}
        >
          {currencies.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <button type="button" className={buttonClass} onClick={onThemeToggle}>
          {theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        </button>
        {import.meta.env.DEV && (
          <button type="button" className={buttonClass} onClick={onSeedData}>
            Add 500 demo activities
          </button>
        )}

        <label htmlFor="failModeSelect" className="font-medium">
          {' '}
          Simulated server response{' '}
        </label>

        <select
          id="failModeSelect"
          className="rounded border border-gray-500 bg-white px-2 py-1 text-gray-900 dark:bg-gray-800 dark:text-gray-100"
          value={failMode}
          onChange={(event) => {
            setFailModeState(event.target.value)
            setFailMode(event.target.value)
          }}
        >
          <option value="none">Normal</option>
          <option value="500">HTTP 500 error</option>
          <option value="409">HTTP 409 conflict</option>
        </select>

        <button
          type="button"
          className={`${buttonClass} disabled:opacity-50`}
          onClick={undo}
          disabled={!canUndo}
        >
          Undo
        </button>
        <button
          type="button"
          className={`${buttonClass} disabled:opacity-50`}
          onClick={redo}
          disabled={!canRedo}
        >
          Redo
        </button>
      </div>
    </section>
  )
}

Toolbar.propTypes = {
  filters: PropTypes.shape({
    query: PropTypes.string.isRequired,
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  currency: PropTypes.string.isRequired,
  onCurrencyChange: PropTypes.func.isRequired,
  theme: PropTypes.string.isRequired,
  onThemeToggle: PropTypes.func.isRequired,
  onSeedData: PropTypes.func.isRequired,
}
