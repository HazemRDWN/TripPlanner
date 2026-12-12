# Smart Trip & Itinerary Planner

A React single-page application that helps users organize trips, plan daily activities, track expenses and durations, filter activities, and handle synchronization problems between the application and a simulated server.

## Setup

Run the following commands in PowerShell:

```powershell
npm install
npm run dev
```

The application starts the MSW browser worker, which simulates a backend server.

The **Simulated server response** control allows testing different server responses:

- **Normal response:** The request succeeds.
- **HTTP 500:** Simulates a server error.
- **HTTP 409:** Simulates a conflict between local and server data.

The **Add 500 demo activities** button allows performance testing with large itineraries.

Trip data, including newly added and edited activities, is saved in the browser's local storage.

Available project checks:

```powershell
npm run lint
npm run build
npm run preview
npm run format
```

## Architecture & Engineering Trade-offs

### Application Structure

The `App` component manages general settings, such as the theme and filters stored in the URL. It brings together the trip summary, toolbar, itinerary board, and notification area. An error boundary is used to prevent unexpected errors from crashing the entire application.

The toolbar allows users to search for activities, filter by category, change the currency and theme, and configure simulated server responses.

The trip summary automatically calculates important information, such as total activities, duration, expenses, and budget warnings, instead of storing these values separately.

The itinerary board handles creating days, adding and editing activities, confirmation dialogs, drag-and-drop functionality, and keyboard shortcuts.

Each day column calculates its activity list, total duration, and total cost based on the current trip data. Activity cards are memoized to prevent unnecessary re-rendering when unrelated activities are edited.

### State Management and Data Synchronization

`TripProvider` uses React's `useReducer` and Context API to manage trip data, undo/redo functionality, and updates.

The reducer handles all changes to the itinerary, keeping data updates consistent.

When a user makes a change, the application updates the interface immediately instead of waiting for the server. This is called an **optimistic update**.

The application then sends the change to the simulated server using a fetch wrapper. MSW handles the requests and can simulate successful responses, server errors (500), and conflicts (409).

Different responses are handled as follows:

- **HTTP 500:** The application restores the previous trip data and displays a notification.
- **HTTP 409:** The application keeps the user's changes and opens a comparison dialog. The user can either keep the local version or replace it with the server's version.
- **Offline:** Changes are saved in a separate local queue and automatically retried when the connection returns or every 30 seconds.

Trip data is stored in local storage rather than IndexedDB because the application only needs to save one relatively small trip. The advanced querying capabilities of IndexedDB are not required.

### URL Filters and Preferences

Search text and selected categories are stored in the URL using `URLSearchParams`.

This provides the following benefits:

- Filters are preserved when the page is refreshed.
- The URL updates whenever the filters change.
- Browser back and forward buttons restore previous filter settings.

These filters only affect what the user sees and do not modify the actual trip data.

The selected theme is also saved separately in local storage.

Currency selection is temporary because it only changes how prices are displayed. The original expense values remain stored in Egyptian pounds (L.E.).

Calculated values, such as total costs and durations, are generated using `useMemo` rather than being stored separately. This avoids duplicate data and keeps calculations consistent.

### Drag-and-Drop and Performance

Users can move activities between days or rearrange them within the same day using HTML drag-and-drop.

Equivalent buttons are also available for keyboard users, allowing activities to be moved without dragging them.

To improve performance with large itineraries, the application uses **virtualization** when a day contains more than 30 activities.

Instead of rendering every activity card, only the cards currently visible on the screen and a few additional cards around them are rendered.

This improves performance but requires cards to have a fixed height. Longer activity notes are therefore shortened.

The development button adds 500 demo activities across ten days to test this functionality without changing the normal trip data.

Activity and conflict dialogs are loaded only when needed using lazy loading. Native HTML dialog elements are used to manage keyboard focus and allow users to close dialogs using the Escape key.

### Debugging and Technical Decisions

During development, a problem occurred where adding an activity always triggered an undo notification.

The cause was that the MSW handlers had been created, but the browser worker had not been started. As a result, requests to the simulated server endpoints were failing.

Starting the worker before rendering the application fixed the issue and allowed the simulated server endpoints to work correctly.

The mock server settings were also moved into a small shared module. This prevents the testing-related MSW implementation from unnecessarily increasing the size of the main production JavaScript bundle.