// Login and sign-up checks. Every function returns a Promise, as in the original script.js.
// Accounts are kept in localStorage under "sf_users" as { id, name, email, password }. The id
// never changes (even when you change your email in Settings); it names the account's own
// workspace (see utils/workspace.js). This is a demo: passwords are stored as plain text in
// the browser, so don't use real passwords.
import { DEMO_ACCOUNT } from '../data/defaults.js';
import { STORAGE_KEYS } from './storage.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Resolves with cleaned-up { name, email, password }, or rejects with a message for the form.
export function validateAuthInput({ name = '', email = '', password = '' }, includeName = false) {
  return Promise.resolve().then(() => {
    if (includeName && !name.trim()) throw new Error('Please enter your full name.');
    if (!email.trim()) throw new Error('Please enter your email address.');
    if (!EMAIL_PATTERN.test(email.trim())) {
      throw new Error('Please enter a valid email address, such as name@example.com.');
    }
    if (!password) throw new Error('Please enter your password.');
    if (includeName && password.length < 8) {
      throw new Error('Your password must be at least 8 characters long.');
    }
    return { name: name.trim(), email: email.trim().toLowerCase(), password };
  });
}

// Accounts saved before ids existed get one: "demo" for the demo account, "u_<email>" otherwise.
function withId(account) {
  if (account.id) return account;
  const email = account.email.toLowerCase();
  return { ...account, id: email === DEMO_ACCOUNT.email ? DEMO_ACCOUNT.id : `u_${email}` };
}

// The saved accounts, always including the demo account. Throws if the saved data is broken.
// (Synchronous, because the app needs it while starting up; getAuthUsers() is the Promise version.)
export function readAuthUsers() {
  const stored = localStorage.getItem(STORAGE_KEYS.users);
  let saved = [];
  if (stored) {
    try {
      saved = JSON.parse(stored);
    } catch {
      throw new Error('Saved account data could not be read. Clear this site’s saved data and try again.');
    }
  }
  const valid = Array.isArray(saved) && saved.every((account) =>
    account && typeof account.name === 'string' && typeof account.email === 'string' && typeof account.password === 'string',
  );
  if (!valid) {
    throw new Error('Saved account data is invalid. Clear this site’s saved data and try again.');
  }

  // The demo account always uses the current demo password, even if an older one was saved.
  const users = saved.map(withId).map((account) =>
    account.id === DEMO_ACCOUNT.id && account.password !== DEMO_ACCOUNT.password
      ? { ...account, password: DEMO_ACCOUNT.password }
      : account,
  );
  let changed = !stored || users.some((account, index) => account !== saved[index]);
  if (!users.some((account) => account.id === DEMO_ACCOUNT.id)) {
    users.push({ ...DEMO_ACCOUNT });
    changed = true;
  }
  if (changed) localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  return users;
}

// Resolves with the saved accounts, always including the demo account.
export function getAuthUsers() {
  return Promise.resolve().then(readAuthUsers);
}

// The account with this id, or undefined (also when the saved accounts can't be read).
export function findAccount(id) {
  try {
    return readAuthUsers().find((account) => account.id === id);
  } catch {
    return undefined;
  }
}

// Resolves with the matching account, or rejects with a message for the login form.
export function validateLoginCredentials(email, password) {
  return validateAuthInput({ email, password }).then((credentials) =>
    getAuthUsers().then((users) => {
      const user = users.find((account) => account.email.toLowerCase() === credentials.email);
      if (!user) throw new Error('No account was found with that email. Please sign up first.');
      if (user.password !== credentials.password) {
        throw new Error('That password is incorrect. Please check it and try again.');
      }
      return user;
    }),
  );
}

// Resolves with the new account, or rejects with a message for the sign-up form.
export function addUserToLocalStorage({ name, email, password }) {
  return validateAuthInput({ name, email, password }, true).then((newUser) =>
    getAuthUsers().then((users) => {
      if (users.some((account) => account.email.toLowerCase() === newUser.email)) {
        throw new Error('An account with that email already exists. Please log in instead.');
      }
      const account = { id: `u_${Date.now()}`, ...newUser };
      users.push(account);
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
      return account;
    }),
  );
}

// Changes an account's name and email (Settings), so you log in with the new email.
// Blank values keep the current ones. Resolves with the updated account, or rejects with a
// message if the email is invalid or belongs to another account.
export function updateAccount(id, { name, email }) {
  return getAuthUsers().then((users) => {
    const index = users.findIndex((account) => account.id === id);
    if (index === -1) throw new Error('Your account could not be found. Please log in again.');
    const current = users[index];
    const nextEmail = String(email || '').trim().toLowerCase() || current.email;
    if (!EMAIL_PATTERN.test(nextEmail)) {
      throw new Error('Please enter a valid email address, such as name@example.com.');
    }
    if (users.some((account, i) => i !== index && account.email.toLowerCase() === nextEmail)) {
      throw new Error('Another account already uses that email address.');
    }
    const updated = { ...current, name: String(name || '').trim() || current.name, email: nextEmail };
    users[index] = updated;
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    return updated;
  });
}
