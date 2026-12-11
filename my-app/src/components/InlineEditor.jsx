import { useEffect, useRef, useState } from 'react'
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
                className="inline-editor-button"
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
        className="inline-editor-input"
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