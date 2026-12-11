import { useMemo } from 'react'
import PropTypes from 'prop-types'
import { useTrip } from '../context/TripProvider'
import { actions } from '../context/tripReducer'
import { formatCurrency, formatDuration, getDayTotals, isOverpacked } from '../utils/helpers'
import InlineEditor from './InlineEditor'

export default function DayColumn({ day, displayCurrency }) {

    const { trip, dispatch } = useTrip()

    const totals = useMemo(() => getDayTotals(day, trip.activities), [day, trip.activities])
    const overpacked = isOverpacked(totals.duration)

    return (

        <section className="day-column" aria-label={day.title}>
        <header className="day-header">

            <InlineEditor
            value={day.title}
            label="Day name"
            onSave={(title) => dispatch(actions.renameDay(day.id, title))}
            />
            <p className="day-totals">
            {totals.count} activities · {formatDuration(totals.duration)} ·{' '}
            {formatCurrency(totals.cost, displayCurrency)}
            </p>
            {overpacked && (
            <p className="overpacked-warning" role="status">
                <span aria-hidden="true"> ! </span>Overpacked Day: over 12 hours scheduled
            </p>
            )}

            <button
            type="button"
            className="archive-button"
            onClick={() => dispatch(actions.archiveDay(day.id))}
            aria-label={`Archive ${day.title}`}
            >
            Archive
            </button>

        </header>

        {day.activityIds.length === 0 && (<p className="empty-state">No activities yet. Add your first one.</p>)}

        </section>

    )

}

DayColumn.propTypes = {

  day: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    activityIds: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
  displayCurrency: PropTypes.string.isRequired
  
}