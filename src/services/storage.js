const KEY = 'smart-trip-planner-v1';

export const storage = {
  async load() {
    const value = localStorage.getItem(KEY);
    return value ? JSON.parse(value) : null;
  },
  async save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  },
  async clear() {
    localStorage.removeItem(KEY);
  },
};