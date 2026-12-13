
import {
  useEffect,
  useMemo,
  useState,
  lazy,
  Suspense,
} from 'react';

import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { Header } from './components/Header.jsx';
import { Toolbar } from './components/Toolbar.jsx';
import { ItineraryBoard } from './components/ItineraryBoard.jsx';
import { ConfirmDialog } from './components/ConfirmDialog.jsx';
import { Toast } from './components/Toast.jsx';
import { useTrip } from './context/TripProvider.jsx';
import { formatCurrency } from './utils/helpers.js';

// Lazy loading for heavy modals
const ActivityDetailModal = lazy(() =>
  import('./components/ActivityDetailModal.jsx').then((module) => ({
    default: module.ActivityDetailModal,
  }))
);

const ConflictModal = lazy(() =>
  import('./components/ConflictModal.jsx').then((module) => ({
    default: module.ConflictModal,
  }))
);

export default function App() {
  const {
    state,
    dispatch,
    addActivity,
    undo,
    redo,
    syncPending,
    resolveConflict,
    hydrated,
  } = useTrip();

  const [modal, setModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState(
    () => localStorage.getItem('stp-theme') || 'light'
  );
  const [currency, setCurrency] = useState(
    () => localStorage.getItem('stp-currency') || 'EGP'
  );
  const [budget, setBudget] = useState(state.trip.budget);
  const [resolvingConflict, setResolvingConflict] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('stp-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('stp-currency', currency);
  }, [currency]);

  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;

      const typing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

      if (typing) return;

      const command = event.ctrlKey || event.metaKey;

      if (command && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        undo();
      } else if (command && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        redo();
      } else if (command && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        setModal({ type: 'activity', dayId: state.days[0]?.id });
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, state.days]);

  const totalCost = useMemo(
    () =>
      state.days.reduce(
        (sum, day) =>
          sum +
          day.activities.reduce(
            (s, activity) => s + Number(activity.cost || 0),
            0
          ),
        0
      ),
    [state.days]
  );

  const totalActivities = useMemo(
    () =>
      state.days.reduce(
        (sum, day) => sum + day.activities.length,
        0
      ),
    [state.days]
  );

  const notify = (message, type = 'success') => {
    setToast({ message, type });
  };

  const saveActivity = async (activity) => {
    try {
      const result = await addActivity(modal?.dayId, activity);

      setModal(null);

      if (result?.status === 'conflict') {
        notify(
          'A version conflict was detected. Choose which copy to keep.',
          'error'
        );
      } else {
        notify(
          result?.status === 'queued'
            ? 'Saved on this device. It will sync when you are online.'
            : 'Activity saved to your itinerary.'
        );
      }
    } catch (error) {
      notify(
        error.message ||
          'The server rejected the change. Your previous data was restored.',
        'error'
      );
    }
  };

  if (!hydrated) {
    return (
      <main className="loading-screen">
        <div className="spinner" />
        <p>Preparing your trip...</p>
      </main>
    );
  }

  return (
    <ErrorBoundary>
      <div className="app-shell">
        <Header
          trip={state.trip}
          totalCost={totalCost}
          budget={budget}
          setBudget={(value) => {
            setBudget(value);
            dispatch({
              type: 'SET_BUDGET',
              payload: Number(value),
            });
          }}
          totalActivities={totalActivities}
          currency={currency}
          onCurrencyChange={setCurrency}
          theme={theme}
          onThemeChange={() =>
            setTheme(theme === 'dark' ? 'light' : 'dark')
          }
          onSync={() =>
            syncPending().then(() =>
              notify('Sync check completed.')
            )
          }
        />

        <Toolbar
          onAdd={() =>
            setModal({
              type: 'activity',
              dayId: state.days[0]?.id,
            })
          }
          onAddDay={() => dispatch({ type: 'ADD_DAY' })}
          onUndo={undo}
          onRedo={redo}
          canUndo={state.past.length > 0}
          canRedo={state.future.length > 0}
        />

        <ItineraryBoard
          days={state.days}
          currency={currency}
          onAddActivity={(dayId) =>
            setModal({ type: 'activity', dayId })
          }
          onEditActivity={(dayId, activity) =>
            setModal({ type: 'activity', dayId, activity })
          }
          onDeleteActivity={(dayId, activityId) =>
            setConfirm({
              title: 'Delete this activity?',
              message:
                'This activity will be removed from your itinerary.',
              onConfirm: () => {
                dispatch({
                  type: 'DELETE_ACTIVITY',
                  payload: { dayId, activityId },
                });
                setConfirm(null);
                notify('Activity deleted.');
              },
            })
          }
          onRenameDay={(dayId, title) =>
            dispatch({
              type: 'RENAME_DAY',
              payload: { dayId, title },
            })
          }
          onArchiveDay={(dayId) =>
            setConfirm({
              title: 'Archive this day?',
              message:
                'Activities in this day will be moved to Unscheduled Ideas.',
              onConfirm: () => {
                dispatch({
                  type: 'ARCHIVE_DAY',
                  payload: dayId,
                });
                setConfirm(null);
                notify('Day archived.');
              },
            })
          }
          onMove={(activityId, fromDayId, toDayId, targetIndex) => {
            dispatch({
              type: 'MOVE_ACTIVITY',
              payload: {
                activityId,
                fromDayId,
                toDayId,
                targetIndex,
              },
            });
            notify('Activity moved.');
          }}
          onError={(message) => notify(message, 'error')}
        />

        <footer className="app-footer">
          <span>Made for thoughtful journeys</span>
          <span>
            {formatCurrency(totalCost, currency)} planned ·{' '}
            {totalActivities} activities
          </span>
        </footer>
      </div>

      <Suspense
        fallback={
          <div className="loading-screen" role="status">
            <div className="spinner" />
            <p>Loading dialog...</p>
          </div>
        }
      >
        {modal?.type === 'activity' && (
          <ActivityDetailModal
            dayId={modal.dayId}
            activity={modal.activity}
            onClose={() => setModal(null)}
            onSave={saveActivity}
          />
        )}

        {state.conflict && (
          <ConflictModal
            conflict={state.conflict}
            busy={resolvingConflict}
            onKeepLocal={async () => {
              setResolvingConflict(true);
              const result = await resolveConflict('local');
              setResolvingConflict(false);

              if (result?.status === 'resolved') {
                notify('Your version was kept and synchronized.');
              } else {
                notify(
                  result?.message || 'Could not resolve the conflict.',
                  'error'
                );
              }
            }}
            onUseServer={async () => {
              setResolvingConflict(true);
              await resolveConflict('server');
              setResolvingConflict(false);
              notify('The server version was applied.');
            }}
          />
        )}
      </Suspense>

      {confirm && (
        <ConfirmDialog
          {...confirm}
          onCancel={() => setConfirm(null)}
        />
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </ErrorBoundary>
  );
}
