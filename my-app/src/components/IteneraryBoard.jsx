import { useMemo, useState } from 'react'
import { useTrip } from '../context/TripProvider'
import { actions } from '../context/tripReducer'
import DayColumn from './DayColumn'

const displayCurrency = 'L.E.'

export default function ItineraryBoard() {

    const { trip, isHydrated, dispatch } = useTrip()
    const [newDayTitle, setNewDayTitle] = useState('')

    const visibleDays = useMemo(
        () => trip.days.filter((day) => !day.archived).sort((a, b) => a.order - b.order),
        [trip.days]
    )

    const handleSubmit = (event) => {

        event.preventDefault()
        const title = newDayTitle.trim()
        if (title === '') return
        dispatch(actions.addDay(title))
        setNewDayTitle('')

    }

    if (!isHydrated) {
        
        return (

        <div className="skeleton-board" aria-busy="true" aria-label="Loading your trip">
            <div className="skeleton-column" />
            <div className="skeleton-column" />
            <div className="skeleton-column" />
        </div>

        )

    }

    return (

        <div>
        <form className="add-day-form" onSubmit={handleSubmit}>
            <label htmlFor="newDayTitle">New day name</label>
            <input
            id="newDayTitle"
            value={newDayTitle}
            onChange={(event) => setNewDayTitle(event.target.value)}
            placeholder="e.g. Day 1: Arrival"
            />
            <button type="submit">Add day</button>
        </form>

        {visibleDays.length === 0 ? (
            <p className="empty-state">
            No days yet. Try adding &quot;Unscheduled Ideas&quot; or &quot;Day 1: Arrival&quot;.
            </p>
        ) : (
            <div className="board">
            {visibleDays.map((day) => (
                <DayColumn key={day.id} day={day} displayCurrency={displayCurrency} />
            ))}
            </div>
        )}
        </div>

    )
}