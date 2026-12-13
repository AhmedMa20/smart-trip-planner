export function validateActivity(activity) {
  const errors = {};
  if (!activity.title?.trim()) errors.title = 'Please enter an activity title.';
  if (!Number.isFinite(Number(activity.duration)) || Number(activity.duration) <= 0) errors.duration = 'Duration must be greater than zero.';
  if (!Number.isFinite(Number(activity.cost)) || Number(activity.cost) < 0) errors.cost = 'Cost cannot be negative.';
  return errors;
}