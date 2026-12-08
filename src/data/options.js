// Option lists used by the Study, AI Assistant and Settings pages.

export const TIMER_MODE_OPTIONS = [
  { key: 'focus', label: 'Focus (25m)' },
  { key: 'short', label: 'Short Break (5m)' },
  { key: 'long', label: 'Long Break (15m)' },
];

// The quick-question chips under the AI chat.
export const PROMPT_SUGGESTIONS = [
  { label: 'Due tomorrow?', prompt: 'What assignments are due tomorrow?' },
  { label: 'Highest priority?', prompt: 'Which task is highest priority?' },
  { label: 'Pending count', prompt: 'How many tasks are pending?' },
  { label: 'Study schedule', prompt: 'Create a study schedule.' },
  { label: 'Break down project', prompt: 'Break down Complete DBMS Project' },
  { label: 'Set reminder', prompt: 'Remind me to finish chemistry today.' },
];

export const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export const ACCENT_OPTIONS = [
  { value: 'royalblue', label: 'Blue' },
  { value: 'seagreen', label: 'Green' },
  { value: 'crimson', label: 'Red' },
  { value: 'darkorchid', label: 'Violet' },
];

export const PREFERENCE_TOGGLES = [
  { key: 'reminders', title: 'Daily Assignment Reminders', hint: 'Get email alerts for upcoming deadlines', label: 'Toggle daily reminders' },
  { key: 'sounds', title: 'Sound Effects for Completed Tasks', hint: 'Play a soft tone when ticking off tasks', label: 'Toggle sound effects' },
];
