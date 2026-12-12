import { useContext } from 'react';
import { Link, useParams } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import PageTitle from '../components/PageTitle.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { parseISODate } from '../utils/dates.js';
import { TASK_STATUSES, normalizeStatus, normalizeSubtasks } from '../utils/tasks.js';

const DATE_FORMAT = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };

// One task on its own page: /tasks/:taskId (a dynamic route, see App.jsx).
// The task title on each TaskCard links here.
export default function TaskDetail() {
  const { taskId } = useParams(); // the ":taskId" part of the address
  const { tasks } = useContext(StoreContext);
  const task = tasks.find((item) => item.id === taskId);
  usePageTitle(task ? `${task.title} — StudyFlow` : 'Task Not Found — StudyFlow');

  const backLink = (
    <Link className="button button-secondary button-small" to="/tasks">
      ← Back to Tasks
    </Link>
  );

  if (!task) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">?</span>
        <h3>Task not found</h3>
        <p>This task doesn't exist. It may have been deleted, or the link is wrong.</p>
        {backLink}
      </div>
    );
  }

  const status = normalizeStatus(task);
  const statusLabel = TASK_STATUSES.find((item) => item.key === status)?.label || status;
  const steps = normalizeSubtasks(task);
  const doneCount = steps.filter((step) => step.done).length;

  return (
    <>
      <PageTitle title={task.title} subtitle="Task details">
        {backLink}
      </PageTitle>

      <section className="team-panel">
        <dl className="task-detail-grid">
          <div>
            <dt>Subject</dt>
            <dd>{task.subject}</dd>
          </div>
          <div>
            <dt>Due date</dt>
            <dd>{task.dueDate ? parseISODate(task.dueDate).toLocaleDateString(undefined, DATE_FORMAT) : 'No due date'}</dd>
          </div>
          <div>
            <dt>Priority</dt>
            <dd><span className={`priority ${task.priority}`}>{task.priority}</span></dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{statusLabel}</dd>
          </div>
        </dl>

        <h3 className="task-detail-heading">Notes</h3>
        <p className="task-detail-notes">{task.notes || 'No notes for this task.'}</p>

        <h3 className="task-detail-heading">Steps ({doneCount}/{steps.length} done)</h3>
        {steps.length === 0 ? (
          <div className="mini-empty">This task has no steps.</div>
        ) : (
          <ul className="task-detail-steps">
            {steps.map((step, index) => (
              <li key={`${index}-${step.title}`} className={step.done ? 'done-step' : ''}>
                <span>{step.done ? '✓' : '○'}</span> {step.title}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
