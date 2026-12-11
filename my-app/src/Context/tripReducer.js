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