import { useEffect, useRef } from 'react';
import { SUBJECTS } from '../data/defaults.js';

const ROW_2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 };
const ROW_3 = { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 14 };

// The create/edit task popup. All values come from TaskModalProvider (a controlled form).
// TaskModalProvider only renders it while it is open (conditional rendering).
export default function TaskModal({ isEditing, form, onFieldChange, onSubmit, onClose }) {
  const titleInput = useRef(null);

  // Put the cursor in the title box when the popup opens.
  useEffect(() => {
    titleInput.current?.focus();
  }, []);

  // Escape closes the popup.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const bind = (field) => ({
    id: `modal-task-${field}`,
    value: form[field],
    onChange: (event) => onFieldChange(field, event.target.value),
  });

  return (
    <div className="modal-overlay">
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
        <div className="modal-header">
          <h3 id="modal-heading">{isEditing ? 'Edit Task' : 'Create New Task'}</h3>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label htmlFor="modal-task-title">Task Title</label>
            <input
              ref={titleInput}
              type="text"
              className="form-input"
              placeholder="e.g. Finish chemistry lab report"
              required
              {...bind('title')}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 14 }}>
            <label htmlFor="modal-task-subject">Subject / Category</label>
            <select className="form-input" {...bind('subject')}>
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>

          <div style={ROW_2}>
            <div className="form-group">
              <label htmlFor="modal-task-dueDate">Due Date</label>
              <input type="date" className="form-input" required {...bind('dueDate')} />
            </div>
            <div className="form-group">
              <label htmlFor="modal-task-priority">Priority</label>
              <select className="form-input" {...bind('priority')}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div style={ROW_3}>
            <div className="form-group">
              <label htmlFor="modal-task-status">Status</label>
              <select className="form-input" {...bind('status')}>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="modal-task-difficulty">Difficulty</label>
              <select className="form-input" {...bind('difficulty')}>
                <option value="1">1 - Easy</option>
                <option value="2">2</option>
                <option value="3">3 - Normal</option>
                <option value="4">4</option>
                <option value="5">5 - Hard</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="modal-task-estimate">Estimate</label>
              <input type="number" className="form-input" min="10" step="5" {...bind('estimate')} />
            </div>
          </div>

          <div style={ROW_2}>
            <div className="form-group">
              <label htmlFor="modal-task-recurrence">Repeat</label>
              <select className="form-input" {...bind('recurrence')}>
                <option value="none">None</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="modal-task-assignee">Assignee</label>
              <input type="text" className="form-input" placeholder="Noor" {...bind('assignee')} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 14 }}>
            <label htmlFor="modal-task-files">Files</label>
            <input type="text" className="form-input" placeholder="assignment.pdf, notes.docx" {...bind('files')} />
          </div>

          <div className="form-group" style={{ marginBottom: 20 }}>
            <label htmlFor="modal-task-notes">Notes / Description</label>
            <textarea className="form-input" placeholder="Add study notes or sub-tasks..." rows="3" {...bind('notes')} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button type="button" className="button button-secondary button-small" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button button-primary button-small">
              Save Task <span>→</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
