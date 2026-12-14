import { describe, expect, it } from 'vitest';
import { filterTasks, getNextDueDate, getTaskStats, toggleSubtaskAt, toggleTaskCompletion } from './tasks.js';

const TASKS = [
  { id: 't1', title: 'Lab report', subject: 'Chemistry', priority: 'high', status: 'pending', completed: false, estimate: 60 },
  { id: 't2', title: 'Essay draft', subject: 'History', priority: 'low', status: 'in-progress', completed: false, estimate: 30 },
  { id: 't3', title: 'Problem set', subject: 'Mathematics', priority: 'medium', status: 'completed', completed: true, estimate: 45 },
];

describe('getTaskStats', () => {
  it('counts total, completed and pending tasks and the pending minutes', () => {
    expect(getTaskStats(TASKS)).toMatchObject({ total: 3, completed: 1, pending: 2, percent: 33, pendingMinutes: 90 });
  });

  it('returns 0% for an empty list instead of dividing by zero', () => {
    expect(getTaskStats([])).toMatchObject({ total: 0, percent: 0 });
  });
});

describe('filterTasks', () => {
  it('filters by subject, priority and status', () => {
    expect(filterTasks(TASKS, { subject: 'History' }).map((t) => t.id)).toEqual(['t2']);
    expect(filterTasks(TASKS, { priority: 'high' }).map((t) => t.id)).toEqual(['t1']);
    expect(filterTasks(TASKS, { status: 'completed' }).map((t) => t.id)).toEqual(['t3']);
  });

  it('matches the search text without caring about case', () => {
    expect(filterTasks(TASKS, {}, '  LAB ').map((t) => t.id)).toEqual(['t1']);
  });
});

describe('toggleTaskCompletion', () => {
  it('marks a task done and ticks every step', () => {
    const task = { id: 'a', status: 'in-progress', completed: false, subtasks: ['One', 'Two'], subtasksDone: [true, false] };
    const done = toggleTaskCompletion(task);
    expect(done).toMatchObject({ completed: true, status: 'completed', subtasksDone: [true, true] });
  });

  it('un-ticking restores the status and steps the task had before', () => {
    const task = { id: 'a', status: 'in-progress', completed: false, subtasks: ['One', 'Two'], subtasksDone: [true, false] };
    const reopened = toggleTaskCompletion(toggleTaskCompletion(task));
    expect(reopened).toMatchObject({ completed: false, status: 'in-progress', subtasksDone: [true, false] });
    expect(reopened).not.toHaveProperty('beforeDone');
  });
});

describe('toggleSubtaskAt', () => {
  it('completes the task when the last step is ticked', () => {
    const task = { id: 'a', status: 'pending', completed: false, subtasks: ['One', 'Two'], subtasksDone: [true, false] };
    expect(toggleSubtaskAt(task, 1)).toMatchObject({ completed: true, status: 'completed' });
  });
});

describe('getNextDueDate', () => {
  it('moves a weekly task on by one week', () => {
    expect(getNextDueDate({ recurrence: 'weekly', dueDate: '2026-03-02' }, '2026-03-02')).toBe('2026-03-09');
  });

  it('uses the last day of a shorter month for a monthly task', () => {
    expect(getNextDueDate({ recurrence: 'monthly', dueDate: '2026-01-31' }, '2026-01-31')).toBe('2026-02-28');
  });

  it('skips dates that are already past when the task was finished late', () => {
    expect(getNextDueDate({ recurrence: 'daily', dueDate: '2026-03-01' }, '2026-03-05')).toBe('2026-03-06');
  });
});
