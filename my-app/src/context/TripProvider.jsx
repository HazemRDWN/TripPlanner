import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react'
import PropTypes from 'prop-types'
import { ActionTypes, actions, initialState, tripReducer } from './tripReducer'
import { sendMutation } from '../services/api'
import { loadQueue, loadTrip, saveQueue, saveTrip } from '../services/storage'
import { createTrip } from '../utils/helpers'

const saveDelayMs = 300
const syncIntervalMs = 30000

const buildMutation = (action, previousTrip, nextTrip) => {
  const { type, payload } = action
  switch (type) {
    case ActionTypes.ADD_ACTIVITY:
      return { type: 'add', activity: nextTrip.activities[payload.activity.id] }
    case ActionTypes.EDIT_ACTIVITY:
      return { type: 'edit', activity: nextTrip.activities[payload.activityId] }
    case ActionTypes.MOVE_ACTIVITY:
      return { type: 'move', activity: nextTrip.activities[payload.activityId] }
    case ActionTypes.DELETE_ACTIVITY:
      return { type: 'delete', activity: previousTrip.activities[payload.activityId] }
    default:
      return null
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export const TripContext = createContext(null)

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState)
  const [toast, setToast] = useState(null)
  const [conflict, setConflict] = useState(null)
  const stateRef = useRef(state)
  const isFlushingRef = useRef(false)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    dispatch(actions.hydrate(loadTrip() ?? createTrip()))
  }, [])

  useEffect(() => {
    if (!state.isHydrated) return undefined
    const timerId = setTimeout(() => saveTrip(state.present), saveDelayMs)
    return () => clearTimeout(timerId)
  }, [state.present, state.isHydrated])

  const showToast = useCallback((message, type = 'info') => setToast({ message, type }), [])
  const closeToast = useCallback(() => setToast(null), [])

  const queueMutation = useCallback(
    (mutation) => {
      saveQueue([...loadQueue(), { id: crypto.randomUUID(), mutation }])
      showToast('You are offline. Your change is saved on this device and will sync later.')
    },
    [showToast],
  )

  const dispatchAction = useCallback(
    (action) => {
      const nextState = tripReducer(stateRef.current, action)
      stateRef.current = nextState
      dispatch(action)
      return nextState
    },
    [dispatch],
  )

  const commit = useCallback(
    async (action) => {
      const stateSnapshot = stateRef.current
      const previousTrip = stateSnapshot.present
      const nextState = dispatchAction(action)
      const mutation = buildMutation(action, previousTrip, nextState.present)

      if (mutation === null || nextState.present === previousTrip) return

      const result = await sendMutation(mutation)

      if (result.status === 'error') {
        dispatchAction(actions.rollback(stateSnapshot))
        showToast('Could not save your change, so it was undone.', 'error')
      } else if (result.status === 'conflict') {
        setConflict({ mutation, local: mutation.activity, server: result.serverActivity })
      } else if (result.status === 'offline') {
        queueMutation(mutation)
      }
    },
    [dispatchAction, queueMutation, showToast],
  )

  const resolveConflict = useCallback(
    async (choice) => {
      if (conflict === null) return
      setConflict(null)

      if (choice === 'server') {
        dispatchAction(actions.replaceActivity(conflict.server))
      } else if (choice === 'mine') {
        const forced = { ...conflict.mutation, force: true }
        const result = await sendMutation(forced)
        if (result.status === 'error') showToast('Could not save your version. Try again.', 'error')
        if (result.status === 'offline') queueMutation(forced)
      }
    },
    [conflict, dispatchAction, queueMutation, showToast],
  )

  const flushQueue = useCallback(async () => {
    if (isFlushingRef.current || !navigator.onLine) return
    const queue = loadQueue()
    if (queue.length === 0) return

    isFlushingRef.current = true
    const remaining = []
    let stopped = false

    for (const entry of queue) {
      if (stopped) {
        remaining.push(entry)
      } else {
        const result = await sendMutation(entry.mutation)
        if (result.status === 'conflict') {
          setConflict({
            mutation: entry.mutation,
            local: entry.mutation.activity,
            server: result.serverActivity,
          })
        } else if (result.status !== 'ok') {
          remaining.push(entry)
          stopped = true
        }
      }
    }

    const addedMeanwhile = loadQueue().filter((entry) => !queue.some((old) => old.id === entry.id))
    saveQueue([...remaining, ...addedMeanwhile])
    isFlushingRef.current = false

    const syncedCount = queue.length - remaining.length
    if (syncedCount > 0) showToast(`Synced ${syncedCount} offline change(s).`)
  }, [showToast])

  useEffect(() => {
    if (!state.isHydrated) return undefined
    const initialFlushId = window.setTimeout(flushQueue, 0)
    const handleOnline = () => flushQueue()
    window.addEventListener('online', handleOnline)
    const intervalId = setInterval(flushQueue, syncIntervalMs)
    return () => {
      window.clearTimeout(initialFlushId)
      window.removeEventListener('online', handleOnline)
      clearInterval(intervalId)
    }
  }, [state.isHydrated, flushQueue])

  const undo = useCallback(() => dispatchAction(actions.undo()), [dispatchAction])
  const redo = useCallback(() => dispatchAction(actions.redo()), [dispatchAction])

  const value = useMemo(
    () => ({
      trip: state.present,
      isHydrated: state.isHydrated,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      dispatch: dispatchAction,
      commit,
      undo,
      redo,
      toast,
      showToast,
      closeToast,
      conflict,
      resolveConflict,
    }),
    [
      state,
      dispatchAction,
      commit,
      undo,
      redo,
      toast,
      showToast,
      closeToast,
      conflict,
      resolveConflict,
    ],
  )

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}

TripProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTrip = () => {
  const context = useContext(TripContext)
  if (context === null) {
    throw new Error('useTrip must be used inside <TripProvider>')
  }
  return context
}
