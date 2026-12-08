// Study session helpers (Study and Progress pages).
import { addDays, formatDateLabel, getDaysUntil, toISODate } from './dates.js';
import { getRiskLevel } from './tasks.js';

// Minutes for each Pomodoro timer mode.
export const TIMER_MODES = { focus: 25, short: 5, long: 15 };

// A study-history entry for a finished timer session. Breaks are logged as "Break Time"
// even when a task is linked to the timer, and `mode` keeps them out of the study minutes.
export function createStudySession({ focusTask, mode, minutes }, now = new Date()) {
  const isFocus = mode === 'focus';
  const task = isFocus ? focusTask : null;
  return {
    id: 's_' + now.getTime(),
    taskTitle: task ? task.title : isFocus ? 'Focus Session' : 'Break Time',
    subject: task ? task.subject : isFocus ? 'General Study' : 'Break',
    duration: minutes,
    mode,
    timestamp: now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
    isoDate: toISODate(now),
  };
}

// Breaks don't count as study time. (Breaks saved before `mode` existed are called "Break Time".)
export function isBreakSession(session) {
  return session.mode ? session.mode !== 'focus' : session.taskTitle === 'Break Time';
}

// "Today, 2:15 PM", "Yesterday, 4:30 PM", "Nov 28, 9:00 AM" for the session history list.
export function formatSessionTime(session) {
  if (!session.isoDate) return session.timestamp || 'Just now';
  const day = formatDateLabel(session.isoDate);
  const dayLabel = day.charAt(0).toUpperCase() + day.slice(1);
  return session.timestamp ? `${dayLabel}, ${session.timestamp}` : dayLabel;
}

const RISK_ORDER = { risk: 3, watch: 2, safe: 1 };

// Pending tasks to study next: riskiest first, then soonest deadline.
export function getStudyPlan(tasks, limit = 4) {
  return tasks
    .filter((task) => !task.completed)
    .sort((a, b) => {
      const riskDiff = RISK_ORDER[getRiskLevel(b).key] - RISK_ORDER[getRiskLevel(a).key];
      return riskDiff || new Date(a.dueDate) - new Date(b.dueDate);
    })
    .slice(0, limit);
}

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// Study minutes for the last 7 days (oldest first) for the Progress bar chart.
// Each entry: { label, minutes, height } where height is the bar height in %.
export function getWeeklyStudyMinutes(history, today = new Date()) {
  const minutes = Array(7).fill(0); // index 0 = 6 days ago, index 6 = today
  history.forEach((session) => {
    // Entries without a date (older saves only have text like "Today, 2:15 PM", which was
    // relative to the day they were saved) can't be placed on the chart, so they are skipped.
    if (!session.isoDate || isBreakSession(session)) return;
    const daysAgo = -getDaysUntil(session.isoDate, today);
    if (daysAgo >= 0 && daysAgo < 7) minutes[6 - daysAgo] += Number(session.duration) || 0;
  });

  const max = Math.max(...minutes, 1);
  return minutes.map((value, index) => {
    const day = new Date(today);
    day.setDate(today.getDate() - (6 - index));
    return {
      label: DAY_LETTERS[day.getDay()],
      minutes: value,
      height: Math.max(Math.round((value / max) * 100), value > 0 ? 8 : 4),
    };
  });
}

// "45 min", "1 h", "2 h 30 min".
export function formatStudyTime(totalMinutes) {
  const minutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

// Minutes of focus study on one day ("YYYY-MM-DD"). Breaks don't count.
export function getStudyMinutesOn(history, dateStr) {
  return history.reduce(
    (sum, session) => (session.isoDate === dateStr && !isBreakSession(session) ? sum + (Number(session.duration) || 0) : sum),
    0,
  );
}

// Today's study time against the daily goal (in hours, set in Settings).
export function getDailyGoalProgress(history, goalHours, today = new Date()) {
  const goalMinutes = Math.max(1, Number(goalHours) || 4) * 60;
  const minutes = getStudyMinutesOn(history, toISODate(today));
  return {
    minutes,
    goalMinutes,
    percent: Math.min(100, Math.round((minutes / goalMinutes) * 100)),
    reached: minutes >= goalMinutes,
  };
}

// Days in a row with at least one focus session, counting back from today. If you studied
// yesterday but not yet today, the streak is still alive (it counts up to yesterday).
export function getStudyStreak(history, today = new Date()) {
  const studyDays = new Set(history.filter((session) => session.isoDate && !isBreakSession(session)).map((session) => session.isoDate));
  let day = studyDays.has(toISODate(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (studyDays.has(toISODate(day))) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}
