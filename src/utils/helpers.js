export function createId() {
  return globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function formatCurrency(value, currency = 'EGP') {
  const locale = currency === 'EGP' ? 'en-EG' : 'en-US';
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(value || 0));
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours ? `${hours}h ${mins ? `${mins}m` : ''}`.trim() : `${mins}m`;
}

export function getDayTotals(day) {
  return day.activities.reduce((totals, activity) => ({
    duration: totals.duration + Number(activity.duration || 0),
    cost: totals.cost + Number(activity.cost || 0),
  }), { duration: 0, cost: 0 });
}

export function filterActivities(activities, query, tags) {
  const normalized = query.trim().toLowerCase();
  return activities.filter((activity) => {
    const matchesQuery = !normalized || `${activity.title} ${activity.notes}`.toLowerCase().includes(normalized);
    const matchesTag = tags.length === 0 || tags.some((tag) => activity.tags.includes(tag));
    return matchesQuery && matchesTag;
  });
}