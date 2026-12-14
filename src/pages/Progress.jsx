import { useContext } from 'react';
import { StoreContext } from '../context/StoreContext.js';
import { getWeeklyStudyMinutes } from '../utils/study.js';
import { getSubjectProgress } from '../utils/tasks.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import PageTitle from '../components/PageTitle.jsx';

export default function Progress() {
  usePageTitle('Progress — StudyFlow');
  const { tasks, studyHistory } = useContext(StoreContext);
  const week = getWeeklyStudyMinutes(studyHistory); // last 7 days, oldest first
  const subjects = getSubjectProgress(tasks);
  const chartSummary = `Study minutes, last 7 days: ${week.map((day) => day.minutes).join(', ')}`;

  return (
    <>
      <PageTitle title="Progress" subtitle="Your study time this week and how far along each subject is." />
      <div className="analytics-grid">
        <div className="chart-card">
          <h3>Weekly Study Minutes</h3>
          <div className="bar-chart" role="img" aria-label={chartSummary}>
            {week.map((day, index) => (
              <div className="chart-column" key={index}>
                <span className="chart-value">{day.minutes ? `${day.minutes}m` : ''}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ height: `${day.height}%` }} title={`${day.minutes} min`} />
                </div>
                <span className="chart-label">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <h3>Subject Progress Breakdown</h3>
          <div>
            {subjects.map((item) => (
              <div className="subject-progress-item" key={item.subject}>
                <div className="subject-progress-header">
                  <span>{item.subject}</span>
                  <span>{item.percent}%</span>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: `${item.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
