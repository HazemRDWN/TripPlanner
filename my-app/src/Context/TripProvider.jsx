import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import PropTypes from 'prop-types'
import { actions, initialState, tripReducer } from './tripReducer'
import { loadTrip, saveTrip } from '../services/storage'
import { createTrip } from '../utils/helpers'

const saveDelayMs = 300

// eslint-disable-next-line react-refresh/only-export-components
export const TripContext = createContext(null)

export function TripProvider({ children }) {

    const [state, dispatch] = useReducer(tripReducer, initialState)

    useEffect(() => {

        dispatch(actions.hydrate(loadTrip() ?? createTrip()))
        
    }, [])

    useEffect(() => {

        if (!state.isHydrated) return undefined
        const timerId = setTimeout(() => saveTrip(state.present), saveDelayMs)
        return () => clearTimeout(timerId)
    }, [state.present, state.isHydrated])

    const undo = useCallback(() => dispatch(actions.undo()), [])
    const redo = useCallback(() => dispatch(actions.redo()), [])

    const value = useMemo(
        
        () => ({
        trip: state.present,
        isHydrated: state.isHydrated,
        canUndo: state.past.length > 0,
        canRedo: state.future.length > 0,
        dispatch,
        undo,
        redo,
        }),
        [state, undo, redo]

    )

    return <TripContext.Provider value={value}>{children}</TripContext.Provider>

}

TripProvider.propTypes = {

    children: PropTypes.node.isRequired
    
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTrip() {
    const context = useContext(TripContext)
    if (context === null) {
        throw new Error('useTrip must be used inside <TripProvider>')
    }
    return context
}