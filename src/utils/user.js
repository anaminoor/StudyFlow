// User/profile helpers.
import { DEFAULT_USER } from '../data/defaults.js';

export function getFirstName(name) {
  return String(name || '').trim().split(/\s+/)[0];
}

export function getAvatarLetter(name) {
  return (String(name || '').trim()[0] || 'U').toUpperCase();
}

// Saved user data merged over the defaults, so missing fields (e.g. preferences) are filled in.
export function normalizeUser(saved) {
  const user = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  const normalized = {
    ...DEFAULT_USER,
    ...user,
    preferences: { ...DEFAULT_USER.preferences, ...(user.preferences || {}) },
  };
  // Older saves kept these in the profile. Sign-in state is in the session now
  // (utils/workspace.js), and the streak is worked out from the study history.
  delete normalized.isLoggedIn;
  delete normalized.streak;
  return normalized;
}

// Applies the Settings form. Blank name/email keep the current values;
// the daily goal is kept between 1 and 12.
export function applyProfileEdits(user, { name, email, dailyGoal, theme, accent }) {
  const nextName = String(name || '').trim() || user.name;
  const goal = Number(dailyGoal) || user.dailyGoal || 4;
  return {
    ...user,
    name: nextName,
    email: String(email || '').trim() || user.email,
    dailyGoal: Math.max(1, Math.min(12, goal)),
    avatar: getAvatarLetter(nextName),
    preferences: {
      ...user.preferences,
      theme: theme || user.preferences.theme,
      accent: accent || user.preferences.accent,
    },
  };
}
