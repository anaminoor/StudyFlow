// Exam and note helpers (Academics page).
import { todayISO } from './dates.js';

export function createExam({ title, subject, date, readiness, syllabus }, now = Date.now()) {
  return {
    id: 'e_' + now,
    title: String(title || '').trim(),
    subject: subject || 'General',
    date: date || todayISO(),
    readiness: Math.max(0, Math.min(100, Number(readiness) || 0)),
    syllabus: String(syllabus || '').trim(),
  };
}

export function createNote({ title, subject, body }, now = Date.now()) {
  return {
    id: 'n_' + now,
    title: String(title || '').trim(),
    subject: subject || 'General',
    body: String(body || '').trim(),
  };
}

// Earliest exam first. Dates are "YYYY-MM-DD", so text order is date order.
export function sortExamsByDate(exams) {
  return [...exams].sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

// The first exam from today on (exams that already happened are skipped).
export function getNextExam(exams, today = todayISO()) {
  return sortExamsByDate(exams).find((exam) => String(exam.date) >= today);
}
