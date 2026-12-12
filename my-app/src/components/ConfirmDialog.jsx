import PropTypes from 'prop-types'

export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
      <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl dark:bg-gray-800">
        <h2 id="confirm-dialog-title" className="mb-2 text-lg font-bold">{title}</h2>
        <p className="mb-5 text-gray-700 dark:text-gray-200">{message}</p>
        <div className="flex justify-end gap-2">
          <button type="button" className="rounded border px-3 py-2" onClick={onCancel}>Cancel</button>
          <button type="button" className="rounded bg-red-600 px-3 py-2 text-white" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}

ConfirmDialog.propTypes = {
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  confirmLabel: PropTypes.string.isRequired,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
}