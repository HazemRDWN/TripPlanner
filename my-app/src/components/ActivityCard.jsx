import PropTypes from 'prop-types'
import { formatCurrency, formatDuration } from '../utils/helpers'

export default function ActivityCard({ activity, displayCurrency, onOpen }) {
  return (
    <li className="rounded-md border border-gray-300 p-3 dark:border-gray-600">
      <button
        type="button"
        className="w-full text-left focus-visible:outline-2 focus-visible:outline-blue-600"
        onClick={() => onOpen(activity.id)}
        aria-label={`Edit ${activity.title}`}
      >
        <span className="block font-semibold">{activity.title}</span>
        {activity.notes && (
          <span className="mt-1 block text-sm text-gray-700 dark:text-gray-300">
            {activity.notes}
          </span>
        )}
        <span className="mt-2 block text-sm text-gray-700 dark:text-gray-300">
          {formatDuration(activity.duration)} · {formatCurrency(activity.cost, displayCurrency)}
        </span>
        {activity.tags.length > 0 && (
          <span className="mt-2 flex flex-wrap gap-1">
            {activity.tags.map((tag) => (
              <span
                key={tag}
                className="rounded bg-gray-200 px-2 py-0.5 text-xs dark:bg-gray-700"
              >
                {tag}
              </span>
            ))}
          </span>
        )}
      </button>
    </li>
  )
}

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
  onOpen: PropTypes.func.isRequired,
}