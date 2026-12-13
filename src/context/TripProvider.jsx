import { createContext, useCallback, useContext, useEffect, useReducer, useState } from 'react';
import { createInitialState, tripReducer } from './tripReducer.js';
import { sendMutation } from '../services/api.js';

const TripContext = createContext(null);
const STORAGE_KEY = 'smart-trip-planner-v1';

function buildConflict(error, mutation, days) {
  const dayId = mutation.payload.dayId;
  const localDay = days.find((day) => day.id === dayId);
  const serverDay = error.serverVersion;
  return {
    dayId,
    mutationId: mutation.id,
    mutation,
    localDay,
    serverDay,
    localActivity: mutation.payload.activity,
    serverActivity: error.serverActivity || serverDay?.activities?.find(
      (activity) => activity.id === mutation.payload.activity.id,
    ),
  };
}

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, undefined, createInitialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) dispatch({ type: 'HYDRATE', payload: JSON.parse(saved) });
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        trip: state.trip,
        days: state.days,
        pending: state.pending,
        conflict: state.conflict,
      }));
    }
  }, [state, hydrated]);

  const addActivity = useCallback(async (dayId, activity) => {
    const type = activity.id ? 'UPDATE_ACTIVITY' : 'ADD_ACTIVITY';
    const targetDay = state.days.find((day) => day.id === dayId);
    const previousActivity = targetDay?.activities.find((item) => item.id === activity.id) || null;
    const activityId = activity.id || crypto.randomUUID();
    const optimisticActivity = { ...activity, id: activityId };
    const mutation = {
      id: crypto.randomUUID(),
      type,
      payload: { dayId, activity: optimisticActivity, baseDayVersion: targetDay?.version || 1, baseDaySnapshot: targetDay },
      createdAt: new Date().toISOString(),
    };

    dispatch({ type, payload: { dayId, activity: optimisticActivity } });
    dispatch({ type: 'QUEUE_MUTATION', payload: mutation });

    try {
      await sendMutation(mutation);
      dispatch({ type: 'REMOVE_PENDING', payload: mutation.id });
      return { status: 'synced' };
    } catch (error) {
      if (error.status === 500) {
        dispatch({
          type: 'ROLLBACK_ACTIVITY',
          payload: { dayId, activityId, previousActivity },
        });
        dispatch({ type: 'REMOVE_PENDING', payload: mutation.id });
        throw error;
      }
      if (error.status === 409) {
        dispatch({ type: 'SET_CONFLICT', payload: buildConflict(error, mutation, state.days) });
        return { status: 'conflict' };
      }
      return { status: 'queued' };
    }
  }, [state.days]);

  const syncPending = useCallback(async () => {
    if (!navigator.onLine || state.conflict) return;
    for (const mutation of state.pending) {
      try {
        await sendMutation(mutation);
        dispatch({ type: 'REMOVE_PENDING', payload: mutation.id });
      } catch (error) {
        if (error.status === 409) {
          dispatch({ type: 'SET_CONFLICT', payload: buildConflict(error, mutation, state.days) });
        }
        break;
      }
    }
  }, [state.pending, state.days, state.conflict]);

  const resolveConflict = useCallback(async (choice) => {
    const conflict = state.conflict;
    if (!conflict) return;

    if (choice === 'server') {
      dispatch({ type: 'RESOLVE_CONFLICT', payload: { choice: 'server' } });
      return { status: 'resolved' };
    }

    try {
      await sendMutation({ ...conflict.mutation, resolveConflict: true });
      dispatch({ type: 'RESOLVE_CONFLICT', payload: { choice: 'local' } });
      return { status: 'resolved' };
    } catch (error) {
      return { status: 'error', message: error.message || 'Could not save your version.' };
    }
  }, [state.conflict]);

  useEffect(() => {
    const onOnline = () => syncPending();
    window.addEventListener('online', onOnline);
    const interval = window.setInterval(syncPending, 45000);
    return () => {
      window.removeEventListener('online', onOnline);
      window.clearInterval(interval);
    };
  }, [syncPending]);

  const undo = useCallback(() => dispatch({ type: 'UNDO' }), []);
  const redo = useCallback(() => dispatch({ type: 'REDO' }), []);

  return (
    <TripContext.Provider value={{ state, dispatch, addActivity, undo, redo, syncPending, resolveConflict, hydrated }}>
      {children}
    </TripContext.Provider>
  );
}

export function useTrip() {
  const value = useContext(TripContext);
  if (!value) throw new Error('useTrip must be used inside TripProvider');
  return value;
}
