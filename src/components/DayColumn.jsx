
import { useMemo, useState, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import ActivityCard from './ActivityCard.jsx';
import { InlineEditor } from './InlineEditor.jsx';
import {
  filterActivities,
  formatCurrency,
  formatDuration,
  getDayTotals,
} from '../utils/helpers.js';

function VirtualizedActivities({
  activities,
  dayActivities,
  dayId,
  availableDays,
  onEditActivity,
  onDeleteActivity,
  onMove,
}) {
  const parentRef = useRef(null);

  const virtualizer = useVirtualizer({
    count: activities.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 190,
    overscan: 5,
    getItemKey: (index) => activities[index].id,
  });

  return (
    <div
      ref={parentRef}
      style={{
        maxHeight: '600px',
        overflowY: 'auto',
        width: '100%',
      }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const activity = activities[virtualItem.index];

          const originalIndex = dayActivities.findIndex(
            (item) => item.id === activity.id
          );

          return (
            <div
              key={virtualItem.key}
              data-index={virtualItem.index}
              ref={virtualizer.measureElement}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualItem.start}px)`,
                paddingBottom: '10px',
              }}
            >
              <ActivityCard
                activity={activity}
                dayId={dayId}
                index={originalIndex}
                availableDays={availableDays}
                onEdit={() => onEditActivity(dayId, activity)}
                onDelete={() =>
                  onDeleteActivity(dayId, activity.id)
                }
                onMove={onMove}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DayColumn({
  day,
  availableDays,
  currency,
  filters,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onRenameDay,
  onArchiveDay,
  onMove,
  onError,
}) {
  const [dragOver, setDragOver] = useState(false);
  const [editing, setEditing] = useState(false);

  const totals = useMemo(
    () => getDayTotals(day),
    [day]
  );

  const activities = useMemo(
    () =>
      filterActivities(
        day.activities,
        filters.query,
        filters.tag ? [filters.tag] : []
      ),
    [day.activities, filters]
  );

  const onDrop = (event) => {
    event.preventDefault();
    setDragOver(false);

    try {
      const data = JSON.parse(
        event.dataTransfer.getData('text/plain')
      );

      if (!data.activityId || !data.fromDayId) {
        return;
      }

      // Dropping on the day itself moves the activity to the end.
      onMove(
        data.activityId,
        data.fromDayId,
        day.id,
        day.activities.length
      );
    } catch {
      onError('Could not move this activity.');
    }
  };

  return (
    <section
      className={`day-column ${dragOver ? 'drop-active' : ''}`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setDragOver(false);
        }
      }}
      onDrop={onDrop}
    >
      <div className="day-header">
        {editing ? (
          <InlineEditor
            value={day.title}
            onSave={(value) => {
              onRenameDay(day.id, value);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <h4>{day.title}</h4>
        )}

        <button
          className="more-button"
          aria-label={`Rename or archive ${day.title}`}
          onClick={() => setEditing(true)}
        >
          ✎
        </button>
      </div>

      <div className="day-stats">
        <span>
          ◷ {formatDuration(totals.duration)}
        </span>

        <span>
          ◈ {formatCurrency(totals.cost, currency)}
        </span>
      </div>

      {totals.duration > 720 && (
        <div className="overpacked" role="status">
          ⚠ Overpacked day · More than 12 hours
        </div>
      )}

      {activities.length > 30 ? (
        <VirtualizedActivities
          activities={activities}
          dayActivities={day.activities}
          dayId={day.id}
          availableDays={availableDays}
          onEditActivity={onEditActivity}
          onDeleteActivity={onDeleteActivity}
          onMove={onMove}
        />
      ) : (
        <div className="activity-list">
          {activities.map((activity) => {
            const originalIndex = day.activities.findIndex(
              (item) => item.id === activity.id
            );

            return (
              <ActivityCard
                key={activity.id}
                activity={activity}
                dayId={day.id}
                index={originalIndex}
                availableDays={availableDays}
                onEdit={() =>
                  onEditActivity(day.id, activity)
                }
                onDelete={() =>
                  onDeleteActivity(day.id, activity.id)
                }
                onMove={onMove}
              />
            );
          })}

          {activities.length === 0 && (
            <div className="empty-state">
              {filters.query || filters.tag
                ? 'No matching activities.'
                : 'Your day is still open.'}
            </div>
          )}
        </div>
      )}

      <button
        className="add-card-button"
        onClick={() => onAddActivity(day.id)}
      >
        ＋ Add an activity
      </button>

      <button
        className="archive-button"
        onClick={() => onArchiveDay(day.id)}
      >
        Archive day
      </button>
    </section>
  );
}
