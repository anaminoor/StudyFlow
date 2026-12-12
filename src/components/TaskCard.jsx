import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { TaskModalContext } from '../context/TaskModalContext.js';
import { useTaskActions } from '../hooks/useTaskActions.js';
import { formatDateLabel } from '../utils/dates.js';
import { getRepeatLabel, getRiskLevel, getSubjectDotClass, isRepeating, normalizeSubtasks } from '../utils/tasks.js';
import TaskCheckbox from './TaskCheckbox.jsx';

const DONE_TITLE_STYLE = { textDecoration: 'line-through', opacity: 0.6 };

// One task, as shown on the Tasks board and the Team page (renderTaskCard in script.js).
// Cards can be dragged onto a Kanban column; the column reads the task id from the drag data.
export default function TaskCard({ task }) {
  const { openTaskModal } = useContext(TaskModalContext);
  const { toggleTaskWithToast, toggleStep, confirmDeleteTask } = useTaskActions();

  const steps = normalizeSubtasks(task);
  const doneCount = steps.filter((step) => step.done).length;
  const stepPercent = steps.length ? Math.round((doneCount / steps.length) * 100) : 0;
  const risk = getRiskLevel(task);
  const files = Array.isArray(task.files) ? task.files : [];
  const dot = getSubjectDotClass(task.subject);

  return (
    <div
      className={`task-item-card subject-${dot}`}
      draggable
      onDragStart={(event) => event.dataTransfer.setData('text/plain', task.id)}
    >
      <div className="task-left">
        <TaskCheckbox
          checked={task.completed}
          label={`Mark "${task.title}" as ${task.completed ? 'not done' : 'done'}`}
          onToggle={() => toggleTaskWithToast(task.id)}
        />
        <div className="task-details">
          <Link className="task-title-link" to={`/tasks/${task.id}`}>
            <strong style={task.completed ? DONE_TITLE_STYLE : undefined}>{task.title}</strong>
          </Link>
          {task.notes && <p>{task.notes}</p>}

          <div className="task-meta">
            <span><b className={`dot ${dot}`} /> {task.subject}</span>
            <span>Due {formatDateLabel(task.dueDate)}</span>
            <span>{task.estimate || 60} min</span>
            <span>Difficulty {task.difficulty || 3}/5</span>
            {isRepeating(task) && <span title="Repeating task">↻ {getRepeatLabel(task)}</span>}
            <span>{task.assignee}</span>
          </div>

          {steps.length > 0 && (
            <>
              <div className="subtask-progress">
                <div>
                  <span>{doneCount}/{steps.length} steps</span>
                  <strong>{stepPercent}%</strong>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: `${stepPercent}%` }} />
                </div>
              </div>
              <div className="subtask-list">
                {steps.map((step, index) => (
                  <button
                    key={`${index}-${step.title}`}
                    type="button"
                    className={step.done ? 'done' : ''}
                    aria-pressed={step.done}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleStep(task.id, index);
                    }}
                  >
                    <span>{step.done ? '✓' : ''}</span>
                    {step.title}
                  </button>
                ))}
              </div>
            </>
          )}

          {files.length > 0 && (
            <div className="file-chip-list">
              {files.map((file, index) => <span key={`${index}-${file}`}>{file}</span>)}
            </div>
          )}
        </div>
      </div>

      <div className="task-actions">
        <div className="task-action-chips">
          <span className={`risk-chip ${risk.key}`}>{risk.label}</span>
          <span className={`priority ${task.completed ? 'done' : task.priority}`}>
            {task.completed ? 'Done' : task.priority}
          </span>
        </div>
        <div className="task-action-btns">
          <button
            type="button"
            className="icon-btn"
            onClick={() => openTaskModal(task.id)}
            title="Edit task"
            aria-label={`Edit task: ${task.title}`}
          >
            Edit
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            onClick={() => confirmDeleteTask(task.id)}
            title="Delete task"
            aria-label={`Delete task: ${task.title}`}
          >
            Del
          </button>
        </div>
      </div>
    </div>
  );
}
