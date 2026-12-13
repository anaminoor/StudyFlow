# StudyFlow — Student Task Management System (React)

StudyFlow brings assignments, study sessions, exams, notes, team projects and progress tracking
together in one workspace for students. This is the **React** version of the original
HTML/CSS/JavaScript project: the same pages and the same look, rebuilt with React components,
hooks and client-side routing.

**Live demo:** https://studyflow-ebon-alpha.vercel.app

## Features

- **Dashboard** — greeting, task stats, study streak, deadline risk, study load, next exam, today's focus tasks, progress ring and daily study goal.
- **Tasks** — Kanban board (Pending / In Progress / Completed) with drag-and-drop, subject / priority / status filters, search, sub-steps and a "smart next step" suggestion. Repeating tasks (daily / weekly / monthly) add their next occurrence when you finish them. Click a task's title to open its own page (`/tasks/<id>`) with all its details.
- **Import sample tasks** — a panel on the Tasks page loads to-dos from a REST API ([DummyJSON](https://dummyjson.com/docs/todos)) and adds the ones you pick as tasks. It shows a spinner while loading, a message with a Retry button if the request fails, and a message if the list is empty.
- **Calendar** — month and week views of tasks and exams; click a day to add a task on that date.
- **Academics** — exam tracker with readiness, and quick subject notes.
- **Study Sessions** — Pomodoro timer (focus / short break / long break) that can be linked to a task and keeps running while you use other pages; session history and today's progress towards your daily goal.
- **Progress** — study minutes for the last 7 days and completion per subject.
- **Streak and daily goal** — the streak counts the days in a row with at least one focus session; the daily goal (hours of focus study, set in Settings) is shown on the Dashboard and Study pages.
- **Teams** — project progress, member workload, team chat and project files.
- **AI Assistant** — rule-based assistant: what's due, what to do next, pending count, study schedule, reminders and task breakdowns.
- **Settings** — profile (your name and email are also your login), daily study goal, light/dark theme, accent colour, reminders, export data as JSON, reset your workspace.
- **Accounts** — sign up and log in (stored in the browser, see *Data and privacy*). Each account has its own workspace: tasks, exams, notes, team, study history and settings. The demo account starts with sample data; new accounts start empty.
- Toast notifications, confirmation dialogs, deadline reminders, global search and a responsive layout.

## Tech stack

- [React 19](https://react.dev) with function components and hooks
- [React Router 7](https://reactrouter.com) for page navigation
- [Vite](https://vite.dev) for the dev server and build
- [ESLint](https://eslint.org) for linting, with the React Hooks and React Refresh plugins (`eslint.config.js`)
- [Vitest](https://vitest.dev) with [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) and jsdom for tests (Jest-style `describe` / `it` / `expect`)
- [DummyJSON](https://dummyjson.com) — a free practice REST API, used for the sample tasks
- Plain CSS (`src/styles.css`, carried over from the original project)
- Browser `localStorage` for saving data

## Getting started

You need [Node.js](https://nodejs.org) 20.19+ or 22.12+ (required by Vite 8).

```bash
npm install        # install dependencies (first time only)
npm run dev        # start the app at http://localhost:5173
```

Other commands:

```bash
npm run build      # production build into dist/
npm run preview    # serve the production build locally
npm run lint       # check the code with ESLint
npm test           # run the tests once with Vitest
```

**Demo account:** `noor@studyflow.edu` / `password123` (already filled in on the login page).

## Where the required React concepts are used

| Concept | Where to look |
|---|---|
| **`useState`** | All app data lives in state in `src/context/StoreProvider.jsx` (user, tasks, teams, exams, notes, study history). Pages use it for forms and UI: `Login.jsx` / `Signup.jsx` (inputs, error, "Logging in…"), `Tasks.jsx` (filters), `Calendar.jsx` (month/week, current month), `Academics.jsx` (exam and note forms), `AIAssistant.jsx` (messages, typing), `Settings.jsx`, `Team.jsx`, `Landing.jsx` (contact form), `SiteHeader.jsx` (mobile menu), `ApiTasks.jsx` (loading / success / error status, the fetched list). |
| **`useEffect`** | `StoreProvider.jsx` — saves to localStorage whenever data changes, and applies the theme/accent colour. `TimerProvider.jsx` — runs the Pomodoro countdown with `setInterval` and clears it in the cleanup function. `AIAssistant.jsx` — reads `?prompt=`, auto-scrolls the chat, refocuses the input. `ToastProvider.jsx` — hides toasts after 3.5 s. `GlobalSearch.jsx`, `TaskModal.jsx`, `ConfirmProvider.jsx` — add/remove document listeners (click outside, Escape key). `TaskModal.jsx` — puts the cursor in the title box. `usePageTitle.js` — sets the browser tab title for each page. `ApiTasks.jsx` — fetches the sample tasks when the panel appears and again on Retry; the cleanup ignores an answer that arrives after you leave the page. `ScrollToTop.jsx`, `Team.jsx`, `App.jsx`. |
| **`useContext`** | Five contexts in `src/context/`: `StoreContext` (data + actions), `ToastContext` (`showToast`), `ConfirmContext` (`confirm`), `TimerContext` (Pomodoro) and `TaskModalContext` (open the task popup). Every page reads them with `useContext(...)`, e.g. `const { tasks, addTask } = useContext(StoreContext);`. |
| **`useRef`** | `TaskModal.jsx` (focus the title box), `AIAssistant.jsx` (scroll the chat, refocus the input, block a second question while one is answered), `Team.jsx` (scroll the chat), `GlobalSearch.jsx` (detect clicks outside the search box), `ConfirmProvider.jsx` (the waiting Promise), `ToastProvider.jsx` (toast ids). |
| **`useMemo` / `useCallback`** | `StoreProvider.jsx` — the actions object and the user object are memoised. `ToastProvider.jsx` / `ConfirmProvider.jsx` — `showToast`, `dismiss`, `confirm`, `close` and the context values keep the same identity between renders. `AIAssistant.jsx` — `addMessage`, `sendMessage`. |
| **Custom hooks** | `src/hooks/useTaskActions.js` (tick / step / delete with toast + confirm), `useLogout.js` (stop timer, log out, go home), `usePageTitle.js` (tab title). |
| **Props, composition, lifting state up** | Reusable components with props and `children`: `PageTitle`, `AuthLayout`, `TaskCard`, `TaskCheckbox`, `GoalMeter`, `FeatureCard`, `ConfirmDialog`, `SettingRow`, `SubjectSelect`. The header search text is lifted up to `AppLayout.jsx` and shared with `GlobalSearch` (props) and the Tasks page (`useOutletContext`). The task form state lives in `TaskModalProvider.jsx` and is passed down to the controlled `TaskModal`. |
| **Lists and conditional rendering** | `.map()` with `key` for Kanban columns, task cards, calendar days, chat messages, history. Conditional rendering: the task popup and confirm dialog exist only while open (`{isOpen && <TaskModal />}`), empty states, logged-in / logged-out header in `SiteHeader.jsx`. |
| **Forms and validation** | Controlled inputs everywhere (`value` + `onChange`). Login / sign-up checks in `src/utils/auth.js` (email pattern, password length, duplicate email) with error messages; required fields in the task, exam and note forms; Settings goal limited to 1–12. |
| **Event handling** | `onClick`, `onSubmit`, `onChange`, `onKeyDown` (Enter / Space / Escape), drag and drop on the Kanban board (`onDragStart`, `onDragOver`, `onDrop` in `TaskCard.jsx` / `Tasks.jsx`). |
| **React Router** | `main.jsx` — `BrowserRouter`. `App.jsx` — `Routes` / `Route`, a nested layout route (`AppLayout.jsx` with `<Outlet />`) and the `*` 404 route (`NotFound.jsx`). Dynamic route: `/tasks/:taskId` — `TaskDetail.jsx` reads the id with `useParams`, and the task title in `TaskCard.jsx` is a `Link` to it. Protected route: `AppLayout.jsx` sends signed-out users to `/login` with `<Navigate>`. `Sidebar.jsx` — `NavLink` active links. `useNavigate` (Login, Sign Up, Tasks, `useLogout`), `useLocation` (`ScrollToTop.jsx`, `AppHeader.jsx`), `useSearchParams` (`/ai?prompt=`). |
| **Images / content through arrays** | Page content is kept in arrays and rendered with `.map()`: `src/data/landing.js` (`FEATURES`, nav links, preview tasks, contact details), `src/data/options.js` (timer modes, AI prompt chips, accent colours, preference switches), `src/data/filters.js` (task filter chips), and the sidebar links in `Sidebar.jsx`. Each feature card in `FEATURES` has an `image` field — see *Adding images* below. |
| **Promises** | `src/utils/auth.js` — login and sign-up checks return Promises (`.then()` / `.catch()` in `Login.jsx` and `Signup.jsx`). `src/utils/ai.js` — `getAIResponseAsync()` returns a `new Promise` that resolves after a short delay. `src/context/ConfirmProvider.jsx` — `confirm()` returns a Promise that resolves on "Delete" and rejects on "Cancel". `src/utils/workspace.js` — `saveWorkspace()` returns a Promise. `src/utils/auth.js` — `updateAccount()` (used by `Settings.jsx`) checks and saves a new name/email. |
| **REST API, `fetch`, `async` / `await`** | `src/utils/api.js` — `fetchSampleTasks()` calls `https://dummyjson.com/todos?limit=10` with `fetch` and `await`, checks `response.ok` (fetch doesn't reject on a 404 or 500), and in `catch` throws a friendly error message. `src/components/ApiTasks.jsx` shows the loading, error (Retry), empty and success states, and **Import** adds a to-do as a task with `addTask` (which builds it with `createTask`). The task keeps the to-do's id as `importId`, so the panel shows "Imported ✓" for it even after a reload, and can't add it twice. |
| **Lazy loading and code splitting** | `App.jsx` — the signed-in pages are loaded with `React.lazy(() => import(...))`, so `npm run build` makes a separate file for each page that downloads the first time it is opened. `<Suspense fallback={<LoadingSpinner />}>` shows a spinner meanwhile. Landing, Login, Sign Up and 404 load straight away. |
| **Testing (Vitest + React Testing Library)** | `npm test`. Set up in `vite.config.js` (`test`: jsdom, `src/setupTests.js` adds jest-dom matchers like `toBeInTheDocument`). Tests sit next to the code they test: `src/utils/auth.test.js` (`validateAuthInput`), `src/utils/dates.test.js` (`toISODate`, `getDaysUntil`), `src/pages/TaskDetail.test.jsx` (renders the "Task not found" state inside a `MemoryRouter`), `src/components/ApiTasks.test.jsx` (replaces `fetch` with a fake to check the loading, error + Retry, empty and imported states). |
| **localStorage** | `src/utils/storage.js` — `loadFromStorage()` (safe JSON reading) and `saveToStorage()`. `src/utils/workspace.js` — each account's workspace is saved under its own keys: `sf_user:<account id>`, `sf_tasks:<id>`, `sf_teams:<id>`, `sf_exams:<id>`, `sf_notes:<id>`, `sf_history:<id>`; `sf_session` remembers who is signed in. `sf_users` holds the accounts (`src/utils/auth.js`). Data saved by older versions under the plain keys (`sf_tasks`, ...) is moved to the account that was signed in the first time the app runs, so nothing is lost. |

## Adding images

The landing page's feature cards are built from the `FEATURES` array in `src/data/landing.js`.
To show a picture on a card, put the image in `src/assets/`, import it, and set `image`:

```js
import plannerImage from '../assets/planner.png';

export const FEATURES = [
  // ...
  { id: 'planner', /* ... */ image: plannerImage, imageAlt: 'Weekly planner screenshot' },
];
```

`FeatureCard.jsx` shows the image automatically when `image` is set.

## Project structure

```text
studyflow-react/
├── index.html              # page shell (fonts, favicon, <div id="root">)
├── public/favicon.svg      # tab icon
├── eslint.config.js        # lint rules (npm run lint)
├── vite.config.js          # Vite build + Vitest test settings
├── vercel.json             # Vercel build settings; lets links like /tasks work
└── src/
    ├── main.jsx            # starts React: router + providers + <App />
    ├── App.jsx             # list of routes (pages), lazy-loaded pages
    ├── styles.css          # all styling (from the original project)
    ├── setupTests.js       # runs before the tests (jest-dom matchers)
    ├── *.test.js(x)        # tests, next to the file they test (npm test)
    ├── pages/              # one component per page (Dashboard, Tasks, Calendar, ...)
    ├── components/         # shared pieces: layout, sidebar, header, task card, task popup, ...
    ├── context/            # app-wide state: store, toasts, confirm dialog, timer, task popup
    ├── hooks/              # useTaskActions, useLogout, usePageTitle
    ├── data/               # demo data and the arrays the pages are built from
    └── utils/              # plain helper functions (dates, tasks, calendar, AI replies, auth, storage, API, ...)
```

## Changes from the HTML version

The pages look and behave the same. Things that changed:

- **One app instead of 13 HTML files.** The sidebar, header and task popup are written once and shared; moving between pages no longer reloads.
- **Fixed: dates were a day off** for anyone east of UTC (e.g. India), so the calendar showed today's tasks on the wrong day (or not at all).
- **Fixed:** the Progress chart counted today's sessions as yesterday's after midday; calendar "next month" from the 31st skipped a month; deleting all exams or notes brought the demo ones back after a reload; corrupted saved data crashed the app.
- **Improved:** the Pomodoro timer keeps running when you change pages and stays accurate in a background tab; filter chips, prompt chips and calendar days work with the keyboard; Escape closes popups.
- **Fixed (React version):** "Log Out" inside the app now goes to the home page (it went to the login page); the task popup puts the cursor in the title box; the Start button label fits its button; a click straight after closing a popup is no longer lost; logging out stops a running Pomodoro timer; added a tab icon.

## Deployment (Vercel)

Import the repository in Vercel. `vercel.json` tells Vercel how to build the app (framework Vite,
build command `npm run build`, output folder `dist`) and sends every address to `index.html`, so
opening or refreshing a page such as `/tasks` works.

## Data and privacy

Everything is stored in your browser's `localStorage`. It stays on that browser and device and
is not sent anywhere. The only network request is the "Import sample tasks" panel, which
downloads sample to-dos from dummyjson.com; none of your data is sent with it. Accounts and passwords are stored **as plain text** in the browser, because
this is a demo without a server — don't use a real password.

## Known limitations

- The AI Assistant is rule-based (keyword matching); it does not call a real AI service.
- "Remember me", reminder e-mails and sound effects are settings only; they don't do anything yet.
- Repeating tasks add their next occurrence when finished; future occurrences aren't shown on the calendar ahead of time.
- Accounts live in one browser: they aren't synced between devices.
- Team files store the file name only; the file itself isn't uploaded.
- There is one team workspace.
