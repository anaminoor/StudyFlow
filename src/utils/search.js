// Global search across tasks, exams and notes (the header search box).
import { formatDateLabel } from './dates.js';
import { taskMatchesSearch } from './tasks.js';

// Returns up to 11 results: [{ key, label, meta, to }], where `to` is the page to open.
export function searchStudyItems({ tasks, exams, notes }, query) {
  const value = query.trim().toLowerCase();
  if (!value) return [];
  const matches = (parts) => parts.join(' ').toLowerCase().includes(value);

  const taskRows = tasks
    .filter((task) => taskMatchesSearch(task, value))
    .slice(0, 5)
    .map((task) => ({
      key: `task-${task.id}`,
      label: task.title,
      meta: `Task · ${task.subject} · ${formatDateLabel(task.dueDate)}`,
      to: '/tasks',
    }));

  const examRows = exams
    .filter((exam) => matches([exam.title, exam.subject, exam.syllabus]))
    .slice(0, 3)
    .map((exam) => ({
      key: `exam-${exam.id}`,
      label: exam.title,
      meta: `Exam · ${exam.subject} · ${formatDateLabel(exam.date)}`,
      to: '/academics',
    }));

  const noteRows = notes
    .filter((note) => matches([note.title, note.subject, note.body]))
    .slice(0, 3)
    .map((note) => ({
      key: `note-${note.id}`,
      label: note.title,
      meta: `Note · ${note.subject}`,
      to: '/academics',
    }));

  return [...taskRows, ...examRows, ...noteRows];
}
