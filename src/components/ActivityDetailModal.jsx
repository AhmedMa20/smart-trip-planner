
import { useEffect, useRef, useState } from 'react';
import { validateActivity } from '../utils/validators.js';

export function ActivityDetailModal({ activity, onClose, onSave }) {
  const [form, setForm] = useState(
    () => activity || {
      title: '',
      notes: '',
      duration: 60,
      cost: 0,
      tags: [],
    }
  );

  const [errors, setErrors] = useState({});
  const dialogRef = useRef(null);
  const firstInput = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    firstInput.current?.focus();

    const dialog = dialogRef.current;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab') {
        const focusable = dialog.querySelectorAll(
          'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'
        );

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (!first || !last) return;

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    dialog?.addEventListener('keydown', handleKeyDown);

    return () => {
      dialog?.removeEventListener('keydown', handleKeyDown);

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, [onClose]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = (event) => {
    event.preventDefault();

    const nextErrors = validateActivity(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    onSave({
      ...form,
      duration: Number(form.duration),
      cost: Number(form.cost),
      tags: form.tags || [],
    });
  };

  return (
    <div className="modal-overlay">
      <div
        ref={dialogRef}
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-modal-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">ITINERARY ACTIVITY</span>
            <h2 id="activity-modal-title">
              {activity ? 'Edit activity' : 'Add activity'}
            </h2>
          </div>

          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ×
          </button>
        </div>

        <form onSubmit={submit} className="activity-form">
          <label>
            Activity title
            <input
              ref={firstInput}
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="e.g. Visit the Egyptian Museum"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
            />
            {errors.title && (
              <small id="title-error" className="field-error">
                {errors.title}
              </small>
            )}
          </label>

          <label>
            Notes / description
            <textarea
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              rows="3"
              placeholder="Add a few helpful details..."
            />
          </label>

          <div className="form-grid">
            <label>
              Duration (minutes)
              <input
                type="number"
                min="1"
                value={form.duration}
                onChange={(e) => update('duration', e.target.value)}
                aria-invalid={Boolean(errors.duration)}
                aria-describedby={
                  errors.duration ? 'duration-error' : undefined
                }
              />
              {errors.duration && (
                <small id="duration-error" className="field-error">
                  {errors.duration}
                </small>
              )}
            </label>

            <label>
              Estimated cost (EGP)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.cost}
                onChange={(e) => update('cost', e.target.value)}
                aria-invalid={Boolean(errors.cost)}
                aria-describedby={
                  errors.cost ? 'cost-error' : undefined
                }
              />
              {errors.cost && (
                <small id="cost-error" className="field-error">
                  {errors.cost}
                </small>
              )}
            </label>
          </div>

          <label>
            Category
            <select
              value={form.tags?.[0] || 'Sightseeing'}
              onChange={(e) => update('tags', [e.target.value])}
            >
              <option>Sightseeing</option>
              <option>Food</option>
              <option>Transit</option>
              <option>Hotel</option>
              <option>Shopping</option>
            </select>
          </label>

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button className="primary-button" type="submit">
              Save activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
