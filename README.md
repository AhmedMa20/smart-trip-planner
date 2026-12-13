# Wayfarer — Smart Trip & Itinerary Planner

An offline-first React single-page application for planning trips by day, managing activities, tracking estimated spending, and organizing schedules.

## Requirements

- Node.js 18+
- npm

## Setup

Clone the repository and install the dependencies:

```bash
npm install
```

Initialize the MSW service worker:

```bash
npx msw init public/ --save
```

Create a `.env` file in the project root:

```env
VITE_ENABLE_MSW=true
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

## Scripts

- `npm run dev` — Start the Vite development server.
- `npm run build` — Create the production build.
- `npm run preview` — Preview the production build.
- `npm run lint` — Run ESLint.
- `npm run format` — Format source files.
-  Performance seed: Run `scripts/seedData.js` in the browser console on the application origin to generate 520 sample activities.

## Features

- Create, edit, archive, and manage trip days.
- Add, edit, and delete activities.
- Global state management using React Context and useReducer.
- Offline persistence using localStorage.
- Automatic calculation of daily duration and cost totals.
- Overpacked day warning when the total duration exceeds 720 minutes.
- Search activities by title and filter by category.
- URL query parameter synchronization for search and category filters.
- HTML5 drag-and-drop for moving activities between day columns.
- Undo and redo functionality with keyboard shortcuts and toolbar controls.
- Quick-add activity shortcut using Ctrl/Cmd + N.
- Light and dark themes.
- Currency display selection (EGP, USD, and EUR).
- Optimistic UI updates with rollback on failed server requests.
- Pending mutation queue for retrying unsuccessful network requests.
- Online reconnect listener and periodic background synchronization every 45 seconds.
- Mock API powered by Mock Service Worker (MSW).
- Simulated network latency and HTTP 500 / HTTP 409 response scenarios.
- Conflict resolution modal with local and server version comparison.
- React.memo for activity cards and memoized calculations using useMemo.
- Lazy-loaded activity and conflict modals using React.lazy and Suspense.
- Virtualized activity lists for days containing more than 30 activities.
- Error boundary, loading states, empty states, confirmation dialogs, and toast notifications.

## Architecture

Wayfarer follows a component-based architecture built with React. The application is organized into reusable UI components, shared state management, and utility functions.

### Component Hierarchy

The main `App` component acts as the root of the application. It composes the main interface, including the header, toolbar, itinerary board, activity dialogs, conflict dialog, and notifications.

The `ItineraryBoard` component displays the available trip days. Each day is represented by a `DayColumn`, which displays its activities, daily statistics, and available actions. Individual activities are rendered using the reusable `ActivityCard` component.

The application separates UI responsibilities into smaller components to make the code easier to maintain, test, and extend.

### State Management

Global application state is managed using React Context and the `useReducer` hook through `TripProvider`.

The reducer handles itinerary operations such as adding, updating, deleting, and moving activities, as well as managing trip days and undo/redo history.

Components access shared state and actions through the Context provider. Temporary UI state, such as modal visibility, form values, and drag-over highlighting, remains local to the relevant components.

This separation reduces unnecessary prop drilling and keeps the application's state transitions centralized.

### Persistence and Offline Support

The application uses localStorage to persist trip data, including days, activities, and pending mutations.

This allows the planner to restore its data after a page refresh and continue working without an active network connection.

When an activity is modified, the application applies the change to the local UI immediately. The corresponding mutation is then sent to the mock API. If the request fails because of a server or network issue, the application handles the failure according to the response type and maintains pending changes for retry when appropriate.

The provider listens for the browser's `online` event and also performs periodic synchronization every 45 seconds.

### URL Synchronization

Search and category filters are synchronized with URL query parameters.

This allows users to refresh the page or share a URL while preserving the selected filtering criteria.

The board listens for URL changes and updates the visible activities accordingly.

### Optimistic Updates and Conflict Resolution

The application uses optimistic updates to provide immediate feedback when users modify activities.

Instead of waiting for the server response, the UI reflects the change immediately. If the mock API returns an HTTP 500 response, the application rolls back the optimistic change and restores the previous state.

HTTP 409 responses are handled through a conflict resolution interface. The modal compares the local and server versions and allows the user to choose between **Keep My Version** and **Use Server Version**.

Each day and activity includes version and last-modified metadata to support synchronization and conflict handling.

### Performance Optimizations

Several optimizations are used to improve rendering performance:

- `React.memo` prevents unnecessary re-rendering of activity cards when their props remain unchanged.
- `useMemo` avoids recalculating derived data when its dependencies have not changed.
- Stable activity IDs are used as keys for rendered activities.
- `React.lazy` and `Suspense` split modal content into separate chunks.
- `@tanstack/react-virtual` virtualizes activity lists containing more than 30 activities, rendering visible items and a small overscan range instead of mounting every card.

These techniques help the application remain responsive when handling larger itineraries.

## Engineering Trade-offs

The project uses localStorage instead of IndexedDB because the assignment focuses on demonstrating offline-first behavior and state persistence without introducing unnecessary storage complexity. localStorage is simple to implement and inspect during development and testing. However, it has storage limitations and stores data synchronously. A larger production application with extensive offline datasets would benefit from IndexedDB, which provides more suitable structured storage and asynchronous operations.

Native HTML5 drag-and-drop was selected instead of a dedicated drag-and-drop library. This reduces external dependencies and keeps the implementation lightweight. The trade-off is that native drag-and-drop requires additional work to provide a fully equivalent keyboard-based movement experience. Keyboard-accessible move controls would improve accessibility further.

React Context and useReducer provide a centralized state management solution without requiring an additional state management library. This is appropriate for the current application size, although a more complex application with many independent state domains could benefit from a more specialized state management approach.

Mock Service Worker was used to simulate server interactions, network latency, and failure scenarios. This makes it possible to test optimistic updates, rollback behavior, and conflict resolution without requiring a real backend. However, the mock API does not replace real server-side persistence, authentication, or distributed synchronization.

Optimistic updates improve the user experience by making changes appear immediately. Their main challenge is keeping the local state consistent when requests fail or conflicts occur. The application addresses this through rollback behavior, a pending mutation queue, version metadata, and a conflict resolution interface. A production implementation would require a persistent backend revision system, more comprehensive synchronization rules, and robust handling of concurrent changes.

For performance, virtualization is applied only when a day contains more than 30 activities. Smaller lists use normal rendering to avoid unnecessary virtualization overhead. Larger lists benefit from rendering only visible items and a limited overscan range. This balances implementation complexity and rendering performance.

Finally, lazy loading is used for modal components so that they are loaded when needed rather than included entirely in the initial application bundle. This reduces the initial JavaScript payload.

## Performance Test Notes

A performance test was performed using 520 sample activities in a single day.

The application uses `@tanstack/react-virtual` to virtualize activity lists containing more than 30 activities. Lists with 30 or fewer activities use the regular rendering path.

The virtualized list uses measured item sizes, stable activity IDs as keys, and a scrollable container with a maximum height of 600px.

React Developer Tools Profiler was used to inspect rendering behavior during the test. Among the inspected commits, the highest observed render duration was 10.7 ms. The selected commit containing `VirtualizedActivities` showed approximately 0.5 ms for that component.

The performance analysis and Profiler screenshot are available in the `docs/` directory.

## Accessibility and Verification

The application includes:

- Accessible dialog and alertdialog semantics.
- Keyboard navigation and focus management.
- Focus trapping and focus restoration in dialogs.
- Escape-key handling where appropriate.
- Descriptive labels for interactive controls.
- Live status messages for important UI updates.
- Improved text contrast and touch-target sizes.

A Lighthouse Accessibility audit was completed successfully with a score of **100/100**.

The initial audit identified contrast and touch-target issues. These were corrected and verified through a subsequent audit.

Manual keyboard testing was also performed for the activity modal, confirmation dialog, and conflict modal. Initial focus, Tab and Shift+Tab navigation, and Escape-key behavior were checked.

The final Lighthouse screenshot is saved at:

`docs/lighthouse-accessibility-final.png`

Lighthouse automated checks cover only a subset of accessibility requirements, so manual accessibility review remains important.

## Verified Progress

The following behaviors and implementation details were verified during development:

- HTTP 500 optimistic rollback was tested successfully. The newly added activity disappeared, and the budget returned to its previous value.
- HTTP 409 conflict handling was tested, including both Keep My Version and Use Server Version actions.
- Activity virtualization was implemented and tested with 520 sample activities.
- Editing, deleting, drag-and-drop between days, and budget and duration calculations were tested with the performance dataset.
- React Developer Tools Profiler was used to inspect rendering behavior.
- ESLint completed successfully in the latest run.
- The Vite production build completed successfully and generated separate lazy-loaded modal chunks.
- Lighthouse Accessibility achieved a score of 100/100.
- Keyboard navigation and focus behavior were manually tested in the activity, confirmation, and conflict dialogs.

## Remaining Tasks Before Final Submission

The following items may require further verification or future improvement:

1. **Keyboard Accessibility**
   - Consider adding explicit keyboard-accessible controls for moving and reordering activities to provide an alternative to drag-and-drop.

2. **Conflict Resolution and Synchronization**
   - Further verify that the Last-Write-Wins strategy is consistently applied when synchronizing local and server versions.
   - Test concurrent changes and field-level conflict comparisons for title, cost, duration, and day assignment.
   - Confirm background synchronization behavior under different network conditions.

3. **Submission Evidence**
   - Ensure the React Profiler screenshot is saved in `docs/`.
   - Keep the performance analysis in `docs/performance-analysis.md`.
   - Ensure the production build screenshot is saved in `docs/production-build-code-splitting.png`.
   - Keep the Lighthouse screenshot in `docs/lighthouse-accessibility-final.png`.

4. **Final Verification**
   - Run `npm run lint` and `npm run build` before submission.
   - Review the main workflows and ensure the README matches the final implementation.
   - Confirm that all required screenshots and documentation are present.

## Testing Optimistic Rollback (MSW)

1. Enable MSW in `.env`:

   ```env
   VITE_ENABLE_MSW=true
   ```

2. Restart the development server.

3. Open the browser developer console and run:

   ```javascript
   localStorage.setItem('msw-test-mode', '500');
   ```

4. Add a new activity. It should appear immediately and then disappear after the simulated HTTP 500 response. The budget and duration totals should return to their previous values, and an error toast should appear.

5. Return to normal behavior:

   ```javascript
   localStorage.setItem('msw-test-mode', 'off');
   ```

6. Reload the page if needed after changing the test mode.

A network/offline failure is handled differently: the optimistic activity remains visible and its mutation is queued for background retry.
