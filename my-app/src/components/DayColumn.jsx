import { useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { useTrip } from '../context/TripProvider'
import { actions } from '../context/tripReducer'
import {
  buttonClass,
  filterActivities,
  formatCurrency,
  formatDuration,
  getDayTotals,
  isOverpacked,
} from '../utils/helpers'
import ActivityCard from './ActivityCard'
import InlineEditor from './InlineEditor'

// A focusable scroll region is needed to reach virtualized cards with a keyboard.
/* eslint-disable jsx-a11y/no-noninteractive-tabindex */
const virtualizationThreshold = 30
const rowHeight = 176
const viewportHeight = 528
const overscan = 3

export default function DayColumn({
  day,
  filters,
  displayCurrency,
  onAddActivity,
  onOpenActivity,
  onArchiveDay,
  onMoveActivity,
  previousDay,
  nextDay,
}) {
  const { trip, dispatch } = useTrip()
  const [scrollTop, setScrollTop] = useState(0)
  const [isEndDropTarget, setIsEndDropTarget] = useState(false)

  const dayActivities = useMemo(
    () => day.activityIds.map((id) => trip.activities[id]).filter(Boolean),
    [day.activityIds, trip.activities],
  )

  const visibleActivities = useMemo(
    () => filterActivities(dayActivities, filters.query, filters.tags),
    [dayActivities, filters.query, filters.tags],
  )

  const totals = useMemo(() => getDayTotals(day, trip.activities), [day, trip.activities])
  const overpacked = isOverpacked(totals.duration)
  const isVirtualized = dayActivities.length > virtualizationThreshold
  const firstVisibleIndex = isVirtualized
    ? visibleActivities.length === 0
      ? 0
      : Math.min(
          visibleActivities.length - 1,
          Math.max(0, Math.floor(scrollTop / rowHeight) - overscan),
        )
    : 0
  const lastVisibleIndex = isVirtualized
    ? Math.min(
        visibleActivities.length,
        Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan,
      )
    : visibleActivities.length
  const renderedActivities = visibleActivities.slice(firstVisibleIndex, lastVisibleIndex)

  const handleDrop = (event, index = day.activityIds.length) => {
    event.preventDefault()
    const activityId = event.dataTransfer.getData('text/plain')
    const activity = trip.activities[activityId]
    if (activityId && activity) {
      onMoveActivity(activityId, day.id, index, activity.title, day.title)
    }
    setIsEndDropTarget(false)
  }

  const handleEndDragOver = (event) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setIsEndDropTarget(true)
  }

  return (
    <section
      className="w-72 shrink-0 rounded-lg border border-gray-400 p-3 dark:border-gray-600"
      aria-label={day.title}
    >
      <header>
        <InlineEditor
          value={day.title}
          label="Day name"
          onSave={(title) => dispatch(actions.renameDay(day.id, title))}
        />
        <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
          {totals.count} activities · {formatDuration(totals.duration)} ·{' '}
          {formatCurrency(totals.cost, displayCurrency)}
        </p>
        {overpacked && (
          <p className="mt-1 font-semibold text-red-700 dark:text-red-300" role="status">
            <span aria-hidden="true">⚠ </span>Overpacked Day: over 12 hours scheduled
          </p>
        )}
        <div className="mt-2 flex gap-2">
          <button type="button" className={buttonClass} onClick={() => onAddActivity(day.id)}>
            Add activity
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => onArchiveDay(day.id, day.title)}
            aria-label={`Archive ${day.title}`}
          >
            Archive
          </button>
        </div>
      </header>

      {dayActivities.length === 0 && (
        <button
          type="button"
          className={`mt-3 w-full rounded border border-dashed p-3 text-left text-gray-700 dark:text-gray-200 ${
            isEndDropTarget ? 'border-blue-700 bg-blue-50 dark:bg-blue-950' : 'border-gray-500'
          }`}
          onClick={() => onAddActivity(day.id)}
          onDragOver={handleEndDragOver}
          onDragLeave={() => setIsEndDropTarget(false)}
          onDrop={(event) => handleDrop(event, 0)}
        >
          Add activity or drop one here
        </button>
      )}
      {dayActivities.length > 0 && visibleActivities.length === 0 && (
        <p className="mt-3 text-gray-600 italic dark:text-gray-300">
          No activities match the current filters.
        </p>
      )}
      {visibleActivities.length > 0 && (
        <div
          className={isVirtualized ? 'mt-3 overflow-y-auto' : 'mt-3'}
          style={isVirtualized ? { height: viewportHeight } : undefined}
          role={isVirtualized ? 'region' : undefined}
          aria-label={isVirtualized ? `Scrollable activity list for ${day.title}` : undefined}
          tabIndex={isVirtualized ? 0 : undefined}
          onScroll={
            isVirtualized ? (event) => setScrollTop(event.currentTarget.scrollTop) : undefined
          }
        >
          <ul
            className="grid gap-2"
            aria-label={`Activities for ${day.title}`}
            style={
              isVirtualized
                ? { height: visibleActivities.length * rowHeight, position: 'relative' }
                : undefined
            }
          >
            {renderedActivities.map((activity, renderedIndex) => {
              const filteredIndex = firstVisibleIndex + renderedIndex
              const activityIndex = day.activityIds.indexOf(activity.id)

              return (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  displayCurrency={displayCurrency}
                  dayId={day.id}
                  index={activityIndex}
                  dayActivityCount={day.activityIds.length}
                  previousDay={previousDay}
                  nextDay={nextDay}
                  onMove={onMoveActivity}
                  onOpen={onOpenActivity}
                  dayTitle={day.title}
                  ariaPosition={filteredIndex + 1}
                  ariaSetSize={visibleActivities.length}
                  virtualTop={isVirtualized ? filteredIndex * rowHeight : undefined}
                  virtualHeight={isVirtualized ? rowHeight - 8 : undefined}
                />
              )
            })}
          </ul>
        </div>
      )}
      {dayActivities.length > 0 && (
        <button
          type="button"
          className={`mt-3 w-full rounded border border-dashed p-2 text-sm text-gray-700 dark:text-gray-200 ${
            isEndDropTarget ? 'border-blue-700 bg-blue-50 dark:bg-blue-950' : 'border-gray-500'
          }`}
          onClick={() => onAddActivity(day.id)}
          onDragOver={handleEndDragOver}
          onDragLeave={() => setIsEndDropTarget(false)}
          onDrop={(event) => handleDrop(event)}
        >
          Add activity or drop at end
        </button>
      )}
    </section>
  )
}

const dayShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  activityIds: PropTypes.arrayOf(PropTypes.string).isRequired,
})

DayColumn.propTypes = {
  day: dayShape.isRequired,
  filters: PropTypes.shape({
    query: PropTypes.string.isRequired,
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
  displayCurrency: PropTypes.string.isRequired,
  onAddActivity: PropTypes.func.isRequired,
  onOpenActivity: PropTypes.func.isRequired,
  onArchiveDay: PropTypes.func.isRequired,
  onMoveActivity: PropTypes.func.isRequired,
  previousDay: dayShape,
  nextDay: dayShape,
}
