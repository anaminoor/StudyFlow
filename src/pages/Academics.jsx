import { useContext, useState } from 'react';
import { StoreContext } from '../context/StoreContext.js';
import { ToastContext } from '../context/ToastContext.js';
import { ConfirmContext } from '../context/ConfirmContext.js';
import PageTitle from '../components/PageTitle.jsx';
import BookSearch from '../components/BookSearch.jsx';
import { SUBJECTS } from '../data/defaults.js';
import { sortExamsByDate } from '../utils/academics.js';
import { formatDateLabel } from '../utils/dates.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

const EMPTY_EXAM = { title: '', subject: SUBJECTS[0], date: '', readiness: '50', syllabus: '' };
const EMPTY_NOTE = { title: '', subject: SUBJECTS[0], body: '' };

function SubjectSelect({ id, value, onChange }) {
  return (
    <select className="form-input" id={id} value={value} onChange={onChange} aria-label="Subject">
      {SUBJECTS.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
    </select>
  );
}

export default function Academics() {
  usePageTitle('Academics — StudyFlow');
  const { exams, notes, addExam, deleteExam, addNote, deleteNote } = useContext(StoreContext);
  const { showToast } = useContext(ToastContext);
  const { confirm } = useContext(ConfirmContext);
  const [examForm, setExamForm] = useState(EMPTY_EXAM);
  const [noteForm, setNoteForm] = useState(EMPTY_NOTE);

  const updateExam = (field) => (event) => setExamForm((prev) => ({ ...prev, [field]: event.target.value }));
  const updateNote = (field) => (event) => setNoteForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleExamSubmit = (event) => {
    event.preventDefault();
    if (!examForm.title.trim()) return;
    addExam(examForm);
    setExamForm(EMPTY_EXAM);
    showToast('Exam added to your academic tracker.');
  };

  const handleNoteSubmit = (event) => {
    event.preventDefault();
    if (!noteForm.title.trim() || !noteForm.body.trim()) return;
    addNote(noteForm);
    setNoteForm(EMPTY_NOTE);
    showToast('Note saved for revision.');
  };

  // confirm() returns a Promise: it resolves on "Delete" and rejects on "Cancel".
  const handleDeleteExam = (exam) => {
    confirm('Delete exam?', `"${exam.title}" will be removed from your tracker.`)
      .then(() => {
        deleteExam(exam.id);
        showToast('Exam removed.');
      })
      .catch(() => {});
  };

  const handleDeleteNote = (note) => {
    confirm('Delete note?', `"${note.title}" will be permanently deleted.`)
      .then(() => {
        deleteNote(note.id);
        showToast('Note deleted.');
      })
      .catch(() => {});
  };

  return (
    <>
      <PageTitle title="Academic Center" subtitle="Track exams, syllabus readiness, and subject notes in one place." />

      <div className="academics-layout">
        <section className="team-panel">
          <div className="panel-heading"><h3>Exam Tracker</h3><span className="count">Readiness</span></div>
          <form className="compact-form" onSubmit={handleExamSubmit}>
            <input className="form-input" placeholder="Exam title" aria-label="Exam title" required value={examForm.title} onChange={updateExam('title')} />
            <SubjectSelect id="exam-subject" value={examForm.subject} onChange={updateExam('subject')} />
            <input className="form-input" type="date" aria-label="Exam date" required value={examForm.date} onChange={updateExam('date')} />
            <input className="form-input" type="number" min="0" max="100" aria-label="Readiness (%)" value={examForm.readiness} onChange={updateExam('readiness')} />
            <textarea className="form-input" placeholder="Syllabus topics" aria-label="Syllabus topics" rows="2" value={examForm.syllabus} onChange={updateExam('syllabus')} />
            <button className="button button-primary button-small" type="submit">Add Exam</button>
          </form>
          <div>
            {exams.length === 0 && <div className="mini-empty">Add your next test or viva.</div>}
            {sortExamsByDate(exams).map((exam) => {
              const readiness = Number(exam.readiness || 0);
              return (
                <article className="academic-item" key={exam.id}>
                  <div>
                    <strong>{exam.title}</strong>
                    <small>{exam.subject} · {formatDateLabel(exam.date)}</small>
                    <p>{exam.syllabus || 'No syllabus added yet.'}</p>
                  </div>
                  <div className="readiness-meter">
                    <span>{readiness}%</span>
                    <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${readiness}%` }} /></div>
                  </div>
                  <button type="button" className="icon-btn icon-btn-danger" onClick={() => handleDeleteExam(exam)} aria-label={`Delete exam: ${exam.title}`}>
                    Del
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        <section className="team-panel">
          <div className="panel-heading"><h3>Subject Notes</h3><span className="count">Quick notes</span></div>
          <form className="compact-form" onSubmit={handleNoteSubmit}>
            <input className="form-input" placeholder="Note title" aria-label="Note title" required value={noteForm.title} onChange={updateNote('title')} />
            <SubjectSelect id="note-subject" value={noteForm.subject} onChange={updateNote('subject')} />
            <textarea className="form-input" placeholder="Write note..." aria-label="Note" rows="4" required value={noteForm.body} onChange={updateNote('body')} />
            <button className="button button-primary button-small" type="submit">Save Note</button>
          </form>
          <div>
            {notes.length === 0 && <div className="mini-empty">Save quick revision notes here.</div>}
            {notes.map((note) => (
              <article className="note-item" key={note.id}>
                <div>
                  <strong>{note.title}</strong>
                  <small>{note.subject}</small>
                </div>
                <p>{note.body}</p>
                <button type="button" className="icon-btn icon-btn-danger" onClick={() => handleDeleteNote(note)} aria-label={`Delete note: ${note.title}`}>
                  Del
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>

      <BookSearch />
    </>
  );
}
