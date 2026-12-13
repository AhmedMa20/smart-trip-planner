import { createId } from '../utils/helpers.js';

export function createInitialState() {
  const now = new Date().toISOString();
  return {
    trip: { title: 'A Weekend in Cairo', destination: 'Cairo, Egypt', startDate: '', budget: 8000 },
    days: [
      { id: createId(), title: 'Unscheduled Ideas', archived: false, version: 1, lastModifiedAt: now, activities: [] },
      { id: createId(), title: 'Day 1 · Arrival', archived: false, version: 1, lastModifiedAt: now, activities: [
        { id: createId(), title: 'Explore the Pyramids', notes: 'Visit the Giza plateau and enjoy the view.', duration: 120, cost: 450, tags: ['Sightseeing'], version: 1, lastModifiedAt: now },
        { id: createId(), title: 'Lunch with a view', notes: 'Try a local restaurant near the plateau.', duration: 75, cost: 350, tags: ['Food'], version: 1, lastModifiedAt: now },
      ] },
      { id: createId(), title: 'Day 2 · Old Cairo', archived: false, version: 1, lastModifiedAt: now, activities: [
        { id: createId(), title: 'Khan el-Khalili', notes: 'Walk through the historic bazaar.', duration: 150, cost: 250, tags: ['Shopping'], version: 1, lastModifiedAt: now },
      ] },
    ],
    pending: [],
    conflict: null,
    past: [],
    future: [],
  };
}

function stamp(item) {
  return { ...item, version: (item.version || 0) + 1, lastModifiedAt: new Date().toISOString() };
}

function withHistory(state, next) {
  return { ...next, past: [...state.past, { trip: state.trip, days: state.days }].slice(-30), future: [] };
}

export function tripReducer(state, action) {
  const now = new Date().toISOString();
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload, past: [], future: [] };
    case 'SET_BUDGET':
      return withHistory(state, { ...state, trip: { ...state.trip, budget: action.payload } });
    case 'ADD_DAY': {
      const day = { id: createId(), title: `Day ${state.days.length}`, archived: false, version: 1, lastModifiedAt: now, activities: [] };
      return withHistory(state, { ...state, days: [...state.days, day] });
    }
    case 'RENAME_DAY':
      return withHistory(state, { ...state, days: state.days.map((d) => d.id === action.payload.dayId ? stamp({ ...d, title: action.payload.title }) : d) });
    case 'ARCHIVE_DAY': {
      const day = state.days.find((d) => d.id === action.payload);
      if (!day) return state;
      const remaining = state.days.filter((d) => d.id !== day.id);
      const unscheduled = remaining.find((d) => d.title === 'Unscheduled Ideas');
      const moved = day.activities;
      const days = unscheduled
        ? remaining.map((d) => d.id === unscheduled.id ? stamp({ ...d, activities: [...d.activities, ...moved] }) : d)
        : [{ id: createId(), title: 'Unscheduled Ideas', archived: false, version: 1, lastModifiedAt: now, activities: moved }, ...remaining];
      return withHistory(state, { ...state, days });
    }
    case 'ADD_ACTIVITY':
    case 'UPDATE_ACTIVITY': {
      const { dayId, activity } = action.payload;
      const days = state.days.map((day) => {
        if (day.id !== dayId) return day;
        const exists = day.activities.some((a) => a.id === activity.id);
        const activities = exists
          ? day.activities.map((a) => a.id === activity.id ? stamp({ ...activity }) : a)
          : [...day.activities, { ...activity, id: activity.id || createId(), version: 1, lastModifiedAt: now }];
        return stamp({ ...day, activities });
      });
      return withHistory(state, { ...state, days });
    }
    case 'DELETE_ACTIVITY':
      return withHistory(state, { ...state, days: state.days.map((d) => d.id === action.payload.dayId ? stamp({ ...d, activities: d.activities.filter((a) => a.id !== action.payload.activityId) }) : d) });
    case 'MOVE_ACTIVITY': {
      const { activityId, fromDayId, toDayId, targetIndex } = action.payload;
      let moving;
      const removed = state.days.map((day) => {
        if (day.id !== fromDayId) return day;
        moving = day.activities.find((a) => a.id === activityId);
        return stamp({ ...day, activities: day.activities.filter((a) => a.id !== activityId) });
      });
      if (!moving) return state;
      const days = removed.map((day) => {
        if (day.id !== toDayId) return day;
        const activities = [...day.activities];
        activities.splice(Math.max(0, Math.min(targetIndex, activities.length)), 0, stamp(moving));
        return stamp({ ...day, activities });
      });
      return withHistory(state, { ...state, days });
    }
    case 'ROLLBACK_ACTIVITY': {
      const { dayId, activityId, previousActivity } = action.payload;
      const days = state.days.map((day) => {
        if (day.id !== dayId) return day;
        const activities = previousActivity
          ? day.activities.map((activity) => activity.id === activityId ? previousActivity : activity)
          : day.activities.filter((activity) => activity.id !== activityId);
        return { ...day, activities };
      });
      return { ...state, days };
    }
    case 'QUEUE_MUTATION':
      return { ...state, pending: [...state.pending, action.payload] };
    case 'REMOVE_PENDING':
      return { ...state, pending: state.pending.filter((item) => item.id !== action.payload) };
    case 'SET_CONFLICT':
      return { ...state, conflict: action.payload };
    case 'RESOLVE_CONFLICT': {
      if (!state.conflict) return state;
      if (action.payload.choice === 'server') {
        const { dayId, serverDay, mutationId } = state.conflict;
        return {
          ...state,
          days: state.days.map((day) => day.id === dayId ? serverDay : day),
          pending: state.pending.filter((item) => item.id !== mutationId),
          conflict: null,
        };
      }
      return {
        ...state,
        pending: state.pending.filter((item) => item.id !== state.conflict.mutationId),
        conflict: null,
      };
    }
    case 'UNDO': {
      if (!state.past.length) return state;
      const previous = state.past[state.past.length - 1];
      return { ...state, ...previous, past: state.past.slice(0, -1), future: [{ trip: state.trip, days: state.days }, ...state.future] };
    }
    case 'REDO': {
      if (!state.future.length) return state;
      const next = state.future[0];
      return { ...state, ...next, past: [...state.past, { trip: state.trip, days: state.days }], future: state.future.slice(1) };
    }
    default:
      return state;
  }
}