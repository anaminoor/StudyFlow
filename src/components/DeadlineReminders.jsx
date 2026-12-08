import { useContext } from 'react';
import { StoreContext } from '../context/StoreContext.js';
import { TaskModalContext } from '../context/TaskModalContext.js';
import { getUrgentTasks } from '../utils/tasks.js';
import { formatDateLabel } from '../utils/dates.js';

// Red banner at the top of every app page listing tasks due within 2 days.
// Hidden when there are none, or when reminders are turned off in Settings.
export default function DeadlineReminders() {
  const { tasks, user } = useContext(StoreContext);
  const { openTaskModal } = useContext(TaskModalContext);
  const urgent = getUrgentTasks(tasks);

  if (!urgent.length || user.preferences.reminders === false) return null;

  return (
    <section className="deadline-reminders">
      <div>
        <span className="eyebrow">Deadline reminders</span>
        <h3>
          {urgent.length} {urgent.length === 1 ? 'task needs' : 'tasks need'} attention
        </h3>
      </div>
      <div className="reminder-list">
        {urgent.slice(0, 3).map((task) => (
          <button key={task.id} type="button" onClick={() => openTaskModal(task.id)}>
            {task.title} <span>{formatDateLabel(task.dueDate)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
