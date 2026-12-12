import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'

export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-[90%] max-w-sm rounded-lg bg-white p-5 text-gray-900 shadow-xl backdrop:bg-black/40 dark:bg-gray-800 dark:text-gray-100"
      aria-labelledby="confirm-dialog-title"
      onClose={onCancel}
    >
      <h2 id="confirm-dialog-title" className="mb-2 text-lg font-bold">
        {title}
      </h2>
      <p className="mb-5 text-gray-700 dark:text-gray-200">{message}</p>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          className="rounded border px-3 py-2"
          onClick={() => dialogRef.current?.close()}
        >
          Cancel
        </button>
        <button
          type="button"
          className="rounded bg-red-700 px-3 py-2 text-white"
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}

ConfirmDialog.propTypes = {
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  confirmLabel: PropTypes.string.isRequired,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
}
