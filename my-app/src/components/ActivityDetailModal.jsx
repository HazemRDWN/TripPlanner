import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { buttonClass, dangerButtonClass, inputClass, tagOptions } from '../utils/helpers'
import { validateActivityDraft } from '../utils/validators'

const toDraft = (activity) => ({
  title: activity?.title ?? '',
  notes: activity?.notes ?? '',
  duration: String(activity?.duration ?? 60),
  cost: String(activity?.cost ?? 0),
  tags: activity?.tags ?? [],
})

export default function ActivityDetailModal({ activity = null, onSave, onDelete, onClose }) {
  const dialogRef = useRef(null)
  const [draft, setDraft] = useState(() => toDraft(activity))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const setField = (field, value) => setDraft((current) => ({ ...current, [field]: value }))

  const toggleTag = (tag) =>
    setDraft((current) => ({
      ...current,
      tags: current.tags.includes(tag)
        ? current.tags.filter((item) => item !== tag)
        : [...current.tags, tag],
    }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const foundErrors = validateActivityDraft(draft)
    setErrors(foundErrors)
    if (Object.keys(foundErrors).length > 0) return
    onSave({
      title: draft.title.trim(),
      notes: draft.notes.trim(),
      duration: Number(draft.duration),
      cost: Number(draft.cost),
      tags: draft.tags,
    })
  }

  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-[90%] max-w-md rounded-lg border border-gray-500 bg-white p-4 text-gray-900 backdrop:bg-black/50 dark:bg-gray-800 dark:text-gray-100"
      aria-labelledby="activityModalTitle"
      onClose={onClose}
    >
      <form className="grid gap-2" onSubmit={handleSubmit} noValidate>
        <h2 id="activityModalTitle" className="text-lg font-semibold">
          {activity ? 'Edit activity' : 'Add activity'}
        </h2>

        <label htmlFor="activityTitle" className="font-medium">
          Title
        </label>
        <input
          id="activityTitle"
          className={inputClass}
          value={draft.title}
          onChange={(event) => setField('title', event.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'activityTitleError' : undefined}
        />
        {errors.title && (
          <p
            id="activityTitleError"
            className="text-sm text-red-700 dark:text-red-300"
            role="alert"
          >
            {errors.title}
          </p>
        )}

        <label htmlFor="activityNotes" className="font-medium">
          Notes
        </label>
        <textarea
          id="activityNotes"
          className={inputClass}
          rows={3}
          value={draft.notes}
          onChange={(event) => setField('notes', event.target.value)}
        />

        <label htmlFor="activityDuration" className="font-medium">
          Duration (minutes)
        </label>
        <input
          id="activityDuration"
          className={inputClass}
          type="number"
          min="0"
          step="5"
          value={draft.duration}
          onChange={(event) => setField('duration', event.target.value)}
          aria-invalid={Boolean(errors.duration)}
          aria-describedby={errors.duration ? 'activityDurationError' : undefined}
        />
        {errors.duration && (
          <p
            id="activityDurationError"
            className="text-sm text-red-700 dark:text-red-300"
            role="alert"
          >
            {errors.duration}
          </p>
        )}

        <label htmlFor="activityCost" className="font-medium">
          Estimated cost (L.E.)
        </label>
        <input
          id="activityCost"
          className={inputClass}
          type="number"
          min="0"
          step="0.01"
          value={draft.cost}
          onChange={(event) => setField('cost', event.target.value)}
          aria-invalid={Boolean(errors.cost)}
          aria-describedby={errors.cost ? 'activityCostError' : undefined}
        />
        {errors.cost && (
          <p id="activityCostError" className="text-sm text-red-700 dark:text-red-300" role="alert">
            {errors.cost}
          </p>
        )}

        <fieldset className="rounded border border-gray-400 p-2">
          <legend className="px-1 font-medium">Category tags</legend>
          {tagOptions.map((tag) => (
            <label key={tag} htmlFor={`tag-${tag}`} className="mr-3 inline-flex items-center gap-1">
              <input
                id={`tag-${tag}`}
                type="checkbox"
                checked={draft.tags.includes(tag)}
                onChange={() => toggleTag(tag)}
              />
              {tag}
            </label>
          ))}
        </fieldset>

        <div className="mt-2 flex gap-2">
          <button type="submit" className={buttonClass}>
            Save
          </button>
          <button type="button" className={buttonClass} onClick={onClose}>
            Cancel
          </button>
          {activity && (
            <button
              type="button"
              className={dangerButtonClass}
              onClick={() => onDelete(activity.id)}
            >
              Delete
            </button>
          )}
        </div>
      </form>
    </dialog>
  )
}

ActivityDetailModal.propTypes = {
  activity: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string,
    notes: PropTypes.string,
    duration: PropTypes.number,
    cost: PropTypes.number,
    tags: PropTypes.arrayOf(PropTypes.string),
  }),
  onSave: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}
