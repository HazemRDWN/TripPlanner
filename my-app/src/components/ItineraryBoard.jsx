import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { useTrip } from '../context/TripProvider'
import { actions } from '../context/tripReducer'
import { buttonClass, inputClass } from '../utils/helpers'
import ConfirmDialog from './ConfirmDialog'
import DayColumn from './DayColumn'
import PropTypes from 'prop-types'

const ActivityDetailModal = lazy(() => import('./ActivityDetailModal'))
const ConflictModal = lazy(() => import('./ConflictModal'))

export default function ItineraryBoard({ filters, displayCurrency }) {
  const { trip, isHydrated, dispatch, commit, conflict, resolveConflict, undo, redo } = useTrip()
  const [newDayTitle, setNewDayTitle] = useState('')
  const [activityModal, setActivityModal] = useState(null)
  const [confirmTarget, setConfirmTarget] = useState(null)
  const [announcement, setAnnouncement] = useState('')

  const visibleDays = useMemo(
    () => trip.days.filter((day) => !day.archived).sort((a, b) => a.order - b.order),
    [trip.days],
  )

  const editingActivity = activityModal?.activityId
    ? (trip.activities[activityModal.activityId] ?? null)
    : null

  const openAddActivity = useCallback((dayId) => setActivityModal({ dayId, activityId: null }), [])
  const openActivity = useCallback(
    (activityId) => setActivityModal({ dayId: null, activityId }),
    [],
  )
  const requestArchiveDay = useCallback(
    (dayId, name) => setConfirmTarget({ kind: 'day', id: dayId, name }),
    [],
  )

  const handleQuickAdd = useCallback(() => {
    if (!isHydrated) return
    const day = visibleDays[0]
    if (day) {
      openAddActivity(day.id)
      return
    }

    const action = actions.addDay('Unscheduled Ideas')
    dispatch(action)
    setActivityModal({ dayId: action.payload.day.id, activityId: null })
  }, [dispatch, isHydrated, openAddActivity, visibleDays])

  useEffect(() => {
    const isFormTarget = (target) =>
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest('input, textarea, select, [contenteditable="true"]'))

    const handleKeyDown = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || isFormTarget(event.target)) return

      const key = event.key.toLowerCase()
      if (key === 'z' && event.shiftKey) {
        event.preventDefault()
        redo()
      } else if (key === 'z') {
        event.preventDefault()
        undo()
      } else if (key === 'y') {
        event.preventDefault()
        redo()
      } else if (key === 'n') {
        event.preventDefault()
        handleQuickAdd()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleQuickAdd, redo, undo])

  const handleMoveActivity = useCallback(
    (activityId, dayId, index, activityTitle, dayTitle) => {
      commit(actions.moveActivity(activityId, dayId, index))
      setAnnouncement(`${activityTitle} moved to ${dayTitle}.`)
    },
    [commit],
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
      commit(actions.editActivity(activityModal.activityId, fields))
    } else {
      commit(actions.addActivity({ dayId: activityModal.dayId, ...fields }))
    }

    setActivityModal(null)
  }

  const requestDeleteActivity = (activityId) => {
    setConfirmTarget({ kind: 'activity', id: activityId, name: trip.activities[activityId].title })
    setActivityModal(null)
  }

  const handleConfirm = () => {
    if (confirmTarget.kind === 'activity') commit(actions.deleteActivity(confirmTarget.id))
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
          {visibleDays.map((day, dayIndex) => (
            <DayColumn
              key={day.id}
              day={day}
              filters={filters}
              displayCurrency={displayCurrency}
              onAddActivity={openAddActivity}
              onOpenActivity={openActivity}
              onArchiveDay={requestArchiveDay}
              onMoveActivity={handleMoveActivity}
              previousDay={visibleDays[dayIndex - 1] ?? null}
              nextDay={visibleDays[dayIndex + 1] ?? null}
            />
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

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

      {conflict && (
        <Suspense fallback={<p role="status">Loading conflict details...</p>}>
          <ConflictModal
            localActivity={conflict.local}
            serverActivity={conflict.server}
            onKeepMine={() => resolveConflict('mine')}
            onUseServer={() => resolveConflict('server')}
            onClose={() => resolveConflict('later')}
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
  displayCurrency: PropTypes.string.isRequired,
}
