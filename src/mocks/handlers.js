import { http, HttpResponse, delay } from 'msw';

// Test modes: off (normal success), 500 (server error), 409 (version conflict).
function getTestMode() {
  return localStorage.getItem('msw-test-mode') || 'off';
}

export const handlers = [
  http.post('/api/mutations', async ({ request }) => {
    await delay(700);
    const mutation = await request.json();

    // Choosing "Keep My Version" retries the same mutation as an explicit resolution.
    if (mutation.resolveConflict) {
      return HttpResponse.json({ ok: true, resolved: 'local', mutationId: mutation.id });
    }

    const testMode = getTestMode();
    if (testMode === '409') {
      const localActivity = mutation.payload.activity;
      const serverActivity = {
        ...localActivity,
        title: `${localActivity.title} (Server edit)`,
        cost: Number(localActivity.cost || 0) + 100,
        duration: Number(localActivity.duration || 0) + 15,
        version: (localActivity.version || 1) + 1,
        lastModifiedAt: new Date().toISOString(),
      };
      const baseDay = mutation.payload.baseDaySnapshot || { id: mutation.payload.dayId, title: 'Current day', activities: [] };
      const existingIndex = (baseDay.activities || []).findIndex((activity) => activity.id === serverActivity.id);
      const serverActivities = [...(baseDay.activities || [])];
      if (existingIndex >= 0) serverActivities[existingIndex] = serverActivity;
      else serverActivities.push(serverActivity);
      const serverVersion = {
        ...baseDay,
        version: (mutation.payload.baseDayVersion || 1) + 1,
        lastModifiedAt: new Date().toISOString(),
        activities: serverActivities,
      };
      return HttpResponse.json({
        message: 'Version mismatch',
        serverVersion,
        serverActivity,
      }, { status: 409 });
    }
    if (testMode === '500') {
      return HttpResponse.json({ message: 'Simulated server error' }, { status: 500 });
    }
    return HttpResponse.json({ ok: true, mutationId: mutation.id });
  }),
];
