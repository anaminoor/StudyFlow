// Task helpers moved from script.js. They are pure functions: they take data in and
// return results or new objects, and never touch the page or localStorage.
import { SUBJECTS } from '../data/defaults.js';
import { addDays, formatDateLabel, getDaysUntil, parseISODate, toISODate, todayISO } from './dates.js';

export const PRIORITY_SCORE = { high: 3, medium: 2, low: 1 };

export const TASK_STATUSES = [
  { key: 'pending', label: 'Pending' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

// Suggested steps for a task, based on keywords in its title, subject and notes.
export function createTaskBreakdown(title, subject, notes = '') {
  const text = `${title} ${subject} ${notes}`.toLowerCase();
  if (text.includes('dbms') || text.includes('project')) {
    return ['Research', 'ER Diagram', 'Database Design', 'Coding', 'Testing', 'Documentation', 'Presentation'];
  }
  if (text.includes('report') || text.includes('lab')) {
    return ['Collect observations', 'Draft method', 'Analyze results', 'Write conclusion', 'Proofread'];
  }
  if (text.includes('presentation')) {
    return ['Outline slides', 'Add visuals', 'Practice delivery', 'Final review'];
  }
  if (text.includes('read') || text.includes('chapter')) {
    return ['Skim headings', 'Read key sections', 'Summarize notes', 'Make flashcards'];
  }
  return ['Clarify requirements', 'Gather resources', 'Complete main work', 'Review and submit'];
}

// Fills in fields that older saved tasks may be missing. A finished task gets all its
// steps ticked (older saves could have a "done" task with unticked steps).
export function normalizeTask(task, defaultAssignee) {
  const normalized = {
    difficulty: 3,
    estimate: 60,
    recurrence: 'none',
    files: [],
    subtasksDone: [],
    status: task.completed ? 'completed' : 'pending',
    assignee: defaultAssignee,
    subtasks: createTaskBreakdown(task.title, task.subject, task.notes || ''),
    ...task,
  };
  return normalized.completed ? markDone(normalized) : normalized;
}

// Subtasks as [{ title, done }], whichever format they were saved in.
export function normalizeSubtasks(task) {
  const doneFlags = Array.isArray(task.subtasksDone) ? task.subtasksDone : [];
  const list = Array.isArray(task.subtasks) ? task.subtasks : [];
  return list.map((item, index) => {
    if (typeof item === 'object' && item !== null) {
      return { title: item.title || `Step ${index + 1}`, done: Boolean(item.done) };
    }
    return { title: String(item), done: Boolean(doneFlags[index]) };
  });
}

export function normalizeStatus(task) {
  if (task.completed) return 'completed';
  return task.status || 'pending';
}

export function formatStatus(status) {
  return (status || 'pending').replace('-', ' ');
}

export function getSubjectDotClass(subject) {
  switch (subject) {
    case 'Chemistry': return 'red';
    case 'Psychology': return 'purple';
    case 'Mathematics': return 'blue';
    case 'History': return 'orange';
    default: return 'green';
  }
}

export function getRiskLevel(task) {
  if (task.completed) return { key: 'safe', label: 'Done' };
  const priorityScore = PRIORITY_SCORE[task.priority] || 1;
  const daysLeft = getDaysUntil(task.dueDate);
  const workload = Number(task.estimate || 60) / 60;
  const score = priorityScore + Number(task.difficulty || 3) + workload - daysLeft;
  if (daysLeft < 0 || score >= 7) return { key: 'risk', label: 'At risk' };
  if (score >= 4) return { key: 'watch', label: 'Watch' };
  return { key: 'safe', label: 'Safe' };
}

// The pending task to do next: earliest deadline first, then priority and difficulty.
export function getRecommendedTask(tasks) {
  return tasks
    .filter((task) => !task.completed)
    .sort((a, b) => {
      const deadlineA = new Date(a.dueDate).getTime();
      const deadlineB = new Date(b.dueDate).getTime();
      const scoreA = (PRIORITY_SCORE[a.priority] || 1) * 10 + Number(a.difficulty || 3);
      const scoreB = (PRIORITY_SCORE[b.priority] || 1) * 10 + Number(b.difficulty || 3);
      return deadlineA - deadlineB || scoreB - scoreA;
    })[0];
}

export function getRecommendationReason(task) {
  if (!task) return 'Everything is completed. Enjoy the clean slate.';
  return `${task.subject} is ${task.priority} priority, difficulty ${task.difficulty || 3}/5, and due ${formatDateLabel(task.dueDate)}.`;
}

// Pending tasks due within 2 days (or overdue), soonest first.
export function getUrgentTasks(tasks) {
  return tasks
    .filter((task) => !task.completed && getDaysUntil(task.dueDate) <= 2)
    .sort((a, b) => getDaysUntil(a.dueDate) - getDaysUntil(b.dueDate));
}

export function taskMatchesSearch(task, query) {
  const text = [
    task.title,
    task.subject,
    task.notes,
    task.assignee,
    task.priority,
    task.status,
    ...(Array.isArray(task.files) ? task.files : []),
    ...normalizeSubtasks(task).map((step) => step.title),
  ].join(' ').toLowerCase();
  return text.includes(query.toLowerCase());
}

// Tasks matching the Tasks page filter chips and the header search text.
export function filterTasks(tasks, { subject = 'all', priority = 'all', status = 'all' }, search = '') {
  const query = search.trim();
  return tasks.filter((task) => {
    if (subject !== 'all' && task.subject !== subject) return false;
    if (priority !== 'all' && task.priority !== priority) return false;
    if (status !== 'all' && normalizeStatus(task) !== status) return false;
    if (query && !taskMatchesSearch(task, query)) return false;
    return true;
  });
}

// Numbers for the dashboard cards.
export function getTaskStats(tasks) {
  const pendingTasks = tasks.filter((task) => !task.completed);
  const completed = tasks.length - pendingTasks.length;
  return {
    total: tasks.length,
    completed,
    pending: pendingTasks.length,
    percent: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    pendingMinutes: pendingTasks.reduce((sum, task) => sum + Number(task.estimate || 0), 0),
    atRisk: pendingTasks.filter((task) => getRiskLevel(task).key === 'risk').length,
  };
}

// Percentage of completed tasks per subject (Progress page).
export function getSubjectProgress(tasks) {
  return SUBJECTS.map((subject) => {
    const subjectTasks = tasks.filter((task) => task.subject === subject);
    const done = subjectTasks.filter((task) => task.completed).length;
    return {
      subject,
      percent: subjectTasks.length ? Math.round((done / subjectTasks.length) * 100) : 0,
    };
  });
}

// Pending tasks for the dashboard's focus list: soonest deadline first (overdue ones on top).
// Tasks finished today stay in the list, so ticking one off shows it crossed out.
export function getFocusTasks(tasks, limit = 4, today = todayISO()) {
  return tasks
    .filter((task) => !task.completed || task.dueDate === today)
    .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)))
    .slice(0, limit);
}

// --- Building and changing tasks (used by StoreProvider) ---

// A new task from the task form. `fields` holds the form values.
export function createTask(fields, now = Date.now()) {
  const subtasks = createTaskBreakdown(fields.title, fields.subject, fields.notes);
  const completed = fields.status === 'completed';
  return {
    ...fields,
    id: 't_' + now,
    completed,
    subtasks,
    subtasksDone: subtasks.map(() => completed),
  };
}

// Done / not done. A finished task always has every step ticked. When a task is marked done,
// the status and ticks it had before are kept in `beforeDone`, so un-ticking it (or dragging
// it out of "Completed") puts it back the way it was.
function markDone(task) {
  const steps = normalizeSubtasks(task);
  const previousStatus = normalizeStatus(task);
  return {
    ...task,
    completed: true,
    status: 'completed',
    subtasks: steps.map((step) => step.title),
    subtasksDone: steps.map(() => true),
    beforeDone: task.completed
      ? task.beforeDone
      : {
          status: previousStatus === 'completed' ? 'pending' : previousStatus,
          subtasksDone: steps.map((step) => step.done),
        },
  };
}

function markNotDone(task, status, subtasksDone) {
  const reopened = { ...task, completed: false, status, subtasksDone };
  delete reopened.beforeDone;
  return reopened;
}

// Reopens a finished task, restoring the status and step ticks it had before it was done.
// `status` overrides the restored status (e.g. the Kanban column it was dropped on).
function reopenTask(task, status) {
  const saved = task.beforeDone;
  const ticks = normalizeSubtasks(task).map((step, index) =>
    saved ? Boolean(saved.subtasksDone?.[index]) : step.done,
  );
  return markNotDone(task, status || saved?.status || 'pending', ticks);
}

export function toggleTaskCompletion(task) {
  return task.completed ? reopenTask(task) : markDone(task);
}

// Used when a task is dropped on a Kanban column (and when the task form changes the status).
export function moveTaskToStatus(task, status) {
  if (status === 'completed') return markDone(task);
  if (task.completed) return reopenTask(task, status);
  return { ...task, status };
}

// Ticks/unticks one step. Finishing every step completes the task;
// unticking a step on a completed task moves it back to in-progress.
export function toggleSubtaskAt(task, index) {
  const steps = normalizeSubtasks(task);
  if (!steps[index]) return task;
  const ticks = steps.map((step, i) => (i === index ? !step.done : step.done));
  if (ticks.every(Boolean)) return markDone(task);
  const updated = { ...task, subtasks: steps.map((step) => step.title), subtasksDone: ticks };
  return task.completed ? markNotDone(updated, 'in-progress', ticks) : updated;
}

// The steps a task keeps when it is edited. Steps that are still the automatic suggestions
// for the old title (none ticked, none changed) follow the new title; steps that were
// customised (e.g. by the AI breakdown) or already started are kept as they are.
function stepsAfterEdit(task, fields) {
  const steps = normalizeSubtasks(task);
  const autoSteps = createTaskBreakdown(task.title, task.subject, task.notes || '');
  const untouched =
    steps.length === autoSteps.length && steps.every((step, index) => !step.done && step.title === autoSteps[index]);
  if (steps.length && !untouched) return steps;
  return createTaskBreakdown(fields.title, fields.subject, fields.notes).map((title) => ({ title, done: false }));
}

// Applies task-form edits to an existing task, keeping its steps and which ones are done.
export function applyTaskEdits(task, fields) {
  const steps = stepsAfterEdit(task, fields);
  const edited = {
    ...task,
    ...fields,
    id: task.id,
    status: task.status, // the status change is applied below, so done/not-done is handled
    completed: Boolean(task.completed),
    subtasks: steps.map((step) => step.title),
    subtasksDone: steps.map((step) => step.done),
  };
  return moveTaskToStatus(edited, fields.status || 'pending');
}

// Replaces a task's steps (used by the AI "break down" reply).
export function replaceSubtasks(task, steps) {
  return { ...task, subtasks: steps, subtasksDone: steps.map(() => false) };
}

// --- Repeating tasks ---
// Finishing a repeating task adds its next occurrence: the same task, not started, due on the
// next date. Each task adds at most one (it remembers it in `nextId`), so un-ticking and
// re-ticking it, or editing a finished task, doesn't add copies.

const REPEAT_LABELS = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };

export function isRepeating(task) {
  return Boolean(REPEAT_LABELS[task.recurrence]);
}

// "Daily", "Weekly", "Monthly", or '' for a task that doesn't repeat.
export function getRepeatLabel(task) {
  return REPEAT_LABELS[task.recurrence] || '';
}

// `step` days / weeks / months after `base`. Months keep the day of the month, or use the
// month's last day when it is shorter (Jan 31 -> Feb 28).
function stepDate(base, recurrence, step) {
  if (recurrence === 'daily') return addDays(base, step);
  if (recurrence === 'weekly') return addDays(base, step * 7);
  const year = base.getFullYear();
  const month = base.getMonth() + step;
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(base.getDate(), lastDay));
}

// The next occurrence's due date: one day / week / month after the task's due date, moved on
// further if that is not after today (so a task finished late doesn't repeat as overdue).
export function getNextDueDate(task, today = todayISO()) {
  const hasDate = /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate || '');
  const base = parseISODate(hasDate ? task.dueDate : today);
  for (let step = 1; ; step += 1) {
    const next = toISODate(stepDate(base, task.recurrence, step));
    if (next > today) return next;
  }
}

// True when the change from `before` (null for a new task) to `after` finishes a repeating
// task that hasn't added its next occurrence yet.
export function startsNextOccurrence(before, after) {
  return Boolean(after.completed && !before?.completed && isRepeating(after) && !after.nextId);
}

// The next occurrence of a repeating task.
export function createNextOccurrence(task, now = Date.now(), today = todayISO()) {
  const steps = normalizeSubtasks(task);
  const next = {
    ...task,
    id: `t_${now}_next`,
    dueDate: getNextDueDate(task, today),
    status: 'pending',
    completed: false,
    subtasks: steps.map((step) => step.title),
    subtasksDone: steps.map(() => false),
  };
  delete next.beforeDone;
  delete next.nextId;
  return next;
}

// Adds the next occurrence to the top of the list if `after` needs one, linking it with `nextId`.
function withNextOccurrence(tasks, before, after, now) {
  if (!startsNextOccurrence(before, after)) return tasks.map((task) => (task.id === after.id ? after : task));
  const next = createNextOccurrence(after, now);
  const linked = { ...after, nextId: next.id };
  return [next, ...tasks.map((task) => (task.id === after.id ? linked : task))];
}

// Applies `change` to one task in the list (and adds its next occurrence if that finished it).
export function updateTaskInList(tasks, id, change, now = Date.now()) {
  const before = tasks.find((task) => task.id === id);
  if (!before) return tasks;
  return withNextOccurrence(tasks, before, change(before), now);
}

// Adds a new task to the top of the list (a repeating task created as "Completed" also gets
// its next occurrence).
export function addTaskToList(tasks, task, now = Date.now()) {
  return withNextOccurrence([task, ...tasks], null, task, now);
}

// Extra toast text when a change adds a next occurrence: " Next one due tomorrow."
export function describeNextOccurrence(before, after) {
  if (!startsNextOccurrence(before, after)) return '';
  return ` Next one due ${formatDateLabel(getNextDueDate(after))}.`;
}
