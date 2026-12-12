import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { useTrip } from '../context/TripProvider'
import { actions } from '../context/tripReducer'
import { buttonClass, inputClass } from '../utils/helpers'
import ConfirmDialog from './ConfirmDialog'
import DayColumn from './DayColumn'
import PropTypes from 'prop-types'

const ActivityDetailModal = lazy(() => import('./ActivityDetailModal'))

export default function ItineraryBoard({ filters, displayCurrency }) {

    const { trip, isHydrated, dispatch } = useTrip()
    const [newDayTitle, setNewDayTitle] = useState('')
    const [activityModal, setActivityModal] = useState(null)
    const [confirmTarget, setConfirmTarget] = useState(null)

    const visibleDays = useMemo(

        () => trip.days.filter((day) => !day.archived).sort((a, b) => a.order - b.order),
        [trip.days]
        
    )

    const editingActivity = activityModal?.activityId
        ? (trip.activities[activityModal.activityId] ?? null)
        : null

    const openAddActivity = useCallback(

        (dayId) => setActivityModal({ dayId, activityId: null }),
        []
        
    )
    const openActivity = useCallback(

        (activityId) => setActivityModal({ dayId: null, activityId }),
        []

    )
    const requestArchiveDay = useCallback(

        (dayId, name) => setConfirmTarget({ kind: 'day', id: dayId, name }),
        []

    )

    const handleAddDay = (event) => {

        event.preventDefault()
        const title = newDayTitle.trim()
        if (title === '') return
        dispatch(actions.addDay(title))
        setNewDayTitle('')

    }

    const handleSaveActivity = (fields) => {

        if (activityModal.activityId) {

            dispatch(actions.editActivity(activityModal.activityId, fields))

        } else {

            dispatch(actions.addActivity({ dayId: activityModal.dayId, ...fields }))

        }

        setActivityModal(null)

    }

    const requestDeleteActivity = (activityId) => {

        setConfirmTarget({ kind: 'activity', id: activityId, name: trip.activities[activityId].title })
        setActivityModal(null)

    }

    const handleConfirm = () => {

        if (confirmTarget.kind === 'activity') dispatch(actions.deleteActivity(confirmTarget.id))
        if (confirmTarget.kind === 'day') dispatch(actions.archiveDay(confirmTarget.id))
        setConfirmTarget(null)

    }

    if (!isHydrated) {

        return (
        <div className="flex gap-4" aria-busy="true" aria-label="Loading your trip">
            <div className="h-48 w-72 animate-pulse rounded-lg bg-gray-300 dark:bg-gray-700" />
            <div className="h-48 w-72 animate-pulse rounded-lg bg-gray-300 dark:bg-gray-700" />
            <div className="h-48 w-72 animate-pulse rounded-lg bg-gray-300 dark:bg-gray-700" />
        </div>
        )

    }

    return (

        <div>
        <form className="mb-4 flex flex-wrap items-center gap-2" onSubmit={handleAddDay}>
            <label htmlFor="newDayTitle" className="font-medium">
            New day name
            </label>
            <input
            id="newDayTitle"
            className={`${inputClass} max-w-xs`}
            value={newDayTitle}
            onChange={(event) => setNewDayTitle(event.target.value)}
            placeholder="e.g. Day 1: Arrival"
            />
            <button type="submit" className={buttonClass}>
            Add day
            </button>
        </form>

        {visibleDays.length === 0 ? (
            <p className="text-gray-600 italic dark:text-gray-300">
            No days yet. Try adding &quot;Unscheduled Ideas&quot; or &quot;Day 1: Arrival&quot;.
            </p>
        ) : (
            <div className="flex items-start gap-4 overflow-x-auto pb-4">
            {visibleDays.map((day) => (
                <DayColumn
                key={day.id}
                day={day}
                filters={filters}
                displayCurrency={displayCurrency}
                onAddActivity={openAddActivity}
                onOpenActivity={openActivity}
                onArchiveDay={requestArchiveDay}
                />
            ))}
            </div>
        )}

        {activityModal && (
            <Suspense fallback={<p role="status">Loading activity editor...</p>}>
            <ActivityDetailModal
                activity={editingActivity}
                onSave={handleSaveActivity}
                onDelete={requestDeleteActivity}
                onClose={() => setActivityModal(null)}
            />
            </Suspense>
        )}

        {confirmTarget && (
            <ConfirmDialog
            title={confirmTarget.kind === 'activity' ? 'Delete activity?' : 'Archive day?'}
            message={
                confirmTarget.kind === 'activity'
                ? `"${confirmTarget.name}" will be permanently removed.`
                : `"${confirmTarget.name}" will be hidden from the board.`
            }
            confirmLabel={confirmTarget.kind === 'activity' ? 'Delete' : 'Archive'}
            onConfirm={handleConfirm}
            onCancel={() => setConfirmTarget(null)}
            />
        )}
        </div>

    )

}

ItineraryBoard.propTypes = {

    filters: PropTypes.shape({
        query: PropTypes.string.isRequired,
        tags: PropTypes.arrayOf(PropTypes.string).isRequired,
    }).isRequired,
    displayCurrency: PropTypes.string.isRequired
  
}