import { memo, useState } from 'react'
import PropTypes from 'prop-types'
import { formatCurrency, formatDuration } from '../utils/helpers'

function ActivityCard({
  activity,
  displayCurrency,
  dayId,
  index,
  dayActivityCount,
  previousDay,
  nextDay,
  onMove,
  onOpen,
  dayTitle,
  ariaPosition,
  ariaSetSize,
  virtualTop,
  virtualHeight,
}) {
  const [isDropTarget, setIsDropTarget] = useState(false)

  const handleDrop = (event) => {
    event.preventDefault()
    const activityId = event.dataTransfer.getData('text/plain')
    const [, sourceDayId, sourceIndexText] = event.dataTransfer
      .getData('application/x-trip-activity')
      .split('\t')
    const sourceIndex = Number(sourceIndexText)
    const targetIndex = sourceDayId === dayId && sourceIndex < index ? index - 1 : index
    if (activityId && activityId !== activity.id) {
      onMove(activityId, dayId, targetIndex, activity.title, dayTitle)
    }
    setIsDropTarget(false)
  }

  const handleDragStart = (event) => {
    event.dataTransfer.setData('text/plain', activity.id)
    event.dataTransfer.setData('application/x-trip-activity', `${activity.id}\t${dayId}\t${index}`)
    event.dataTransfer.effectAllowed = 'move'
  }

  const moveButtonClass =
    'rounded border border-gray-500 px-2 py-1 text-sm hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-blue-600 dark:hover:bg-gray-700'

  return (
    <li
      className="box-border list-none rounded-md border border-gray-300 p-3 dark:border-gray-600"
      style={
        virtualTop === undefined
          ? undefined
          : {
              position: 'absolute',
              top: virtualTop,
              left: 0,
              right: 0,
              height: virtualHeight,
            }
      }
      aria-posinset={ariaPosition}
      aria-setsize={ariaSetSize}
    >
      <button
        type="button"
        className={`w-full text-left focus-visible:outline-2 focus-visible:outline-blue-600 ${
          isDropTarget ? 'rounded bg-blue-50 dark:bg-blue-950' : ''
        }`}
        onClick={() => onOpen(activity.id)}
        draggable
        onDragStart={handleDragStart}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDropTarget(true)
        }}
        onDragLeave={() => setIsDropTarget(false)}
        onDrop={handleDrop}
      >
        <span className="block truncate font-semibold">{activity.title}</span>
        {activity.notes && (
          <span className="mt-1 line-clamp-2 block text-sm text-gray-700 dark:text-gray-300">
            {activity.notes}
          </span>
        )}
        <span className="mt-2 block text-sm text-gray-700 dark:text-gray-300">
          {formatDuration(activity.duration)} · {formatCurrency(activity.cost, displayCurrency)}
        </span>
        {activity.tags.length > 0 && (
          <span className="mt-2 flex flex-wrap gap-1">
            {activity.tags.map((tag) => (
              <span key={tag} className="rounded bg-gray-200 px-2 py-0.5 text-xs dark:bg-gray-700">
                {tag}
              </span>
            ))}
          </span>
        )}
      </button>
      <div className="mt-2 flex gap-1" aria-label={`Move ${activity.title}`}>
        <button
          type="button"
          className={moveButtonClass}
          aria-label={`Move ${activity.title} up`}
          title="Move up"
          disabled={index === 0}
          onClick={() => onMove(activity.id, dayId, index - 1, activity.title, dayTitle)}
        >
          ↑
        </button>
        <button
          type="button"
          className={moveButtonClass}
          aria-label={`Move ${activity.title} down`}
          title="Move down"
          disabled={index >= dayActivityCount - 1}
          onClick={() => onMove(activity.id, dayId, index + 1, activity.title, dayTitle)}
        >
          ↓
        </button>
        <button
          type="button"
          className={moveButtonClass}
          aria-label={`Move ${activity.title} to ${previousDay?.title ?? 'previous day'}`}
          title="Move to previous day"
          disabled={!previousDay}
          onClick={() =>
            onMove(
              activity.id,
              previousDay.id,
              previousDay.activityIds.length,
              activity.title,
              previousDay.title,
            )
          }
        >
          ←
        </button>
        <button
          type="button"
          className={moveButtonClass}
          aria-label={`Move ${activity.title} to ${nextDay?.title ?? 'next day'}`}
          title="Move to next day"
          disabled={!nextDay}
          onClick={() =>
            onMove(
              activity.id,
              nextDay.id,
              nextDay.activityIds.length,
              activity.title,
              nextDay.title,
            )
          }
        >
          →
        </button>
      </div>
    </li>
  )
}

const dayShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  activityIds: PropTypes.arrayOf(PropTypes.string).isRequired,
})

ActivityCard.propTypes = {
  activity: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    notes: PropTypes.string.isRequired,
    duration: PropTypes.number.isRequired,
    cost: PropTypes.number.isRequired,
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
  displayCurrency: PropTypes.string.isRequired,
  dayId: PropTypes.string.isRequired,
  index: PropTypes.number.isRequired,
  dayActivityCount: PropTypes.number.isRequired,
  previousDay: dayShape,
  nextDay: dayShape,
  onMove: PropTypes.func.isRequired,
  onOpen: PropTypes.func.isRequired,
  dayTitle: PropTypes.string.isRequired,
  ariaPosition: PropTypes.number.isRequired,
  ariaSetSize: PropTypes.number.isRequired,
  virtualTop: PropTypes.number,
  virtualHeight: PropTypes.number,
}

const MemoizedActivityCard = memo(ActivityCard)
MemoizedActivityCard.displayName = 'ActivityCard'

export default MemoizedActivityCard
