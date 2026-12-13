
import { useEffect, useMemo, useRef } from 'react';

function displayValue(value) {
  if (value === undefined || value === null || value === '') {
    return '—';
  }

  if (Array.isArray(value)) {
    return value.join(', ');
  }

  return String(value);
}

export function ConflictModal({
  conflict,
  onKeepLocal,
  onUseServer,
  busy = false,
}) {
  const local = conflict.localActivity || {};
  const server = conflict.serverActivity || {};

  const fields = useMemo(
    () => [
      ['title', 'Title'],
      ['cost', 'Estimated cost'],
      ['duration', 'Duration'],
      ['day', 'Day assignment'],
    ],
    []
  );

  const dialogRef = useRef(null);
  const keepRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    keepRef.current?.focus();

    const dialog = dialogRef.current;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        return;
      }

      if (event.key === 'Tab') {
        const buttons = dialog.querySelectorAll(
          'button:not(:disabled)'
        );

        const first = buttons[0];
        const last = buttons[buttons.length - 1];

        if (!first || !last) return;

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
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
  }, []);

  const localDayTitle = conflict.localDay?.title || 'Current day';
  const serverDayTitle = conflict.serverDay?.title || localDayTitle;

  const values = {
    title: [local.title, server.title],
    cost: [local.cost, server.cost],
    duration: [local.duration, server.duration],
    day: [localDayTitle, serverDayTitle],
  };

  return (
    <div className="modal-overlay">
      <div
        ref={dialogRef}
        className="modal-card conflict-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="conflict-title"
        aria-describedby="conflict-description"
      >
        <span className="eyebrow">SYNC CONFLICT · HTTP 409</span>

        <h2 id="conflict-title">
          Two versions of this activity
        </h2>

        <p id="conflict-description" className="modal-description">
          The server has a different version. Review the changed
          fields and choose which version should be kept.
        </p>

        <div className="conflict-columns">
          <section className="conflict-version local-version">
            <h3>Your version</h3>
            <span className="version-caption">
              Saved on this device
            </span>

            {fields.map(([key, label]) => {
              const changed =
                displayValue(values[key][0]) !==
                displayValue(values[key][1]);

              return (
                <div
                  className={`conflict-field ${
                    changed ? 'is-different' : ''
                  }`}
                  key={key}
                >
                  <span>{label}</span>
                  <strong>{displayValue(values[key][0])}</strong>
                </div>
              );
            })}
          </section>

          <section className="conflict-version server-version">
            <h3>Server version</h3>
            <span className="version-caption">
              Latest remote copy
            </span>

            {fields.map(([key, label]) => {
              const changed =
                displayValue(values[key][0]) !==
                displayValue(values[key][1]);

              return (
                <div
                  className={`conflict-field ${
                    changed ? 'is-different' : ''
                  }`}
                  key={key}
                >
                  <span>{label}</span>
                  <strong>{displayValue(values[key][1])}</strong>
                </div>
              );
            })}
          </section>
        </div>

        <p className="conflict-note" role="status">
          Highlighted fields are different between the two versions.
        </p>

        <div className="modal-actions">
          <button
            className="secondary-button"
            onClick={onUseServer}
            disabled={busy}
          >
            Use Server Version
          </button>

          <button
            ref={keepRef}
            className="primary-button"
            onClick={onKeepLocal}
            disabled={busy}
          >
            {busy ? 'Resolving...' : 'Keep My Version'}
          </button>
        </div>
      </div>
    </div>
  );
}
