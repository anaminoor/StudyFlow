// Calendar helpers (Calendar page). Weeks start on Sunday, as in the original.
import { addDays, toISODate, todayISO } from './dates.js';

export const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Month view: `blanks` empty cells before the 1st, then one entry per day of the month.
export function getMonthDays(viewDate, today = new Date()) {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const blanks = new Date(year, month, 1).getDay();
  const dayCount = new Date(year, month + 1, 0).getDate();
  const todayStr = toISODate(today);
  const days = Array.from({ length: dayCount }, (_, index) => {
    const dateStr = toISODate(new Date(year, month, index + 1));
    return { day: index + 1, dateStr, isToday: dateStr === todayStr };
  });
  return { blanks, days };
}

// Week view: the 7 days (Sunday first) of the week that contains viewDate.
export function getWeekDays(viewDate) {
  const sunday = addDays(viewDate, -viewDate.getDay());
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(sunday, index);
    return { date, dateStr: toISODate(date) };
  });
}

// Previous/next button. Month steps go to the 1st of the month, so Jan 31 + 1 month is
// February (the old setMonth() version jumped from Jan 31 to March 3).
export function shiftCalendar(viewDate, view, direction) {
  if (view === 'week') return addDays(viewDate, direction * 7);
  return new Date(viewDate.getFullYear(), viewDate.getMonth() + direction, 1);
}

// Tasks and exams on one day. Tasks without a due date are shown on today.
export function getItemsOnDate({ tasks, exams }, dateStr, todayStr = todayISO()) {
  return {
    tasks: tasks.filter((task) => task.dueDate === dateStr || (!task.dueDate && dateStr === todayStr)),
    exams: exams.filter((exam) => exam.date === dateStr),
  };
}
