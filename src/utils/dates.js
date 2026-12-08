// Date helpers. Dates are stored as local "YYYY-MM-DD" strings (e.g. a task's dueDate).

const DAY_MS = 86400000;

// Local calendar date as "YYYY-MM-DD".
// The old version used toISOString(), which converts to UTC first. For anyone east of UTC
// (e.g. India, UTC+5:30) that returned the previous day, so the calendar showed tasks a day early.
export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function parseISODate(dateStr) {
  return new Date(`${dateStr}T00:00:00`);
}

// Whole days from `from` (default: today) until dateStr. 0 = today, 1 = tomorrow, -1 = yesterday.
export function getDaysUntil(dateStr, from = new Date()) {
  const fromDay = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((parseISODate(dateStr) - fromDay) / DAY_MS);
}

export function formatDateLabel(dateStr) {
  const diff = getDaysUntil(dateStr);
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  if (diff === -1) return 'yesterday';
  return parseISODate(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
