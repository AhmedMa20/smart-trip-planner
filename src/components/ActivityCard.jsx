
import { memo, useCallback, useState } from 'react';
import { formatDuration, formatCurrency } from '../utils/helpers.js';

function ActivityCard({
  activity,
  dayId,
  index,
  availableDays = [],
  onEdit,
  onDelete,
  onMove,
}) {
  const [targetDayId, setTargetDayId] = useState('');

  const handleDragStart = useCallback(
    (event) => {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData(
        'text/plain',
        JSON.stringify({
          activityId: activity.id,
          fromDayId: dayId,
          fromIndex: index,
        })
      );
    },
    [activity.id, dayId, index]
  );

  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();

    try {
      const data = JSON.parse(
        event.dataTransfer.getData('text/plain')
      );

      if (!data.activityId || data.activityId === activity.id) {
        return;
      }

      let targetIndex = index;

      // Adjust the index when moving an activity within the same day.
      if (
        data.fromDayId === dayId &&
        data.fromIndex < index
      ) {
        targetIndex -= 1;
      }

      onMove(
        data.activityId,
        data.fromDayId,
        dayId,
        targetIndex
      );
    } catch {
      console.error('Invalid drag and drop data');
    }
  };

  const destinationDays = availableDays.filter(
    (day) => day.id !== dayId
  );

  const handleKeyboardMove = () => {
    const targetDay = destinationDays.find(
      (day) => day.id === targetDayId
    );

    if (!targetDay) return;

    onMove(
      activity.id,
      dayId,
      targetDay.id,
      targetDay.activities.length
    );

    setTargetDayId('');
  };

  return (
    <article
      className="activity-card"
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      aria-label={`${activity.title}, draggable activity`}
    >
      <div className="activity-card-top">
        <span className="drag-handle" aria-hidden="true">
          ⠿
        </span>

        <span className="activity-category">
          {activity.tags?.[0] || 'General'}
        </span>

        <div className="card-actions">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${activity.title}`}
          >
            ✎
          </button>

          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${activity.title}`}
          >
            ×
          </button>
        </div>
      </div>

      <button
        type="button"
        className="activity-title"
        onClick={onEdit}
      >
        {activity.title}
      </button>

      {activity.notes && (
        <p className="activity-notes">
          {activity.notes}
        </p>
      )}

      <div className="activity-meta">
        <span>
          ◷ {formatDuration(Number(activity.duration))}
        </span>

        <strong>
          {formatCurrency(activity.cost, 'EGP')}
        </strong>
      </div>

      <div className="activity-tags">
        {(activity.tags || []).map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>

      {destinationDays.length > 0 && (
        <div className="keyboard-move-controls">
          <label htmlFor={`move-${activity.id}`}>
            Move activity to another day
          </label>

          <select
            id={`move-${activity.id}`}
            value={targetDayId}
            onChange={(event) =>
              setTargetDayId(event.target.value)
            }
            aria-label={`Choose destination day for ${activity.title}`}
          >
            <option value="">Choose a day</option>

            {destinationDays.map((day) => (
              <option key={day.id} value={day.id}>
                {day.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleKeyboardMove}
            disabled={!targetDayId}
          >
            Move activity
          </button>
        </div>
      )}
    </article>
  );
}

export default memo(ActivityCard);
