import { useEffect, useRef, useState } from 'react'
import { inputClass } from '../utils/helpers'
import PropTypes from 'prop-types'

export default function InlineEditor({ value, onSave, label }) {

    const [isEditing, setIsEditing] = useState(false)
    const [draft, setDraft] = useState(value)
    const inputRef = useRef(null)

    useEffect(() => {

        if (isEditing && inputRef.current) {

            inputRef.current.focus()
            inputRef.current.select()

        }

    }, [isEditing])

    const startEditing = () => {

        setDraft(value)
        setIsEditing(true)

    }

    const commit = () => {

        const trimmed = draft.trim()
        if (trimmed !== '' && trimmed !== value) onSave(trimmed)
        setIsEditing(false)

    }

    const handleKeyDown = (event) => {

        if (event.key === 'Enter') commit()
        if (event.key === 'Escape') setIsEditing(false)

    }

    if (!isEditing) {

        return (

            <button
                type="button"
                className="rounded text-left text-lg font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-blue-600"
                onClick={startEditing}
                aria-label={`${label}: ${value}. Press to rename`}
            >
                {value}
            </button>
        
        )

    }

    return (

        <input
        ref={inputRef}
        className={inputClass}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        aria-label={label}
        />
    
    )

}

InlineEditor.propTypes = {

    value: PropTypes.string.isRequired,
    onSave: PropTypes.func.isRequired,
    label: PropTypes.string.isRequired

}