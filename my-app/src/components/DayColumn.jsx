import { useMemo } from 'react'
import PropTypes from 'prop-types'
import { useTrip } from '../context/TripProvider'
import { actions } from '../context/tripReducer'
import { buttonClass, filterActivities, formatCurrency, formatDuration, getDayTotals, isOverpacked } from '../utils/helpers'
import ActivityCard from './ActivityCard'
import InlineEditor from './InlineEditor'

export default function DayColumn({

    day,
    filters,
    displayCurrency,
    onAddActivity,
    onOpenActivity,
    onArchiveDay

}) {

    const { trip, dispatch } = useTrip()

    const dayActivities = useMemo(

        () => day.activityIds.map((id) => trip.activities[id]).filter(Boolean),
        [day.activityIds, trip.activities]

    )

    const visibleActivities = useMemo(

        () => filterActivities(dayActivities, filters.query, filters.tags),
        [dayActivities, filters]

    )

    const totals = useMemo(() => getDayTotals(day, trip.activities), [day, trip.activities])
    const overpacked = isOverpacked(totals.duration)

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
            <p className="mt-3 text-gray-600 italic dark:text-gray-300">
            No activities yet. Press Add activity to create one.
            </p>
        )}
        {dayActivities.length > 0 && visibleActivities.length === 0 && (
            <p className="mt-3 text-gray-600 italic dark:text-gray-300">
            No activities match the current filters.
            </p>
        )}
        {visibleActivities.length > 0 && (
            <ul className="mt-3 grid gap-2">
            {visibleActivities.map((activity) => (
                <ActivityCard
                key={activity.id}
                activity={activity}
                displayCurrency={displayCurrency}
                onOpen={onOpenActivity}
                />
            ))}
            </ul>
        )}
        </section>

    )
  
}

DayColumn.propTypes = {

    day: PropTypes.shape({
        id: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired,
        activityIds: PropTypes.arrayOf(PropTypes.string).isRequired,
    }).isRequired,
    filters: PropTypes.shape({
        query: PropTypes.string.isRequired,
        tags: PropTypes.arrayOf(PropTypes.string).isRequired,
    }).isRequired,
    displayCurrency: PropTypes.string.isRequired,
    onAddActivity: PropTypes.func.isRequired,
    onOpenActivity: PropTypes.func.isRequired,
    onArchiveDay: PropTypes.func.isRequired
  
}