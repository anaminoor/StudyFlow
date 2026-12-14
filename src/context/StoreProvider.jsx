import { useEffect, useMemo, useState } from 'react';
import { StoreContext } from './StoreContext.js';
import { findAccount, updateAccount } from '../utils/auth.js';
import { applyProfileEdits, getFirstName } from '../utils/user.js';
import {
  addTaskToList,
  applyTaskEdits,
  createTask,
  moveTaskToStatus,
  replaceSubtasks,
  toggleSubtaskAt,
  toggleTaskCompletion,
  updateTaskInList,
} from '../utils/tasks.js';
import { createExam, createNote } from '../utils/academics.js';
import { createStudySession } from '../utils/study.js';
import { ACCENT_OPTIONS } from '../data/options.js';
import { createStarterWorkspace, loadSession, loadWorkspace, saveSession, saveWorkspace } from '../utils/workspace.js';

// Runs once, when the app starts: who is signed in, and that account's saved workspace.
function loadInitialState() {
  const { account, loggedIn } = loadSession();
  return { accountId: account.id, loggedIn, workspace: loadWorkspace(account) };
}

export default function StoreProvider({ children }) {
  const [initial] = useState(loadInitialState);

  // Whose workspace is loaded, and whether they are signed in. After logging out the workspace
  // stays loaded (so the theme stays the same), but the app pages are locked (AppLayout).
  const [accountId, setAccountId] = useState(initial.accountId);
  const [isLoggedIn, setIsLoggedIn] = useState(initial.loggedIn);
  // True after clicking "Log Out": the app pages then send you to the home page
  // (instead of the login page, where someone who isn't signed in is sent).
  const [justLoggedOut, setJustLoggedOut] = useState(false);

  // The workspace: the signed-in account's own data.
  const [user, setUser] = useState(initial.workspace.user);
  const [tasks, setTasks] = useState(initial.workspace.tasks);
  const [teams, setTeams] = useState(initial.workspace.teams);
  const [exams, setExams] = useState(initial.workspace.exams);
  const [notes, setNotes] = useState(initial.workspace.notes);
  const [studyHistory, setStudyHistory] = useState(initial.workspace.studyHistory);
  const [saveError, setSaveError] = useState(null);

  // Save the workspace to localStorage (under the account's own keys) whenever it changes.
  // (script.js called saveState() by hand after every change.)
  useEffect(() => {
    saveWorkspace(accountId, { user, tasks, teams, exams, notes, studyHistory })
      .then(() => setSaveError(null))
      .catch(() => setSaveError('Could not save data — storage may be full.'));
  }, [accountId, user, tasks, teams, exams, notes, studyHistory]);

  // Remember who is signed in, for the next visit.
  useEffect(() => {
    saveSession({ accountId, loggedIn: isLoggedIn });
  }, [accountId, isLoggedIn]);

  // Apply the theme and accent colour to the whole page (applyPreferences() in script.js).
  const { theme, accent } = user.preferences;
  useEffect(() => {
    const accentOption = ACCENT_OPTIONS.find((option) => option.value === accent) || ACCENT_OPTIONS[0];
    document.documentElement.dataset.theme = theme || 'light';
    document.documentElement.style.setProperty('--blue', accentOption.value);
    document.documentElement.style.setProperty('--blue-soft', accentOption.soft);
  }, [theme, accent]);

  // Actions that change the data. They only use the setters' "previous value" form
  // (setTasks(prev => ...)), so they never read stale data.
  const actions = useMemo(() => {
    // Finishing a repeating task also adds its next occurrence (see utils/tasks.js).
    // The time is read outside the updater, so React can safely run the updater twice.
    const updateTask = (id, change) => {
      const now = Date.now();
      setTasks((prev) => updateTaskInList(prev, id, change, now));
    };
    const updateFirstTeam = (change) =>
      setTeams((prev) => prev.map((team, index) => (index === 0 ? change(team) : team)));
    const setPreferences = (change) =>
      setUser((prev) => ({ ...prev, preferences: { ...prev.preferences, ...change(prev.preferences) } }));
    const showWorkspace = (workspace) => {
      setUser(workspace.user);
      setTasks(workspace.tasks);
      setTeams(workspace.teams);
      setExams(workspace.exams);
      setNotes(workspace.notes);
      setStudyHistory(workspace.studyHistory);
    };

    return {
      // Tasks — `fields` are the task form values:
      // { title, subject, dueDate, priority, status, difficulty, estimate, recurrence, files, assignee, notes }
      addTask: (fields) => {
        const now = Date.now();
        const task = createTask(fields, now);
        setTasks((prev) => addTaskToList(prev, task, now));
      },
      editTask: (id, fields) => updateTask(id, (task) => applyTaskEdits(task, fields)),
      deleteTask: (id) => setTasks((prev) => prev.filter((task) => task.id !== id)),
      toggleTask: (id) => updateTask(id, toggleTaskCompletion),
      toggleSubtask: (id, index) => updateTask(id, (task) => toggleSubtaskAt(task, index)),
      moveTask: (id, status) => updateTask(id, (task) => moveTaskToStatus(task, status)),
      setTaskSubtasks: (id, steps) => updateTask(id, (task) => replaceSubtasks(task, steps)),

      // Exams and notes
      addExam: (fields) => {
        const exam = createExam(fields);
        setExams((prev) => [...prev, exam]);
      },
      deleteExam: (id) => setExams((prev) => prev.filter((exam) => exam.id !== id)),
      addNote: (fields) => {
        const note = createNote(fields);
        setNotes((prev) => [note, ...prev]);
      },
      deleteNote: (id) => setNotes((prev) => prev.filter((note) => note.id !== id)),

      // Team workspace (the first team, as in the original app)
      sendTeamMessage: (author, message) =>
        updateFirstTeam((team) => ({ ...team, chat: [...team.chat, { author, message }] })),
      addTeamFile: (fileName) =>
        updateFirstTeam((team) => ({ ...team, files: [fileName, ...team.files] })),

      // Study sessions — { focusTask, mode, minutes } from the Pomodoro timer
      logStudySession: (info) => {
        const session = createStudySession(info);
        setStudyHistory((prev) => [session, ...prev]);
      },

      // Settings form. Returns a Promise: the name and email are also the account's login, so
      // they are checked and saved to the account first (utils/auth.js). Resolves with the account.
      updateProfile: (fields) =>
        updateAccount(accountId, fields).then((account) => {
          setUser((prev) => applyProfileEdits(prev, { ...fields, name: account.name, email: account.email }));
          return account;
        }),
      toggleTheme: () => setPreferences((prefs) => ({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })),
      togglePreference: (key) => setPreferences((prefs) => ({ [key]: !prefs[key] })),

      // Logging in opens that account's own workspace (`account` comes from utils/auth.js).
      login: (account) => {
        showWorkspace(loadWorkspace(account));
        setAccountId(account.id);
        setIsLoggedIn(true);
        setJustLoggedOut(false);
      },
      logout: () => {
        setIsLoggedIn(false);
        setJustLoggedOut(true);
      },

      // Settings → "Reset": the signed-in account's workspace goes back to how it started
      // (the sample data for the demo account, empty for everyone else).
      resetAllData: () => {
        const account = findAccount(accountId);
        if (account) showWorkspace(createStarterWorkspace(account));
      },
    };
  }, [accountId]);

  // `user.isLoggedIn` tells pages whether someone is signed in.
  const userWithLogin = useMemo(() => ({ ...user, isLoggedIn }), [user, isLoggedIn]);

  const value = {
    user: userWithLogin,
    accountId,
    justLoggedOut,
    firstName: getFirstName(user.name),
    tasks,
    teams,
    exams,
    notes,
    studyHistory,
    saveError,
    ...actions,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
