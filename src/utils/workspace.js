// Each account has its own workspace: profile and preferences, tasks, teams, exams, notes and
// study history. Every part is saved under "<key>:<account id>" (e.g. "sf_tasks:demo"), and
// "sf_session" remembers which account is signed in.
import {
  DEFAULT_EXAMS,
  DEFAULT_NOTES,
  DEFAULT_STUDY_HISTORY,
  DEFAULT_TASKS,
  DEFAULT_TEAMS,
  DEMO_ACCOUNT,
} from '../data/defaults.js';
import { findAccount, readAuthUsers } from './auth.js';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from './storage.js';
import { normalizeTask } from './tasks.js';
import { normalizeTeam } from './team.js';
import { getAvatarLetter, getFirstName, normalizeUser } from './user.js';

const PARTS = ['user', 'tasks', 'teams', 'exams', 'notes', 'studyHistory'];
const keyFor = (part, accountId) => `${STORAGE_KEYS[part]}:${accountId}`;
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// A saved list, or `fallback` if nothing valid is saved. A saved empty list stays empty
// (the old app brought the demo exams/notes back after you deleted them all).
function loadList(key, fallback) {
  const list = loadFromStorage(key, null);
  return Array.isArray(list) ? list.filter(isObject) : fallback;
}

// An account's profile: its saved preferences, with the name and email of the account itself
// (that is what you log in with; Settings changes both together).
function accountProfile(account, saved) {
  return normalizeUser({ ...saved, name: account.name, email: account.email, avatar: getAvatarLetter(account.name) });
}

function prepareTasks(tasks, user) {
  const assignee = getFirstName(user.name);
  return tasks.map((task) => normalizeTask(task, assignee));
}

// How an account's workspace starts, and what "Reset" in Settings goes back to: the demo
// account gets the sample data; a new account starts empty, with a study group of its own.
export function createStarterWorkspace(account) {
  const user = accountProfile(account, null);
  if (account.id === DEMO_ACCOUNT.id) {
    return {
      user,
      tasks: prepareTasks(DEFAULT_TASKS, user),
      teams: DEFAULT_TEAMS,
      exams: DEFAULT_EXAMS,
      notes: DEFAULT_NOTES,
      studyHistory: DEFAULT_STUDY_HISTORY,
    };
  }
  const firstName = getFirstName(account.name);
  return {
    user,
    tasks: [],
    teams: [{ id: 'g1', name: `${firstName}'s Study Group`, leader: account.name, members: [firstName], files: [], chat: [] }],
    exams: [],
    notes: [],
    studyHistory: [],
  };
}

// An account's saved workspace. Parts that were never saved come from its starter workspace.
export function loadWorkspace(account) {
  const starter = createStarterWorkspace(account);
  const savedUser = loadFromStorage(keyFor('user', account.id), null);
  const user = isObject(savedUser) ? accountProfile(account, savedUser) : starter.user;
  const teams = loadList(keyFor('teams', account.id), starter.teams).map(normalizeTeam);
  return {
    user,
    tasks: prepareTasks(loadList(keyFor('tasks', account.id), starter.tasks), user),
    teams: teams.length ? teams : starter.teams, // the Team page needs at least one team
    exams: loadList(keyFor('exams', account.id), starter.exams),
    notes: loadList(keyFor('notes', account.id), starter.notes),
    studyHistory: loadList(keyFor('studyHistory', account.id), starter.studyHistory),
  };
}

// Saves an account's workspace. Returns a Promise, like saveState() in the original script.js.
export function saveWorkspace(accountId, workspace) {
  return new Promise((resolve, reject) => {
    try {
      PARTS.forEach((part) => saveToStorage(keyFor(part, accountId), workspace[part]));
      resolve();
    } catch (error) {
      reject(error);
    }
  });
}

// --- Who is signed in ---

export function saveSession(session) {
  try {
    saveToStorage(STORAGE_KEYS.session, session);
  } catch {
    // Storage is unavailable; the app still works until the page is closed.
  }
}

// Older versions kept one workspace shared by every account, under keys without an account id
// ("sf_tasks", ...). The first time this version runs, that data is moved to the account that
// was signed in (or the demo account), so nothing is lost.
function moveSharedData() {
  if (localStorage.getItem(STORAGE_KEYS.session) !== null) return; // already done
  const oldUser = loadFromStorage(STORAGE_KEYS.user, null);
  const oldEmail = String(oldUser?.email || '').toLowerCase();
  const users = readAuthUsers();
  const owner =
    users.find((account) => account.email.toLowerCase() === oldEmail) ||
    users.find((account) => account.id === DEMO_ACCOUNT.id);
  PARTS.forEach((part) => {
    const raw = localStorage.getItem(STORAGE_KEYS[part]);
    if (raw === null) return;
    localStorage.setItem(keyFor(part, owner.id), raw);
    localStorage.removeItem(STORAGE_KEYS[part]);
  });
  saveSession({ accountId: owner.id, loggedIn: oldUser?.isLoggedIn !== false });
}

// Who is signed in when the app starts: { account, loggedIn }. On a first visit that is the
// demo account, as before. If the saved account no longer exists, nobody is signed in.
export function loadSession() {
  try {
    moveSharedData();
    const saved = loadFromStorage(STORAGE_KEYS.session, null);
    const account = findAccount(saved?.accountId);
    if (account) return { account, loggedIn: saved.loggedIn !== false };
    return { account: findAccount(DEMO_ACCOUNT.id) || { ...DEMO_ACCOUNT }, loggedIn: false };
  } catch {
    // Storage is unavailable or the saved accounts are broken: use the demo workspace.
    return { account: { ...DEMO_ACCOUNT }, loggedIn: true };
  }
}
