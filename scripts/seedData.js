// Run in the browser console on the app origin after starting the dev server.
// Or use the in-app sample data button in a future extension.
const categories = ['Food', 'Transit', 'Sightseeing', 'Hotel', 'Shopping'];
const places = ['Museum visit', 'Local café', 'Historic walk', 'City transfer', 'Market stop'];
const activities = Array.from({ length: 520 }, (_, index) => ({
  id: crypto.randomUUID(),
  title: `${places[index % places.length]} ${index + 1}`,
  notes: 'Sample activity generated for performance testing.',
  duration: 30 + (index % 8) * 15,
  cost: 50 + (index % 20) * 25,
  tags: [categories[index % categories.length]],
  version: 1,
  lastModifiedAt: new Date().toISOString(),
}));
const day = {
  id: crypto.randomUUID(), title: 'Performance Test Day', archived: false,
  version: 1, lastModifiedAt: new Date().toISOString(), activities,
};
const key = 'smart-trip-planner-v1';
const current = JSON.parse(localStorage.getItem(key) || '{"trip":{"title":"Performance Test","destination":"Test","budget":20000},"days":[],"pending":[]}');
current.days.push(day);
localStorage.setItem(key, JSON.stringify(current));
console.log(`Seeded ${activities.length} activities. Reload the app to view them.`);