import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import { TaskModalContext } from '../context/TaskModalContext.js';
import { useTaskActions } from '../hooks/useTaskActions.js';
import TaskCheckbox from '../components/TaskCheckbox.jsx';
import { formatDateLabel, getTimeGreeting } from '../utils/dates.js';
import {
  formatStatus,
  getFocusTasks,
  getRecommendedTask,
  getSubjectDotClass,
  getTaskStats,
  getUrgentTasks,
} from '../utils/tasks.js';
import { getNextExam } from '../utils/academics.js';
import { formatStudyTime, getDailyGoalProgress, getStudyStreak } from '../utils/study.js';
import GoalMeter from '../components/GoalMeter.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

const PANEL_STYLE = { padding: 24, borderRadius: 20, border: '1px solid var(--line)', boxShadow: '0 8px 20px var(--line)' };
const SUMMARY_STYLE = { borderRadius: 20, padding: 24 };
const VIEW_ALL_STYLE = { color: 'var(--blue)', fontSize: 12, fontWeight: 600, textDecoration: 'none' };
const DONE_TITLE_STYLE = { textDecoration: 'line-through', opacity: 0.7 };

export default function Dashboard() {
  usePageTitle('Dashboard — StudyFlow');
  const { tasks, exams, studyHistory, user, firstName } = useContext(StoreContext);
  const { openTaskModal } = useContext(TaskModalContext);
  const { toggleTaskWithToast } = useTaskActions();

  const stats = getTaskStats(tasks);
  const urgentCount = getUrgentTasks(tasks).length;
  const recommended = getRecommendedTask(tasks);
  const nextExam = getNextExam(exams);
  const focusTasks = getFocusTasks(tasks); // unfinished tasks, soonest deadline first
  const streak = getStudyStreak(studyHistory); // days in a row with a focus session
  const goal = getDailyGoalProgress(studyHistory, user.dailyGoal); // today's study vs the Settings goal

  const statCards = [
    { label: 'Pending Tasks', value: stats.pending, icon: '✓', color: 'blue' },
    { label: 'Completed', value: stats.completed, icon: '✦', color: 'green' },
    { label: 'Current Streak', value: `${streak} day${streak === 1 ? '' : 's'}`, icon: '🔥', color: 'yellow' },
    { label: 'Study Load', value: `${Math.round((stats.pendingMinutes / 60) * 10) / 10} hrs`, icon: '◷', color: 'purple' },
  ];

  const insights = [
    { label: 'Deadline Risk', value: stats.atRisk, note: 'tasks need attention' },
    { label: 'Study Load', value: `${stats.pendingMinutes} min`, note: 'estimated pending work' },
    {
      label: 'Next Exam',
      value: nextExam?.subject || 'None',
      note: nextExam ? formatDateLabel(nextExam.date) : 'no exam scheduled',
    },
  ];

  return (
    <>

      <div className="greeting-card">
        <div className="greeting-text">
          <h2>{getTimeGreeting()}, <span>{firstName}</span>! 👋</h2>
          <p>
            {urgentCount
              ? `You have ${urgentCount} task${urgentCount === 1 ? '' : 's'} due soon. Let's make today count!`
              : 'No urgent deadlines today. Use the calm space to get ahead.'}
          </p>
        </div>
        <button type="button" className="button button-primary button-small" onClick={() => openTaskModal()}>
          + Add Task
        </button>
      </div>

      <div className="stats-grid">
        {statCards.map((card) => (
          <div className="stat-card" key={card.label}>
            <div className={`stat-icon icon-${card.color}-bg`}>{card.icon}</div>
            <div className="stat-info">
              <small>{card.label}</small>
              <strong>{card.value}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="insight-grid">
        {insights.map((insight) => (
          <div className="insight-card" key={insight.label}>
            <small>{insight.label}</small>
            <strong>{insight.value}</strong>
            <span>{insight.note}</span>
          </div>
        ))}
      </div>

      <div className="dash-content" style={{ marginTop: 0 }}>
        <div className="tasks-panel" style={PANEL_STYLE}>
          <div className="panel-heading">
            <h3>Today's Focus Tasks</h3>
            <Link to="/tasks" style={VIEW_ALL_STYLE}>View All →</Link>
          </div>
          <div>
            {focusTasks.length === 0 ? (
              <div className="empty-state" style={{ padding: 20 }}>
                <p>{tasks.length ? 'All caught up! Nothing left to do.' : 'No tasks yet! Add one above.'}</p>
              </div>
            ) : (
              focusTasks.map((task) => (
                <article className="task-row" key={task.id}>
                  <TaskCheckbox
                    checked={task.completed}
                    label={`Mark "${task.title}" as ${task.completed ? 'not done' : 'done'}`}
                    onToggle={() => toggleTaskWithToast(task.id)}
                  />
                  <div style={{ flex: 1 }}>
                    <strong style={task.completed ? DONE_TITLE_STYLE : undefined}>{task.title}</strong>
                    <small>
                      <b className={`dot ${getSubjectDotClass(task.subject)}`} /> {task.subject} · {formatStatus(task.status)} · Due {formatDateLabel(task.dueDate)}
                    </small>
                  </div>
                  <span className={`priority ${task.completed ? 'done' : task.priority}`}>
                    {task.completed ? 'Done' : task.priority}
                  </span>
                </article>
              ))
            )}
          </div>
        </div>

        <div className="summary-panel" style={SUMMARY_STYLE}>
          <h3>Your Daily Progress</h3>
          <div
            className="progress-ring"
            style={{ background: `conic-gradient(var(--blue) 0 ${stats.percent}%, var(--line) ${stats.percent}%)` }}
          >
            <div>
              <strong>{stats.percent}%</strong>
              <small>complete</small>
            </div>
          </div>
          <GoalMeter goal={goal} />
          <p>
            {goal.reached
              ? "Daily study goal reached — you're doing amazing! 🏆"
              : `${formatStudyTime(goal.goalMinutes - goal.minutes)} of focus study left to reach today's goal.`}
          </p>
          <div className="deadline-card">
            <span className="calendar-icon">▣</span>
            {recommended ? (
              <div>
                <small>AI RECOMMENDS</small>
                <strong>{recommended.title}</strong>
                <span>{recommended.subject} · {formatDateLabel(recommended.dueDate)}</span>
              </div>
            ) : (
              <div>
                <small>ALL DONE</small>
                <strong>No pending tasks</strong>
                <span>Enjoy the clean slate</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
