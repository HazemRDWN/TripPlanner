const tripKey = 'itinerary.trip.v1'
const queueKey = 'itinerary.queue.v1'
const themeKey = 'itinerary.theme.v1'

const isValidTrip = (value) =>
  Boolean(value) &&
  typeof value === 'object' &&
  Boolean(value.meta) &&
  Array.isArray(value.days) &&
  Boolean(value.activities) &&
  typeof value.activities === 'object'

export const loadTrip = () => {
  try {
    const raw = localStorage.getItem(tripKey)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return isValidTrip(parsed) ? parsed : null
  } catch {
    return null
  }
}

export const saveTrip = (trip) => {
  try {
    localStorage.setItem(tripKey, JSON.stringify(trip))
    return true
  } catch {
    return false
  }
}

export const clearTrip = () => {
  try {
    localStorage.removeItem(tripKey)
  } catch {
    return false
  }
}

export const loadQueue = () => {
  try {
    const raw = localStorage.getItem(queueKey)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const saveQueue = (queue) => {
  try {
    localStorage.setItem(queueKey, JSON.stringify(queue))
    return true
  } catch {
    return false
  }
}

export const loadTheme = () => {
  try {
    return localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export const saveTheme = (theme) => {
  try {
    localStorage.setItem(themeKey, theme)
    return true
  } catch {
    return false
  }
}
