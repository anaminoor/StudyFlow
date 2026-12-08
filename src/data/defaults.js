// Starting data used the first time the app runs (and after "Reset demo data").
// Moved from script.js; due dates now use local dates (see utils/dates.js).
import { addDays, toISODate } from '../utils/dates.js';

const inDays = (days) => toISODate(addDays(new Date(), days));

export const SUBJECTS = ['Chemistry', 'Psychology', 'Mathematics', 'History', 'Computer Science'];

export const DEFAULT_USER = {
  name: 'Noor Anami',
  email: 'noor@studyflow.edu',
  avatar: 'N',
  dailyGoal: 4, // hours of focus study per day (Settings)
  preferences: {
    reminders: true,
    sounds: true,
    theme: 'light',
    accent: 'royalblue',
  },
};

// The demo login shown on the login page. Its workspace starts with the sample data below
// (new accounts start empty). The id never changes; it names the account's saved data.
export const DEMO_ACCOUNT = {
  id: 'demo',
  name: DEFAULT_USER.name,
  email: DEFAULT_USER.email,
  password: 'password123',
};

export const DEFAULT_TASKS = [
  { id: 't1', title: 'Finish chemistry lab report', subject: 'Chemistry', dueDate: inDays(0), priority: 'high', difficulty: 4, estimate: 90, recurrence: 'none', files: ['lab-data.xlsx'], status: 'in-progress', notes: 'Include reaction kinetics and error analysis.', assignee: 'Noor', completed: false, subtasks: ['Review lab observations', 'Write analysis', 'Add citations'] },
  { id: 't2', title: 'Read chapter 6 notes', subject: 'Psychology', dueDate: inDays(0), priority: 'medium', difficulty: 2, estimate: 45, recurrence: 'weekly', files: [], status: 'completed', notes: 'Focus on cognitive development theories.', assignee: 'Noor', completed: true, subtasks: ['Highlight core theories', 'Make 5 flashcards'] },
  { id: 't3', title: 'Practice calculus problems', subject: 'Mathematics', dueDate: inDays(1), priority: 'medium', difficulty: 3, estimate: 75, recurrence: 'daily', files: [], status: 'pending', notes: 'Integration by parts exercises 1-15.', assignee: 'Noor', completed: false, subtasks: ['Solve odd problems', 'Check answers', 'Redo mistakes'] },
  { id: 't4', title: 'Research project sources', subject: 'History', dueDate: inDays(2), priority: 'low', difficulty: 2, estimate: 60, recurrence: 'none', files: ['source-list.docx'], status: 'pending', notes: 'Find 3 peer-reviewed articles on Industrial Revolution.', assignee: 'Aarav', completed: false, subtasks: ['Search library database', 'Save citations'] },
  { id: 't5', title: 'Complete DBMS Project', subject: 'Computer Science', dueDate: inDays(3), priority: 'high', difficulty: 5, estimate: 180, recurrence: 'none', files: ['project-brief.pdf'], status: 'in-progress', notes: 'Group project with schema, code, testing, docs, and presentation.', assignee: 'Team Alpha', completed: false, subtasks: ['Research', 'ER Diagram', 'Database Design', 'Coding', 'Testing', 'Documentation', 'Presentation'] },
];

// A week of 25-minute focus sessions, newest first, so the demo has a 7-day streak.
// `isoDate` is the real day of the session, so the Progress chart moves on as days pass.
const session = (id, taskTitle, subject, daysAgo, timestamp) => ({
  id, taskTitle, subject, duration: 25, mode: 'focus', timestamp, isoDate: inDays(-daysAgo),
});

export const DEFAULT_STUDY_HISTORY = [
  session('s1', 'Calculus Practice', 'Mathematics', 0, '2:15 PM'),
  session('s2', 'Chemistry Lab Report', 'Chemistry', 0, '11:05 AM'),
  session('s3', 'Psychology Reading', 'Psychology', 1, '4:30 PM'),
  session('s4', 'DBMS ER Diagram', 'Computer Science', 2, '6:10 PM'),
  session('s5', 'DBMS ER Diagram', 'Computer Science', 2, '5:40 PM'),
  session('s6', 'Industrial Revolution Sources', 'History', 3, '3:00 PM'),
  session('s7', 'Reaction Kinetics Revision', 'Chemistry', 4, '7:20 PM'),
  session('s8', 'Calculus Practice', 'Mathematics', 5, '10:00 AM'),
  session('s9', 'Cognitive Development Notes', 'Psychology', 6, '4:45 PM'),
];

export const DEFAULT_TEAMS = [
  {
    id: 'g1',
    name: 'DBMS Project Team',
    leader: 'Noor Anami',
    members: ['Noor', 'Aarav', 'Meera', 'Kabir'],
    files: ['ERD-draft.pdf', 'schema-notes.docx'],
    chat: [
      { author: 'Meera', message: 'Uploaded the ER diagram draft.' },
      { author: 'Noor', message: 'I will connect the schema to the task board.' },
    ],
  },
];

export const DEFAULT_EXAMS = [
  { id: 'e1', title: 'Chemistry Unit Test', subject: 'Chemistry', date: inDays(5), syllabus: 'Equilibrium, kinetics, and lab calculations', readiness: 55 },
  { id: 'e2', title: 'DBMS Viva', subject: 'Computer Science', date: inDays(7), syllabus: 'ER modeling, normalization, SQL queries', readiness: 40 },
];

export const DEFAULT_NOTES = [
  { id: 'n1', subject: 'Chemistry', title: 'Reaction Kinetics', body: 'Revise rate laws, catalysts, and error analysis before final report.' },
  { id: 'n2', subject: 'Computer Science', title: 'DBMS Checklist', body: 'Confirm ER diagram, schema constraints, sample data, and test queries.' },
];
