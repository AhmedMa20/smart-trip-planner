
import { useEffect, useRef, useState } from 'react';

export function InlineEditor({ value, onSave, onCancel }) {
  const [draft, setDraft] = useState(value);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (draft.trim()) {
      onSave(draft.trim());
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <form className="inline-editor" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        aria-label="Day name"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
      />

      <button type="submit" aria-label="Save day name">
        ✓
      </button>

      <button
        type="button"
        onClick={onCancel}
        aria-label="Cancel editing"
      >
        ×
      </button>
    </form>
  );
}
