// Converting between a task and the values shown in the task form (TaskModal).
// Form values are kept as strings, because that's what inputs and selects give back.
import { todayISO } from './dates.js';
import { normalizeStatus } from './tasks.js';

export function emptyTaskForm(assignee = '', dueDate = todayISO()) {
  return {
    title: '',
    subject: 'Chemistry',
    dueDate,
    priority: 'medium',
    status: 'pending',
    difficulty: '3',
    estimate: '60',
    recurrence: 'none',
    assignee,
    files: '',
    notes: '',
  };
}

export function taskToForm(task) {
  return {
    title: task.title || '',
    subject: task.subject || 'Chemistry',
    dueDate: task.dueDate || todayISO(),
    priority: task.priority || 'medium',
    status: normalizeStatus(task),
    difficulty: String(task.difficulty || 3),
    estimate: String(task.estimate || 60),
    recurrence: task.recurrence || 'none',
    assignee: task.assignee || '',
    files: (Array.isArray(task.files) ? task.files : []).join(', '),
    notes: task.notes || '',
  };
}

// Form values -> the `fields` that addTask/editTask expect.
export function formToTaskFields(form, fallbackAssignee) {
  return {
    title: form.title.trim(),
    subject: form.subject,
    dueDate: form.dueDate,
    priority: form.priority,
    status: form.status,
    difficulty: Number(form.difficulty) || 3,
    estimate: Number(form.estimate) || 60,
    recurrence: form.recurrence || 'none',
    files: form.files.split(',').map((file) => file.trim()).filter(Boolean),
    assignee: form.assignee.trim() || fallbackAssignee,
    notes: form.notes.trim(),
  };
}
