# Habit Tracker PWA

A mobile-first Progressive Web App for tracking daily habits with streaks, built with Next.js, React, TypeScript, and Tailwind CSS. 

## Project Overview
This application is a deterministic, front-end-only Habit Tracker. It allows users to manage habits locally with a mobile-first UI, tracking streaks based on daily completions. It features a splash screen, local authentication, and full PWA capabilities including offline access via service workers.

## Setup Instructions
1.  **Clone the repository.**
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Install Playwright browsers:**
    ```bash
    npx playwright install
    ```

## Run Instructions
- **Development Mode:**
  ```bash
  npm run dev
  ```
  The app will be available at `http://localhost:3000`.

- **Production Build:**
  ```bash
  npm run build
  npm start
  ```

## Test Instructions
The test suite is divided into three tiers. Ensure the app is running (or configured for auto-start) for E2E tests.

- **Unit Tests (with Coverage):**
  ```bash
  npm run test:unit
  ```
  *Note: Coverage threshold is set to 80% for files in `src/lib`.*

- **Integration Tests:**
  ```bash
  npm run test:integration
  ```

- **End-to-End Tests:**
  ```bash
  npm run test:e2e
  ```

- **Run All Tests:**
  ```bash
  npm test
  ```

## Local Persistence Structure
The application uses `localStorage` for deterministic persistence. Data is stored under the following keys:

- `habit-tracker-users`: A JSON array of User objects.
- `habit-tracker-session`: A JSON object containing the current `userId` and `email`, or `null`.
- `habit-tracker-habits`: A JSON array of Habit objects.

**Habit Completion Logic:**
Completions are stored as an array of ISO date strings (`YYYY-MM-DD`). Streaks are calculated dynamically by checking for consecutive dates backward from "today".

## PWA Implementation
PWA support is implemented following the Stage 3 contract:
- **Manifest:** `public/manifest.json` defines the app name, colors, and icons (192x192, 512x512).
- **Service Worker:** `public/sw.js` implements an "App Shell" strategy. It precaches essential routes (`/`, `/login`, `/signup`, `/dashboard`) and intercepts fetch requests to provide offline support.
- **Registration:** The service worker is registered in the client via the `ServiceWorkerRegistration` component located in `src/components/shared/ServiceWorkerRegistration.tsx`.

## Trade-offs and Limitations
- **Local-Only:** No cross-device synchronization. Data is lost if browser storage is cleared.
- **Security:** Passwords are stored in `localStorage` for the purpose of this technical translation task; in a production environment, a secure back-end with hashing would be mandatory.
- **Frequency:** Currently limited to 'daily' frequency as per the Stage 3 specification.
- **Offline Data:** While the app shell is cached, `localStorage` data is managed by the browser; however, the app shell allows the UI to render and inform the user if data is unavailable.

## Test File to Behavior Mapping
The following map relates required test files to the specific behaviors they verify:

| Test File | Verified Behavior |
| :--- | :--- |
| `tests/unit/slug.test.ts` | Verifies slug generation logic (lowercase, hyphenated, sanitization). |
| `tests/unit/validators.test.ts` | Verifies habit name validation (length limits, empty state). |
| `tests/unit/streaks.test.ts` | Verifies streak calculation logic, including gaps and duplicate handling. |
| `tests/unit/habits.test.ts` | Verifies habit completion toggling and immutability. |
| `tests/integration/auth-flow.test.tsx` | Verifies signup/login flows, session creation, and error handling. |
| `tests/integration/habit-form.test.tsx` | Verifies habit CRUD operations and UI validation states. |
| `tests/e2e/app.spec.ts` | Verifies full user journeys, persistence across reloads, and PWA offline behavior. |
