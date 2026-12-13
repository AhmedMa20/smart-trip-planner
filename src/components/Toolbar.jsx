import { useState } from 'react';

export function Toolbar({ onAdd, onAddDay, onUndo, onRedo, canUndo, canRedo }) {
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') || '');
  const [tag, setTag] = useState(() => new URLSearchParams(window.location.search).get('tag') || '');
  const updateUrl = (nextQuery, nextTag) => {
    const params = new URLSearchParams(window.location.search);
    nextQuery ? params.set('q', nextQuery) : params.delete('q');
    nextTag ? params.set('tag', nextTag) : params.delete('tag');
    window.history.replaceState({}, '', `${window.location.pathname}${params.size ? `?${params}` : ''}`);
    window.dispatchEvent(new Event('trip-filters-change'));
  };
  return (
    <section className="toolbar">
      <div><span className="eyebrow">YOUR ITINERARY</span><h2>Plan your days</h2></div>
      <div className="toolbar-controls">
        <label className="search-box"><span>⌕</span><input value={query} onChange={(e) => { setQuery(e.target.value); updateUrl(e.target.value, tag); }} placeholder="Search activities..." aria-label="Search activities" /></label>
        <select value={tag} onChange={(e) => { setTag(e.target.value); updateUrl(query, e.target.value); }} aria-label="Filter by category">
          <option value="">All categories</option><option>Food</option><option>Transit</option><option>Sightseeing</option><option>Hotel</option><option>Shopping</option>
        </select>
        <button className="secondary-button" onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl/Cmd + Z)">↶</button>
        <button className="secondary-button" onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl/Cmd + Y)">↷</button>
        <button className="secondary-button" onClick={onAddDay}>＋ Add day</button>
        <button className="primary-button" onClick={onAdd}>＋ Add activity</button>
      </div>
    </section>
  );
}