import { useCallback, useEffect, useState } from 'react'
import ItineraryBoard from './components/ItineraryBoard'
import Toast from './components/Toast'
import Toolbar from './components/Toolbar'
import { tagOptions } from './utils/helpers'

const readFiltersFromUrl = () => {

  const params = new URLSearchParams(window.location.search)
  return {

    query: params.get('q') ?? '',
    tags: params.getAll('tag').filter((tag) => tagOptions.includes(tag))
    
  }

}

export default function App() {

  const [filters, setFilters] = useState(readFiltersFromUrl)
  const [currency, setCurrency] = useState('L.E.')
  const [theme, setTheme] = useState('light')
  const [toast, setToast] = useState(null) // { message, type } or null

  const closeToast = useCallback(() => setToast(null), [])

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

  }, [theme])

  return (

    <main className="min-h-screen bg-white p-4 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <h1 className="mb-4 text-2xl font-bold">Trip Itinerary Planner</h1>
      <Toolbar
        filters={filters}
        onFiltersChange={setFilters}
        currency={currency}
        onCurrencyChange={setCurrency}
        theme={theme}
        onThemeToggle={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
      />
      <ItineraryBoard filters={filters} displayCurrency={currency} />
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
    </main>

  )
}