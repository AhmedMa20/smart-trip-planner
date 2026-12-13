import { formatCurrency } from '../utils/helpers.js';

export function Header({ trip, totalCost, budget, setBudget, totalActivities, currency, onCurrencyChange, theme, onThemeChange, onSync }) {
  const percentage = budget > 0 ? Math.min(100, (totalCost / budget) * 100) : 0;
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">W</div>
        <div><div className="brand-name">wayfarer<span>.</span></div><div className="brand-caption">YOUR JOURNEY, WELL PLANNED</div></div>
      </div>
      <div className="trip-heading"><span className="eyebrow">CURRENT TRIP</span><h1>{trip.title}</h1><p>⌖ {trip.destination}</p></div>
      <div className="header-actions">
        <button className="icon-button" onClick={onSync} title="Sync pending changes" aria-label="Sync pending changes">↻</button>
        <select aria-label="Display currency" value={currency} onChange={(e) => onCurrencyChange(e.target.value)}>
          <option value="EGP">EGP</option><option value="USD">USD</option><option value="EUR">EUR</option>
        </select>
        <button className="icon-button" onClick={onThemeChange} aria-label="Toggle color theme">{theme === 'dark' ? '☀' : '☾'}</button>
      </div>
      <div className="budget-card">
        <div className="budget-top"><span>TRIP BUDGET</span><strong>{formatCurrency(totalCost, currency)} <small>/</small> {formatCurrency(budget, currency)}</strong></div>
        <div className="progress-track"><div className={`progress-fill ${percentage >= 100 ? 'over' : ''}`} style={{ width: `${percentage}%` }} /></div>
        <label className="budget-edit">Set budget <input aria-label="Trip budget" type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} /></label>
        <div className="budget-bottom"><span>{totalActivities} planned activities</span><span>{Math.round(percentage)}% used</span></div>
      </div>
    </header>
  );
}