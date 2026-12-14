import { useContext, useState } from 'react';
import { StoreContext } from '../context/StoreContext.js';
import { TaskModalContext } from '../context/TaskModalContext.js';
import { WEEKDAY_NAMES, getItemsOnDate, getMonthDays, getWeekDays, shiftCalendar } from '../utils/calendar.js';
import { clickableProps } from '../utils/a11y.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import PageTitle from '../components/PageTitle.jsx';

const VIEWS = [
  { key: 'month', label: 'Month View' },
  { key: 'week', label: 'Week View' },
];

const CHIP_STYLE = { cursor: 'pointer' };

// A task on the calendar. Clicking it edits that task (instead of the day's "new task" click).
function TaskChips({ tasks, onPickTask }) {
  return tasks.map((task) => {
    const openTask = (event) => {
      event.stopPropagation();
      onPickTask(task.id);
    };
    return (
      <div
        key={task.id}
        className={`event-chip ${task.priority}`}
        title={`Edit task: ${task.title}`}
        role="button"
        tabIndex={0}
        style={CHIP_STYLE}
        onClick={openTask}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openTask(event);
          }
        }}
      >
        {task.title}
      </div>
    );
  });
}

function MonthView({ viewDate, data, onPickDate, onPickTask }) {
  const { blanks, days } = getMonthDays(viewDate);
  return (
    <>
      {WEEKDAY_NAMES.map((name) => <div key={name} className="calendar-day-header">{name}</div>)}
      {Array.from({ length: blanks }, (_, index) => <div key={`blank-${index}`} className="calendar-day-cell muted-cell" />)}
      {days.map(({ day, dateStr, isToday }) => {
        const items = getItemsOnDate(data, dateStr);
        return (
          <div
            key={dateStr}
            className={`calendar-day-cell${isToday ? ' today' : ''}`}
            {...clickableProps(() => onPickDate(dateStr))}
          >
            <span className="day-number">{day}</span>
            <TaskChips tasks={items.tasks} onPickTask={onPickTask} />
            {items.exams.map((exam) => (
              <div key={exam.id} className="event-chip exam" title={exam.title}>{exam.subject} exam</div>
            ))}
          </div>
        );
      })}
    </>
  );
}

function WeekView({ viewDate, data, onPickDate, onPickTask }) {
  return getWeekDays(viewDate).map(({ date, dateStr }) => {
    const items = getItemsOnDate(data, dateStr);
    const isEmpty = !items.tasks.length && !items.exams.length;
    return (
      <section key={dateStr} className="week-day-panel" {...clickableProps(() => onPickDate(dateStr))}>
        <strong>{date.toLocaleDateString(undefined, { weekday: 'short' })}</strong>
        <span>{date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
        <TaskChips tasks={items.tasks} onPickTask={onPickTask} />
        {items.exams.map((exam) => (
          <div key={exam.id} className="event-chip exam" title={exam.title}>{exam.title}</div>
        ))}
        {isEmpty && <small>No tasks planned</small>}
      </section>
    );
  });
}

export default function Calendar() {
  usePageTitle('Calendar — StudyFlow');
  const { tasks, exams } = useContext(StoreContext);
  const { openTaskModal } = useContext(TaskModalContext);
  const [view, setView] = useState('month');
  const [viewDate, setViewDate] = useState(() => new Date());

  // Clicking a day opens the task popup with that date filled in.
  const addTaskOn = (dateStr) => openTaskModal(null, dateStr);
  const ViewComponent = view === 'week' ? WeekView : MonthView;
  const periodLabel = view === 'week' ? 'week' : 'month';

  return (
    <>
      <PageTitle title="Calendar" subtitle="See every deadline and exam by month or week. Click a day to plan a task." />
      <div className="calendar-card">
        <div className="calendar-controls">
          <h3>{viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h3>
          <div className="calendar-nav-controls">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setViewDate((date) => shiftCalendar(date, view, -1))}
              title={`Previous ${periodLabel}`}
              aria-label={`Previous ${periodLabel}`}
            >
              ‹
            </button>
            <button type="button" className="button button-secondary button-small" onClick={() => setViewDate(new Date())}>
              Today
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setViewDate((date) => shiftCalendar(date, view, 1))}
              title={`Next ${periodLabel}`}
              aria-label={`Next ${periodLabel}`}
            >
              ›
            </button>
          </div>
          <div className="view-tabs">
            {VIEWS.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`tab-btn${view === option.key ? ' active' : ''}`}
                aria-pressed={view === option.key}
                onClick={() => setView(option.key)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="calendar-grid">
          <ViewComponent
            viewDate={viewDate}
            data={{ tasks, exams }}
            onPickDate={addTaskOn}
            onPickTask={(taskId) => openTaskModal(taskId)}
          />
        </div>
      </div>
    </>
  );
}
