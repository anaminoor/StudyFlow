import { useContext, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import { TaskModalContext } from '../context/TaskModalContext.js';
import { ToastContext } from '../context/ToastContext.js';
import ApiTasks from '../components/ApiTasks.jsx';
import PageTitle from '../components/PageTitle.jsx';
import TaskCard from '../components/TaskCard.jsx';
import { NO_FILTERS, TASK_FILTERS } from '../data/filters.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import {
  TASK_STATUSES,
  describeNextOccurrence,
  filterTasks,
  formatStatus,
  getRecommendationReason,
  getRecommendedTask,
  moveTaskToStatus,
  normalizeStatus,
} from '../utils/tasks.js';

export default function Tasks() {
  usePageTitle('Tasks — StudyFlow');
  const { tasks, moveTask } = useContext(StoreContext);
  const { openTaskModal } = useContext(TaskModalContext);
  const { showToast } = useContext(ToastContext);
  const { searchQuery } = useOutletContext(); // the header search box (AppLayout)
  const navigate = useNavigate();
  const [filters, setFilters] = useState(NO_FILTERS);

  const visibleTasks = filterTasks(tasks, filters, searchQuery);
  const recommendation = getRecommendedTask(tasks);

  const setFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  // "Break into steps" asks the AI Assistant page to break down the recommended task.
  const breakDownRecommended = () => {
    if (!recommendation) {
      showToast('No pending task to break down.');
      return;
    }
    navigate(`/ai?prompt=${encodeURIComponent(`Break down ${recommendation.title}`)}`);
  };

  // A task card was dropped on a column: move it to that column's status.
  const handleDrop = (event, status) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('text/plain');
    const task = tasks.find((item) => item.id === taskId);
    if (!task || normalizeStatus(task) === status) return;
    moveTask(taskId, status);
    showToast(`Task moved to ${formatStatus(status)}.${describeNextOccurrence(task, moveTaskToStatus(task, status))}`);
  };

  return (
    <>
      <PageTitle title="Task Management" subtitle="Organize, filter, and track all your academic assignments">
        <button type="button" className="button button-primary button-small" onClick={() => openTaskModal()}>
          + Add New Task
        </button>
      </PageTitle>

      <div className="task-toolbar">
        {TASK_FILTERS.map((group) => (
          <div className="filter-group" key={group.key}>
            <span className="filter-label">{group.label}</span>
            {group.options.map((option) => {
              const active = filters[group.key] === option.value;
              return (
                <button
                  type="button"
                  key={option.value}
                  className={`filter-chip${active ? ' active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setFilter(group.key, option.value)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div>
        {visibleTasks.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">✦</span>
            <h3>All caught up!</h3>
            <p>You have no tasks matching your filters. Take a break or create a new task to keep your momentum going!</p>
            <button type="button" className="button button-primary button-small" onClick={() => openTaskModal()}>
              + Add New Task
            </button>
          </div>
        ) : (
          <>
            <section className="smart-recommendation">
              <div>
                <span className="eyebrow">Smart next step</span>
                <h3>{recommendation?.title || 'No pending tasks'}</h3>
                <p>{getRecommendationReason(recommendation)}</p>
              </div>
              <button type="button" className="button button-secondary button-small" onClick={breakDownRecommended}>
                Break into steps
              </button>
            </section>

            <div className="kanban-board">
              {TASK_STATUSES.map((status) => {
                const columnTasks = visibleTasks.filter((task) => normalizeStatus(task) === status.key);
                return (
                  <section
                    key={status.key}
                    className="kanban-column"
                    data-status={status.key}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => handleDrop(event, status.key)}
                  >
                    <div className="kanban-heading">
                      <strong>{status.label}</strong>
                      <span className="count">{columnTasks.length}</span>
                    </div>
                    <div className="task-list-container">
                      {columnTasks.length === 0 ? (
                        <div className="mini-empty">Drop tasks here</div>
                      ) : (
                        columnTasks.map((task) => <TaskCard key={task.id} task={task} />)
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        )}
      </div>

      <ApiTasks />
    </>
  );
}
