import { formatStudyTime } from '../utils/study.js';

// Today's focus study against the daily goal from Settings (Dashboard and Study pages).
// `goal` comes from getDailyGoalProgress() in utils/study.js.
export default function GoalMeter({ goal, label = 'Daily study goal' }) {
  return (
    <div className="goal-meter">
      <div className="goal-meter-header">
        <span>{label}</span>
        <strong>{formatStudyTime(goal.minutes)} / {formatStudyTime(goal.goalMinutes)}</strong>
      </div>
      <div
        className="progress-bar-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={goal.goalMinutes}
        aria-valuenow={Math.min(goal.minutes, goal.goalMinutes)}
      >
        <div className="progress-bar-fill" style={{ width: `${goal.percent}%` }} />
      </div>
    </div>
  );
}
