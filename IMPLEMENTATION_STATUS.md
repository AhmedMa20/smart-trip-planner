# Assignment 3 implementation status

Implemented in this project:
- Vite + React + Tailwind v4 setup, ESLint plugins, Prettier and required scripts.
- Required source folders and named components/context/services/utilities.
- Reducer + Context state; localStorage persistence; day/activity CRUD.
- Duration/cost rollups, >12h warning, search/category URL filters.
- Native HTML5 drag-and-drop, Undo/Redo, Ctrl/Cmd shortcuts.
- Theme/currency controls, optimistic activity rendering and HTTP 500 rollback.
- MSW mock API with latency and test modes for HTTP 500 and HTTP 409.
- Conflict comparison modal with local/server values and Keep My Version / Use Server Version actions.
- Online reconnect listener and 45-second background sync interval.
- Version and lastModifiedAt metadata on day and activity records.
- Memoized activity cards, useMemo selectors, lazy modal content, sample data script.
- Error boundary, loading state, empty states, confirmation and toast feedback.

Still needs implementation/verification before claiming full compliance:
- True virtualization for columns with more than 30 activities.
- Full keyboard-equivalent activity movement/reordering.
- Complete focus trapping and focus restoration for every modal.
- Robust field-level Last-Write-Wins merge for all entity mutations (current mock conflict flow demonstrates activity conflict resolution).
- Run axe-core/Lighthouse audit and save the actual report.
- Capture React Profiler/Chrome Performance evidence for 500+ activities and write the measured 150–250 word analysis.
- Capture Vite production build output showing code-split chunks.
- Run npm run lint and npm run build locally and resolve all reported issues.
