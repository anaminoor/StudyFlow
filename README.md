# StudyFlow — Student Task Management System (React)

StudyFlow brings assignments, study sessions, exams, notes, team projects and progress tracking
together in one workspace for students. This is the **React** version of the original
HTML/CSS/JavaScript project: the same pages and the same look, rebuilt with React components,
hooks and client-side routing.

**Live demo:** https://studyflow-ebon-alpha.vercel.app

## Features

- **Dashboard** — greeting, task stats, study streak, deadline risk, study load, next exam, today's focus tasks, progress ring and daily study goal.
- **Tasks** — Kanban board (Pending / In Progress / Completed) with drag-and-drop, subject / priority / status filters, search, sub-steps and a "smart next step" suggestion. Repeating tasks (daily / weekly / monthly) add their next occurrence when you finish them.
- **Calendar** — month and week views of tasks and exams; click a day to add a task on that date.
- **Academics** — exam tracker with readiness, quick subject notes, and **Find Study Books**: search the [Open Library](https://openlibrary.org) catalogue by title, author or subject and open a book's page (see *REST API and async workflow*).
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
- Plain CSS (`src/styles.css`, carried over from the original project)
- Browser `localStorage` for saving data
- The [Open Library Search API](https://openlibrary.org/dev/docs/api/search) (REST, JSON, no key needed) for the book search, called with `fetch`
- [Vitest](https://vitest.dev) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) with jsdom for tests
- GitHub Actions (`.github/workflows/ci.yml`) to lint, test and build every push to `main` and every pull request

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
npm test           # run all tests once (Vitest)
```

**Demo account:** `noor@studyflow.edu` / `password123` (already filled in on the login page).

## Where the required React concepts are used

| Concept | Where to look |
|---|---|
| **`useState`** | All app data lives in state in `src/context/StoreProvider.jsx` (user, tasks, teams, exams, notes, study history). Pages use it for forms and UI: `Login.jsx` / `Signup.jsx` (inputs, error, "Logging in…"), `Tasks.jsx` (filters), `Calendar.jsx` (month/week, current month), `Academics.jsx` (exam and note forms), `AIAssistant.jsx` (messages, typing), `Settings.jsx`, `Team.jsx`, `Landing.jsx` (contact form), `SiteHeader.jsx` (mobile menu). |
| **`useEffect`** | `StoreProvider.jsx` — saves to localStorage whenever data changes, and applies the theme/accent colour. `TimerProvider.jsx` — runs the Pomodoro countdown with `setInterval` and clears it in the cleanup function. `AIAssistant.jsx` — reads `?prompt=`, auto-scrolls the chat, refocuses the input. `ToastProvider.jsx` — hides toasts after 3.5 s. `GlobalSearch.jsx`, `TaskModal.jsx`, `ConfirmProvider.jsx` — add/remove document listeners (click outside, Escape key). `TaskModal.jsx` — puts the cursor in the title box. `usePageTitle.js` — sets the browser tab title for each page. `ScrollToTop.jsx`, `Team.jsx`, `App.jsx`. |
| **`useContext`** | Five contexts in `src/context/`: `StoreContext` (data + actions), `ToastContext` (`showToast`), `ConfirmContext` (`confirm`), `TimerContext` (Pomodoro) and `TaskModalContext` (open the task popup). Every page reads them with `useContext(...)`, e.g. `const { tasks, addTask } = useContext(StoreContext);`. |
| **`useRef`** | `TaskModal.jsx` (focus the title box), `AIAssistant.jsx` (scroll the chat, refocus the input, block a second question while one is answered), `Team.jsx` (scroll the chat), `GlobalSearch.jsx` (detect clicks outside the search box), `ConfirmProvider.jsx` (the waiting Promise), `ToastProvider.jsx` (toast ids). |
| **`useMemo` / `useCallback`** | `StoreProvider.jsx` — the actions object and the user object are memoised. `ToastProvider.jsx` / `ConfirmProvider.jsx` — `showToast`, `dismiss`, `confirm`, `close` and the context values keep the same identity between renders. `AIAssistant.jsx` — `addMessage`, `sendMessage`. |
| **Custom hooks** | `src/hooks/useBookSearch.js` (book search: debounce, cancel, loading/error state, retry), `src/hooks/useTaskActions.js` (tick / step / delete with toast + confirm), `useLogout.js` (stop timer, log out, go home), `usePageTitle.js` (tab title). |
| **Props, composition, lifting state up** | Reusable components with props and `children`: `PageTitle`, `AuthLayout`, `TaskCard`, `TaskCheckbox`, `GoalMeter`, `FeatureCard`, `ConfirmDialog`, `SettingRow`, `SubjectSelect`. The header search text is lifted up to `AppLayout.jsx` and shared with `GlobalSearch` (props) and the Tasks page (`useOutletContext`). The task form state lives in `TaskModalProvider.jsx` and is passed down to the controlled `TaskModal`. |
| **Lists and conditional rendering** | `.map()` with `key` for Kanban columns, task cards, calendar days, chat messages, history. Conditional rendering: the task popup and confirm dialog exist only while open (`{isOpen && <TaskModal />}`), empty states, logged-in / logged-out header in `SiteHeader.jsx`. |
| **Forms and validation** | Controlled inputs everywhere (`value` + `onChange`). Login / sign-up checks in `src/utils/auth.js` (email pattern, password length, duplicate email) with error messages; required fields in the task, exam and note forms; Settings goal limited to 1–12. |
| **Event handling** | `onClick`, `onSubmit`, `onChange`, `onKeyDown` (Enter / Space / Escape), drag and drop on the Kanban board (`onDragStart`, `onDragOver`, `onDrop` in `TaskCard.jsx` / `Tasks.jsx`). |
| **React Router** | `main.jsx` — `BrowserRouter`. `App.jsx` — `Routes` / `Route`, a nested layout route (`AppLayout.jsx` with `<Outlet />`) and the `*` 404 route (`NotFound.jsx`). Protected route: `AppLayout.jsx` sends signed-out users to `/login` with `<Navigate>`. `Sidebar.jsx` — `NavLink` active links. `useNavigate` (Login, Sign Up, Tasks, `useLogout`), `useLocation` (`ScrollToTop.jsx`, `AppHeader.jsx`), `useSearchParams` (`/ai?prompt=`). |
| **Images / content through arrays** | Page content is kept in arrays and rendered with `.map()`: `src/data/landing.js` (`FEATURES`, nav links, preview tasks, contact details), `src/data/options.js` (timer modes, AI prompt chips, accent colours, preference switches), `src/data/filters.js` (task filter chips), and the sidebar links in `Sidebar.jsx`. Each feature card in `FEATURES` has an `image` field — see *Adding images* below. |
| **REST API, `fetch`, `async`/`await`** | `src/services/booksApi.js` — `searchBooks()` calls the Open Library API with `fetch` and `await`, builds the query with `URLSearchParams` and checks `res.ok`. `src/hooks/useBookSearch.js` — `useEffect` with a debounce timer, `AbortController` and a cleanup function. See *REST API and async workflow*. |
| **Promises** | `src/utils/auth.js` — login and sign-up checks return Promises (`.then()` / `.catch()` in `Login.jsx` and `Signup.jsx`). `src/utils/ai.js` — `getAIResponseAsync()` returns a `new Promise` that resolves after a short delay. `src/context/ConfirmProvider.jsx` — `confirm()` returns a Promise that resolves on "Delete" and rejects on "Cancel". `src/utils/workspace.js` — `saveWorkspace()` returns a Promise. `src/utils/auth.js` — `updateAccount()` (used by `Settings.jsx`) checks and saves a new name/email. |
| **localStorage** | `src/utils/storage.js` — `loadFromStorage()` (safe JSON reading) and `saveToStorage()`. `src/utils/workspace.js` — each account's workspace is saved under its own keys: `sf_user:<account id>`, `sf_tasks:<id>`, `sf_teams:<id>`, `sf_exams:<id>`, `sf_notes:<id>`, `sf_history:<id>`; `sf_session` remembers who is signed in. `sf_users` holds the accounts (`src/utils/auth.js`). Data saved by older versions under the plain keys (`sf_tasks`, ...) is moved to the account that was signed in the first time the app runs, so nothing is lost. |

## REST API and async workflow

The **Find Study Books** section on the Academics page searches the Open Library catalogue.

| File | Job |
|---|---|
| `src/services/booksApi.js` | Talks to the API. `searchBooks(query, { signal })` sends `GET https://openlibrary.org/search.json?q=<query>&limit=8&fields=key,title,author_name,first_publish_year,cover_i` with `fetch` and `async`/`await`, checks `res.ok`, and returns a clean list of `{ key, title, author, year, coverUrl, link }`. Cover images come from `https://covers.openlibrary.org/b/id/<cover_i>-M.jpg`. |
| `src/hooks/useBookSearch.js` | Decides *when* to call the API and remembers the result: `status` (`idle` / `loading` / `success` / `error`), `books`, `error`, and `retry()`. |
| `src/components/BookSearch.jsx` | The UI: search box, subject buttons (from `SUBJECTS`), and one of five states — hint, loading, error with **Retry**, "no books found", or the result cards. |
| `src/pages/Academics.jsx` | Shows `<BookSearch />` below the exam and notes panels. |

What happens when you type "chemistry":

1. Each key press updates the `query` state in `BookSearch`.
2. `useBookSearch` runs its `useEffect` whenever the trimmed query changes. Queries shorter than
   3 characters are not sent; a hint is shown instead.
3. **Debounce:** the effect starts a 500 ms `setTimeout`. If you type again before it fires, the
   cleanup function clears it, so only the last query is sent.
4. When the timer fires, the status becomes `loading` and `searchBooks()` is called with the
   signal of a new `AbortController`.
5. `searchBooks()` `await`s `fetch()`. Network failures, HTTP errors (`!res.ok`) and unreadable
   JSON each become an `Error` with a message the user can read.
6. On success the books are saved with status `success` (an empty list shows "No books found");
   on failure the message is saved with status `error` and a **Retry** button.
7. **Cancel:** if the query changes (or you leave the page) while a request is still on its way,
   the cleanup function calls `controller.abort()`. The old request rejects with an
   `AbortError`, which is ignored, so a slow old reply can never overwrite newer results.
8. **Retry** calls `retry()`, which sends the same search again straight away.

## Testing

```bash
npm test           # runs every *.test.js / *.test.jsx file once
```

Tests use [Vitest](https://vitest.dev) with [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
in jsdom (a browser-like environment). The setup is the `test` section of `vite.config.js` and
`src/setupTests.js`. `fetch` is replaced with a mock (`vi.stubGlobal`) in the API tests, so the
tests never contact Open Library and work offline.

| Test file | What it checks |
|---|---|
| `src/services/booksApi.test.js` | The request URL and parameters, how results are converted, the abort signal, empty results, HTTP errors, network errors |
| `src/components/BookSearch.test.jsx` | Hint for short queries, loading, results (cover, placeholder, author, year, link), empty, error and Retry, debounce, cancelling the old request, subject buttons |
| `src/utils/tasks.test.js` | Task stats, filters and search, marking done / reopening, steps completing a task, repeat dates |
| `src/utils/auth.test.js` | Login and sign-up checks against `localStorage` |

GitHub Actions runs `npm ci`, `npm run lint`, `npm test` and `npm run build` on every push to
`main` and every pull request (`.github/workflows/ci.yml`).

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
├── vercel.json             # Vercel build settings; lets links like /tasks work
├── vite.config.js          # Vite settings, and the Vitest test settings
├── .github/workflows/ci.yml # GitHub Actions: lint, test and build
└── src/
    ├── main.jsx            # starts React: router + providers + <App />
    ├── App.jsx             # list of routes (pages)
    ├── styles.css          # all styling (from the original project)
    ├── setupTests.js       # test setup (jest-dom matchers)
    ├── pages/              # one component per page (Dashboard, Tasks, Calendar, ...)
    ├── components/         # shared pieces: layout, sidebar, header, task card, task popup, ...
    ├── context/            # app-wide state: store, toasts, confirm dialog, timer, task popup
    ├── hooks/              # useBookSearch, useTaskActions, useLogout, usePageTitle
    ├── services/           # booksApi.js: calls to the Open Library REST API
    ├── data/               # demo data and the arrays the pages are built from
    └── utils/              # plain helper functions (dates, tasks, calendar, AI replies, auth, storage, ...)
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
is not sent anywhere — with one exception: **book searches are sent to Open Library.** When you
use *Find Study Books*, the words you type (or the subject you click) are sent to
`openlibrary.org`, and cover images are loaded from `covers.openlibrary.org`. Nothing else from
your workspace (tasks, notes, account) is sent. Open Library is run by the Internet Archive.

Accounts and passwords are stored **as plain text** in the browser, because
this is a demo without a server — don't use a real password.

## Known limitations

- The AI Assistant is rule-based (keyword matching); it does not call a real AI service.
- "Remember me", reminder e-mails and sound effects are settings only; they don't do anything yet.
- Repeating tasks add their next occurrence when finished; future occurrences aren't shown on the calendar ahead of time.
- Accounts live in one browser: they aren't synced between devices.
- Team files store the file name only; the file itself isn't uploaded.
- There is one team workspace.
- Find Study Books needs an internet connection and shows the first 8 matches only (no paging).
