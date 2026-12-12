import { Profiler, useEffect, useState } from 'react'
import ItineraryBoard from './components/ItineraryBoard'
import ErrorBoundary from './components/ErrorBoundary'
import Header from './components/Header'
import { useTrip } from './context/TripProvider'
import Toast from './components/Toast'
import Toolbar from './components/Toolbar'
import { actions } from './context/tripReducer'
import { loadTheme, saveTheme } from './services/storage'
import { createSeedData, tagOptions } from './utils/helpers'

const readFiltersFromUrl = () => {
  const params = new URLSearchParams(window.location.search)
  return {
    query: params.get('q') ?? '',
    tags: params.getAll('tag').filter((tag) => tagOptions.includes(tag)),
  }
}

export default function App() {
  const { toast, closeToast, dispatch } = useTrip()

  const [filters, setFilters] = useState(readFiltersFromUrl)
  const [currency, setCurrency] = useState('L.E.')
  const [theme, setTheme] = useState(loadTheme)

  const recordRender = (id, phase, actualDuration, baseDuration, startTime, commitTime) => {
    if (!import.meta.env.DEV) return
    const samples = window.__tripPlannerProfile ?? []
    samples.push({ id, phase, actualDuration, baseDuration, startTime, commitTime })
    window.__tripPlannerProfile = samples.slice(-200)
  }

  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.query !== '') params.set('q', filters.query)
    filters.tags.forEach((tag) => params.append('tag', tag))
    const search = params.toString()
    window.history.replaceState(null, '', search ? `?${search}` : window.location.pathname)
  }, [filters])

  useEffect(() => {
    const handlePopState = () => setFilters(readFiltersFromUrl())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    saveTheme(theme)
  }, [theme])

  const seedDemoData = () => dispatch(actions.addSeedData(createSeedData()))

  return (
    <Profiler id="TripPlanner" onRender={recordRender}>
      <ErrorBoundary>
        <main className="min-h-screen bg-white p-4 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
          <h1 className="mb-4 text-2xl font-bold">Trip Itinerary Planner</h1>
          <Header displayCurrency={currency} />
          <Toolbar
            filters={filters}
            onFiltersChange={setFilters}
            currency={currency}
            onCurrencyChange={setCurrency}
            theme={theme}
            onThemeToggle={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
            onSeedData={seedDemoData}
          />
          <ItineraryBoard filters={filters} displayCurrency={currency} />
          {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
        </main>
      </ErrorBoundary>
    </Profiler>
  )
}
