import { createActivity, createDay, createTrip } from '../utils/helpers'

const HISTORY_LIMIT = 50

export const ActionTypes = {

    HYDRATE: 'HYDRATE',
    ADD_DAY: 'ADD_DAY',
    RENAME_DAY: 'RENAME_DAY',
    ARCHIVE_DAY: 'ARCHIVE_DAY',
    ADD_ACTIVITY: 'ADD_ACTIVITY',
    EDIT_ACTIVITY: 'EDIT_ACTIVITY',
    DELETE_ACTIVITY: 'DELETE_ACTIVITY',
    MOVE_ACTIVITY: 'MOVE_ACTIVITY',
    REPLACE_ACTIVITY: 'REPLACE_ACTIVITY',
    SET_BUDGET: 'SET_BUDGET',
    UNDO: 'UNDO',
    REDO: 'REDO',
    ROLLBACK: 'ROLLBACK'

}

export const initialState = {

  past: [],
  present: createTrip(),
  future: [],
  isHydrated: false

}

export const actions = {

    hydrate: (trip) => ({ type: ActionTypes.HYDRATE, payload: { trip } }),
    addDay: (title) => ({ type: ActionTypes.ADD_DAY, payload: { day: createDay({ title }) } }),
    renameDay: (dayId, title) => ({ type: ActionTypes.RENAME_DAY, payload: { dayId, title } }),
    archiveDay: (dayId) => ({ type: ActionTypes.ARCHIVE_DAY, payload: { dayId } }),
    addActivity: (fields) => ({

        type: ActionTypes.ADD_ACTIVITY,
        payload: { activity: createActivity(fields) }

    }),
    editActivity: (activityId, changes) => ({

        type: ActionTypes.EDIT_ACTIVITY,
        payload: { activityId, changes }

    }),
    deleteActivity: (activityId) => ({ type: ActionTypes.DELETE_ACTIVITY, payload: { activityId } }),
    moveActivity: (activityId, toDayId, toIndex) => ({

        type: ActionTypes.MOVE_ACTIVITY,
        payload: { activityId, toDayId, toIndex }

    }),
    replaceActivity: (activity) => ({ type: ActionTypes.REPLACE_ACTIVITY, payload: { activity } }),
    setBudget: (budget) => ({ type: ActionTypes.SET_BUDGET, payload: { budget } }),
    undo: () => ({ type: ActionTypes.UNDO }),
    redo: () => ({ type: ActionTypes.REDO }),
    rollback: (snapshot) => ({ type: ActionTypes.ROLLBACK, payload: { snapshot } })

}

const touch = (item) => ({

  ...item,
  version: item.version + 1,
  lastModifiedAt: new Date().toISOString()

})

const updateDay = (days, dayId, updater) =>
  days.map((day) => (day.id === dayId ? updater(day) : day))

const applyAction = (trip, action) => {
    
    switch (action.type) {

        case ActionTypes.ADD_DAY: {
        const day = { ...action.payload.day, order: trip.days.length }
        return { ...trip, days: [...trip.days, day] }
        
        }

        case ActionTypes.RENAME_DAY: {

        const { dayId, title } = action.payload
        return { ...trip, days: updateDay(trip.days, dayId, (day) => touch({ ...day, title })) }

        }

        case ActionTypes.ARCHIVE_DAY: {

            const { dayId } = action.payload
            return {
                
                ...trip,
                days: updateDay(trip.days, dayId, (day) => touch({ ...day, archived: true })),
            }

        }

        case ActionTypes.ADD_ACTIVITY: {

            const { activity } = action.payload
            if (!trip.days.some((day) => day.id === activity.dayId)) return trip
            return {

                ...trip,
                activities: { ...trip.activities, [activity.id]: activity },
                days: updateDay(trip.days, activity.dayId, (day) =>
                touch({ ...day, activityIds: [...day.activityIds, activity.id] }),
                )

            }

        }

        case ActionTypes.EDIT_ACTIVITY: {

            const { activityId, changes } = action.payload
            const existing = trip.activities[activityId]
            if (!existing) return trip

            const { dayId: ignoredDayId, id: ignoredId, version: ignoredVersion, ...safeChanges } = changes
            void ignoredDayId
            void ignoredId
            void ignoredVersion
            return {

                ...trip,
                activities: { ...trip.activities, [activityId]: touch({ ...existing, ...safeChanges }) }
                
            }

        }

        case ActionTypes.DELETE_ACTIVITY: {

            const { activityId } = action.payload
            const existing = trip.activities[activityId]
            if (!existing) return trip
            const remaining = { ...trip.activities }
            delete remaining[activityId]
            return {

                ...trip,
                activities: remaining,
                days: updateDay(trip.days, existing.dayId, (day) =>
                touch({ ...day, activityIds: day.activityIds.filter((id) => id !== activityId) }))

            }

        }

        case ActionTypes.MOVE_ACTIVITY: {

            const { activityId, toDayId, toIndex } = action.payload
            const existing = trip.activities[activityId]
            if (!existing || !trip.days.some((day) => day.id === toDayId)) return trip

            const fromDayId = existing.dayId
            const days = trip.days.map((day) => {

                let ids = day.activityIds
                if (day.id === fromDayId) ids = ids.filter((id) => id !== activityId)
                if (day.id === toDayId) {
                ids = [...ids]
                const index = Math.min(Math.max(toIndex ?? ids.length, 0), ids.length)
                ids.splice(index, 0, activityId)
                }
                return ids === day.activityIds ? day : touch({ ...day, activityIds: ids })

            })

            return {

                ...trip,
                days,
                activities: {
                ...trip.activities,
                [activityId]: touch({ ...existing, dayId: toDayId }),
                }

            }

        }

        case ActionTypes.REPLACE_ACTIVITY: {

            const { activity } = action.payload
            const existing = trip.activities[activity.id]
            let days = trip.days
            if (existing && existing.dayId !== activity.dayId) {
                days = days.map((day) => {
                if (day.id === existing.dayId) {
                    return { ...day, activityIds: day.activityIds.filter((id) => id !== activity.id) }
                }
                if (day.id === activity.dayId) {
                    return { ...day, activityIds: [...day.activityIds, activity.id] }
                }
                return day
                })
            }
            return { ...trip, days, activities: { ...trip.activities, [activity.id]: activity } }

        }

        case ActionTypes.SET_BUDGET: {
            
            return { ...trip, meta: { ...trip.meta, budget: action.payload.budget } }

        }

        default:
            return trip
        
    }

}

export function tripReducer(state, action) {

    switch (action.type) {

        case ActionTypes.HYDRATE:
            return {
                ...state,
                past: [],
                present: action.payload.trip,
                future: [],
                isHydrated: true
            }

        case ActionTypes.UNDO: {
            if (state.past.length === 0) return state
            const previous = state.past[state.past.length - 1]
            return {
                ...state,
                past: state.past.slice(0, -1),
                present: previous,
                future: [state.present, ...state.future]
            }
        }

        case ActionTypes.REDO: {
            if (state.future.length === 0) return state
            const [next, ...future] = state.future
            return {
                ...state,
                past: [...state.past, state.present].slice(-HISTORY_LIMIT),
                present: next,
                future
            }
        }

        case ActionTypes.ROLLBACK: {
            const nextTrip = action.payload.snapshot
            if (nextTrip === state.present) return state
            return {
                ...state,
                past: [...state.past, state.present].slice(-HISTORY_LIMIT),
                present: nextTrip,
                future: []
            }
        }

        default: {
            const nextTrip = applyAction(state.present, action)
            if (nextTrip === state.present) return state
            return {
                ...state,
                past: [...state.past, state.present].slice(-HISTORY_LIMIT),
                present: nextTrip,
                future: []
            }
        }

    }

}