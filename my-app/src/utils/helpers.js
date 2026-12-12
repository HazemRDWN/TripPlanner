const now = () => new Date().toISOString()

export const tagOptions = ['Transit', 'Food', 'Sightseeing', 'Hotel']

export const createActivity = ({
  id = crypto.randomUUID(),
  dayId,
  title = '',
  notes = '',
  duration = 0,
  cost = 0,
  tags = [],
} = {}) => ({
  id,
  dayId,
  title,
  notes,
  duration,
  cost,
  tags,
  version: 1,
  lastModifiedAt: now(),
})

export const createDay = ({
  id = crypto.randomUUID(),
  title = 'New Day',
  order = 0,
  activityIds = [],
} = {}) => ({
  id,
  title,
  archived: false,
  order,
  activityIds,
  version: 1,
  lastModifiedAt: now(),
})

export const createTrip = () => ({
  meta: { name: 'My Trip', budget: 10000 },
  days: [],
  activities: {},
})

export const createSeedData = (count = 500) => {
  const titles = [
    'Historic district walk',
    'Local market visit',
    'Museum admission',
    'Riverside lunch',
    'Botanical garden',
    'Neighborhood food tour',
    'Train to city center',
    'Viewpoint at sunset',
    'Art gallery visit',
    'Harbor boat tour',
  ]
  const notes = [
    'Check opening times and reserve tickets if needed.',
    'Allow time to explore nearby streets.',
    'Bring water and comfortable shoes.',
    'Confirm transport and accessibility before leaving.',
  ]
  const days = []
  const activities = {}
  const dayCount = Math.ceil(count / 50)

  for (let dayIndex = 0; dayIndex < dayCount; dayIndex += 1) {
    const day = createDay({ title: `Sample Day ${dayIndex + 1}`, order: dayIndex })
    days.push(day)

    const activitiesForDay = Math.min(50, count - dayIndex * 50)
    for (let activityIndex = 0; activityIndex < activitiesForDay; activityIndex += 1) {
      const titleIndex = (dayIndex * 7 + activityIndex) % titles.length
      const activity = createActivity({
        dayId: day.id,
        title: `${titles[titleIndex]} ${activityIndex + 1}`,
        notes: notes[(dayIndex + activityIndex) % notes.length],
        duration: [45, 60, 90, 120][activityIndex % 4],
        cost: 50 + (((dayIndex + 1) * (activityIndex + 3) * 17) % 950),
        tags: [tagOptions[(dayIndex + activityIndex) % tagOptions.length]],
      })
      day.activityIds.push(activity.id)
      activities[activity.id] = activity
    }
  }

  return { days, activities }
}

export const OVERPACKED_MINUTES = 720

export const getDayTotals = (day, activities) => {
  const items = day.activityIds.map((id) => activities[id]).filter(Boolean)
  return {
    count: items.length,
    duration: items.reduce((sum, a) => sum + a.duration, 0),
    cost: items.reduce((sum, a) => sum + a.cost, 0),
  }
}

export const isOverpacked = (durationMinutes) => durationMinutes > OVERPACKED_MINUTES

export const getTripTotals = (trip) => {
  const all = Object.values(trip.activities)
  return {
    count: all.length,
    cost: all.reduce((sum, a) => sum + a.cost, 0),
  }
}

const RATES = { 'L.E.': 1, USD: 0.02, EUR: 0.018 }

export const formatCurrency = (amountInLE, currency = 'L.E.') => {
  const value = amountInLE * (RATES[currency] ?? 1)
  return `${value.toFixed(2)} ${currency}`
}

export const formatDuration = (minutes) => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins}m`
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`
}

export const filterActivities = (activityList, query, selectedTags) => {
  const q = query.trim().toLowerCase()
  return activityList.filter((a) => {
    const matchesQuery =
      q === '' || a.title.toLowerCase().includes(q) || a.notes.toLowerCase().includes(q)
    const matchesTags =
      selectedTags.length === 0 || selectedTags.some((tag) => a.tags.includes(tag))
    return matchesQuery && matchesTags
  })
}

export const buttonClass =
  'rounded border border-gray-500 bg-gray-100 px-3 py-1 text-sm text-gray-900 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600'

export const dangerButtonClass =
  'rounded border border-red-700 bg-gray-100 px-3 py-1 text-sm text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-red-300 dark:bg-gray-700 dark:text-red-300 dark:hover:bg-gray-600'

export const inputClass =
  'w-full rounded border border-gray-500 bg-white px-2 py-1 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
