// localStorage helpers and the names of the saved keys.

export const STORAGE_KEYS = {
  // The parts of a workspace. Each account's copy is saved as "<key>:<account id>",
  // e.g. "sf_tasks:demo" (see utils/workspace.js). Data saved by older versions under the
  // plain key (e.g. "sf_tasks") is moved to its account the first time the app runs.
  user: 'sf_user',
  tasks: 'sf_tasks',
  teams: 'sf_teams',
  exams: 'sf_exams',
  notes: 'sf_notes',
  studyHistory: 'sf_history',

  users: 'sf_users', // accounts created on the sign-up page (see utils/auth.js)
  session: 'sf_session', // which account is signed in (see utils/workspace.js)
};

// Reads a saved JSON value. Returns `fallback` if nothing is saved or the data can't be read
// (the old code crashed the whole app on corrupted data).
export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) ?? fallback;
  } catch {
    return fallback;
  }
}

// Saves a value as JSON. Throws if storage is full or unavailable.
export function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Downloads the app data as studyflow-data.json (Settings page): the JSON text is put in a
// "data:" link with the HTML download attribute, and the link is clicked.
export function exportStudyData(data) {
  const payload = JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 2);
  const link = document.createElement('a');
  link.href = `data:application/json;charset=utf-8,${encodeURIComponent(payload)}`;
  link.download = 'studyflow-data.json';
  link.click();
}
