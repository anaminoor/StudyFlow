import { useContext } from 'react';
import { StoreContext } from '../context/StoreContext.js';
import { TimerContext } from '../context/TimerContext.js';
import { TIMER_MODE_OPTIONS } from '../data/options.js';
import { formatSessionTime, getDailyGoalProgress, getStudyPlan } from '../utils/study.js';
import GoalMeter from '../components/GoalMeter.jsx';
import { getRiskLevel } from '../utils/tasks.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import PageTitle from '../components/PageTitle.jsx';

const RING_LENGTH = 690; // circumference of the timer ring (matches stroke-dasharray in styles.css)
const HEADING_STYLE = { font: '700 24px Outfit, sans-serif', margin: '0 0 20px', color: 'var(--ink)' };
const CARD_HEADER_STYLE = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 };
const CARD_HINT_STYLE = { color: 'var(--muted)', fontSize: 11 };

const formatClock = (totalSeconds) =>
  `${String(Math.floor(totalSeconds / 60)).padStart(2, '0')}:${String(totalSeconds % 60).padStart(2, '0')}`;

export default function Study() {
  usePageTitle('Study Sessions — StudyFlow');
  const { tasks, studyHistory, user } = useContext(StoreContext);
  const timer = useContext(TimerContext);

  const plan = getStudyPlan(tasks);
  const goal = getDailyGoalProgress(studyHistory, user.dailyGoal);
  const history = studyHistory.slice(0, 8);
  const ringOffset = RING_LENGTH - RING_LENGTH * (timer.secondsLeft / timer.totalSeconds);

  return (
    <>
      <PageTitle title="Study Sessions" subtitle="Focus in Pomodoro blocks, pick a task to work on, and look back at past sessions." />
      <div className="study-layout">
        <div className="pomodoro-card">
          <h2 style={HEADING_STYLE}>Focus Timer</h2>
          <div className="timer-mode-selector">
            {TIMER_MODE_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`mode-btn${timer.mode === option.key ? ' active' : ''}`}
                aria-pressed={timer.mode === option.key}
                onClick={() => timer.selectMode(option.key)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="timer-circle-container">
            <svg className="timer-svg" viewBox="0 0 240 240" aria-hidden="true">
              <circle className="timer-bg-path" cx="120" cy="120" r="110" />
              <circle className="timer-progress-path" cx="120" cy="120" r="110" style={{ strokeDashoffset: ringOffset }} />
            </svg>
            <div className="timer-display">
              <div className="timer-time" role="timer" aria-live="off">{formatClock(timer.secondsLeft)}</div>
              <div className="timer-label">{timer.focusTask ? timer.focusTask.title : 'Deep Study Session'}</div>
            </div>
          </div>

          <div className="timer-controls">
            <button type="button" className="button button-primary timer-btn timer-btn-main" onClick={timer.toggle}>
              {timer.isRunning ? '⏸ Pause' : '▶ Start'}
            </button>
            <button type="button" className="button button-secondary timer-btn" onClick={timer.reset} title="Reset timer" aria-label="Reset timer">
              ↺
            </button>
          </div>
          <GoalMeter goal={goal} label="Today's focus study" />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="history-card">
            <div style={CARD_HEADER_STYLE}>
              <h3 style={{ margin: 0 }}>Focus Queue</h3>
              <small style={CARD_HINT_STYLE}>Pick a task for this session</small>
            </div>
            <div className="study-plan-list">
              {plan.length === 0 && <div className="mini-empty">No pending study blocks.</div>}
              {plan.map((task, index) => (
                <div className="plan-row" key={task.id}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{task.title}</strong>
                    <small>{task.subject} · {task.estimate || 60} min · {getRiskLevel(task).label}</small>
                  </div>
                  <button type="button" className="icon-btn" onClick={() => timer.selectFocusTask(task.id)} aria-label={`Focus on ${task.title}`}>
                    Use
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="history-card">
            <div style={CARD_HEADER_STYLE}>
              <h3 style={{ margin: 0 }}>Session History Log</h3>
              <small style={CARD_HINT_STYLE}>Past Pomodoros</small>
            </div>
            <div className="history-list">
              {history.length === 0 && (
                <div className="mini-empty">No study sessions logged yet. Complete a Pomodoro session to log it!</div>
              )}
              {history.map((item) => (
                <div className="history-item" key={item.id}>
                  <div>
                    <strong>{item.taskTitle}</strong>
                    <br />
                    <small style={{ color: 'var(--muted)' }}>{item.subject || 'General Study'} · {formatSessionTime(item)}</small>
                  </div>
                  <span className="priority low">{item.duration || 25} min</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
