
import { useEffect, useMemo, useState } from 'react';
import { DayColumn } from './DayColumn.jsx';

export function ItineraryBoard(props) {
  const [filters, setFilters] = useState({
    query: new URLSearchParams(location.search).get('q') || '',
    tag: new URLSearchParams(location.search).get('tag') || '',
  });

  useEffect(() => {
    const sync = () => {
      setFilters({
        query: new URLSearchParams(location.search).get('q') || '',
        tag: new URLSearchParams(location.search).get('tag') || '',
      });
    };

    window.addEventListener('popstate', sync);
    window.addEventListener('trip-filters-change', sync);

    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('trip-filters-change', sync);
    };
  }, []);

  const visibleDays = useMemo(
    () => props.days.filter((day) => !day.archived),
    [props.days]
  );

  return (
    <main className="board-wrap">
      <div className="board-intro">
        <div>
          <h3>Your itinerary board</h3>
          <p>
            Drag activities between days or use the keyboard-accessible
            move controls.
          </p>
        </div>

        <span className="live-indicator">
          <i /> SAVED LOCALLY
        </span>
      </div>

      <div className="board">
        {visibleDays.map((day) => (
          <DayColumn
            key={day.id}
            day={day}
            availableDays={visibleDays}
            currency={props.currency}
            filters={filters}
            onAddActivity={props.onAddActivity}
            onEditActivity={props.onEditActivity}
            onDeleteActivity={props.onDeleteActivity}
            onRenameDay={props.onRenameDay}
            onArchiveDay={props.onArchiveDay}
            onMove={props.onMove}
            onError={props.onError}
          />
        ))}

        {visibleDays.length === 0 && (
          <div className="empty-board">
            No days yet. Add a day to start planning.
          </div>
        )}
      </div>
    </main>
  );
}
