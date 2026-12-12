import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { useTrip } from '../context/TripProvider'
import { buttonClass, formatCurrency, formatDuration } from '../utils/helpers'

export default function ConflictModal({ localActivity, serverActivity, onKeepMine, onUseServer, onClose }) {

    const dialogRef = useRef(null)
    const { trip } = useTrip()

    useEffect(() => {

        const dialog = dialogRef.current
        if (dialog && !dialog.open) dialog.showModal()
            
    }, [])

    const dayTitle = (dayId) => trip.days.find((day) => day.id === dayId)?.title ?? 'Unknown day'

    const fieldRows = [

        { key: 'title', label: 'Title', format: (value) => value || '(empty)' },
        { key: 'notes', label: 'Notes', format: (value) => value || '(empty)' },
        { key: 'duration', label: 'Duration', format: formatDuration },
        { key: 'cost', label: 'Cost', format: (value) => formatCurrency(value, 'L.E.') },
        { key: 'tags', label: 'Tags', format: (value) => (value.length > 0 ? value.join(', ') : 'None') },
        { key: 'dayId', label: 'Day', format: dayTitle }

    ]

    const rows = fieldRows.map((row) => ({

        ...row,
        differs: JSON.stringify(localActivity[row.key]) !== JSON.stringify(serverActivity[row.key])
        
    }))
    const hasDifferences = rows.some((row) => row.differs)

    return (

        <dialog
        ref={dialogRef}
        className="m-auto w-[95%] max-w-2xl rounded-lg border border-gray-500 bg-white p-4 text-gray-900 backdrop:bg-black/50 dark:bg-gray-800 dark:text-gray-100"
        aria-labelledby="conflictTitle"
        aria-describedby="conflictDescription"
        onClose={onClose}
        >
        <h2 id="conflictTitle" className="text-lg font-semibold">
            Sync conflict
        </h2>
        <p id="conflictDescription" className="mt-1">
            This activity was changed on the server while you were editing it. Choose which version to
            keep.
        </p>

        {!hasDifferences && (
            <p className="mt-2 italic">Only the version numbers differ; the content is the same.</p>
        )}

        <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left">
            <caption className="sr-only">Comparison of your version and the server version</caption>
            <thead>
                <tr>
                <th scope="col" className="border-b border-gray-400 p-2">
                    Field
                </th>
                <th scope="col" className="border-b border-gray-400 p-2">
                    My version
                </th>
                <th scope="col" className="border-b border-gray-400 p-2">
                    Server version
                </th>
                </tr>
            </thead>
            <tbody>
                {rows.map((row) => (
                <tr key={row.key} className={row.differs ? 'bg-amber-100 dark:bg-amber-950' : ''}>
                    <th scope="row" className="border-b border-gray-300 p-2 font-medium">
                    {row.label}
                    {row.differs && (
                        <span className="ml-2 rounded bg-amber-300 px-1 text-xs font-semibold text-amber-950">
                        Differs
                        </span>
                    )}
                    </th>
                    <td className="border-b border-gray-300 p-2">{row.format(localActivity[row.key])}</td>
                    <td className="border-b border-gray-300 p-2">{row.format(serverActivity[row.key])}</td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={buttonClass} onClick={onKeepMine}>
            Keep My Version
            </button>
            <button type="button" className={buttonClass} onClick={onUseServer}>
            Use Server Version
            </button>
            <button type="button" className={buttonClass} onClick={onClose}>
            Decide later
            </button>
        </div>
        </dialog>

    )

}

const activityShape = PropTypes.shape({

    id: PropTypes.string.isRequired,
    dayId: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    notes: PropTypes.string.isRequired,
    duration: PropTypes.number.isRequired,
    cost: PropTypes.number.isRequired,
    tags: PropTypes.arrayOf(PropTypes.string).isRequired

})

ConflictModal.propTypes = {

    localActivity: activityShape.isRequired,
    serverActivity: activityShape.isRequired,
    onKeepMine: PropTypes.func.isRequired,
    onUseServer: PropTypes.func.isRequired,
    onClose: PropTypes.func.isRequired

}