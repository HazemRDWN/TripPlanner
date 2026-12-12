import { useEffect } from 'react'
import PropTypes from 'prop-types'

const autoDismissMs = 5000

export default function Toast({ message, type = 'info', onClose }) {

    useEffect(() => {

        const timerId = setTimeout(onClose, autoDismissMs)
        return () => clearTimeout(timerId)
        
  }, [message, onClose])

  const isError = type === 'error'

  return (

    <div
      role={isError ? 'alert' : 'status'}
      className={`fixed right-4 bottom-4 z-50 flex max-w-sm items-start gap-3 rounded-lg border p-3 shadow-lg ${
        isError
          ? 'border-red-700 bg-red-50 text-red-900 dark:border-red-300 dark:bg-red-950 dark:text-red-100'
          : 'border-gray-500 bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100'
      }`}
    >
      <p>{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="rounded px-1 font-bold focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        <span aria-hidden="true">X</span>
      </button>
    </div>
    
  )
}

Toast.propTypes = {

    message: PropTypes.string.isRequired,
    type: PropTypes.oneOf(['info', 'error']),
    onClose: PropTypes.func.isRequired
  
}