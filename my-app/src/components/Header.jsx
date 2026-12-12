import { useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { useTrip } from '../context/TripProvider'
import { actions } from '../context/tripReducer'
import { formatCurrency, getDayTotals, inputClass } from '../utils/helpers'

function BudgetInput({ budget, onCommit }) {

    const [draft, setDraft] = useState(String(budget))

    const commit = () => {

        const value = Number(draft)
        if (draft.trim() === '' || !Number.isFinite(value) || value < 0) {

            setDraft(String(budget))
            return

        }
        if (value !== budget) onCommit(value)

    }

    return (

        <input
        id="budgetInput"
        type="number"
        min="0"
        step="100"
        className={`${inputClass} w-32`}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
        }}/>

    )

}

BudgetInput.propTypes = {

    budget: PropTypes.number.isRequired,
    onCommit: PropTypes.func.isRequired

}

export default function Header({ displayCurrency }) {

    const { trip, dispatch } = useTrip()
    const budget = trip.meta.budget

    const totals = useMemo(

        () =>
        trip.days
            .filter((day) => !day.archived)
            .reduce(
            (sum, day) => {

                const dayTotals = getDayTotals(day, trip.activities)
                return { count: sum.count + dayTotals.count, cost: sum.cost + dayTotals.cost }

            },
            { count: 0, cost: 0 },
            ),
        [trip.days, trip.activities]
        
    )

    const overBudget = totals.cost > budget
    const overBy = formatCurrency(totals.cost - budget, displayCurrency)

    return (

        <section
        aria-label="Trip summary"
        className="mb-4 grid gap-2 rounded-lg border border-gray-400 p-3 dark:border-gray-600">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>
            <span className="font-medium">Spent:</span> {formatCurrency(totals.cost, displayCurrency)}{' '}
            of {formatCurrency(budget, displayCurrency)}
            </p>
            <p>
            <span className="font-medium">Scheduled activities:</span> {totals.count}
            </p>
            <div className="flex items-center gap-2">

            <label htmlFor="budgetInput" className="font-medium">
                Trip budget (L.E.)
            </label>
            <BudgetInput
                key={budget}
                budget={budget}
                onCommit={(value) => dispatch(actions.setBudget(value))}
            />
            </div>
        </div>

        {overBudget && (
            <p aria-hidden="true" className="font-semibold text-red-700 dark:text-red-300">
            ! Over budget by {overBy}
            </p>
        )}

        <p role="status" className="sr-only">
            {overBudget ? `Warning: trip is over budget by ${overBy}` : ''}
        </p>
        </section>

    )

}

Header.propTypes = {

    displayCurrency: PropTypes.string.isRequired

}