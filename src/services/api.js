export async function sendMutation(mutation) {
  if (!navigator.onLine) throw new Error('Offline');
  const response = await fetch('/api/mutations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mutation),
  });
  if (!response.ok) {
    const error = new Error(`Sync failed: ${response.status}`);
    error.status = response.status;
    try { error.serverVersion = (await response.json()).serverVersion; } catch { /* no body */ }
    throw error;
  }
  return response.json();
}