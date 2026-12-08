import { useContext, useEffect, useState } from 'react';
import { TimerContext } from './TimerContext.js';
import { StoreContext } from './StoreContext.js';
import { ToastContext } from './ToastContext.js';
import { TIMER_MODES, getDailyGoalProgress } from '../utils/study.js';

const secondsFor = (mode) => TIMER_MODES[mode] * 60;
const secondsUntil = (time) => Math.max(0, Math.ceil((time - Date.now()) / 1000));

export default function TimerProvider({ children }) {
  const { user, tasks, studyHistory, logStudySession } = useContext(StoreContext);
  const { showToast } = useContext(ToastContext);

  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(secondsFor('focus'));
  const [endsAt, setEndsAt] = useState(null); // when the running session ends (ms); null = paused
  const [focusTaskId, setFocusTaskId] = useState(null);

  const isRunning = endsAt !== null;
  const focusTask = tasks.find((task) => task.id === focusTaskId) || null;
  const { dailyGoal } = user;

  // While running, work out the seconds left from the end time a few times a second.
  // Counting from the clock (instead of "minus one every second") keeps the timer accurate
  // even when the browser slows down timers in a background tab. Because of that, restarting
  // this interval (e.g. when you pick a different focus task) never loses any time.
  useEffect(() => {
    if (endsAt === null) return undefined;
    const tick = () => {
      const left = secondsUntil(endsAt);
      if (left > 0) {
        setSecondsLeft(left);
        return;
      }
      // Time's up: stop, save the session to the study history, and reset the clock.
      clearInterval(intervalId);
      setEndsAt(null);
      setSecondsLeft(secondsFor(mode));
      logStudySession({ focusTask, mode, minutes: TIMER_MODES[mode] });
      if (mode !== 'focus') {
        showToast('Break over! Ready for another focus session? 🎯');
        return;
      }
      // Did this session take today's study time past the daily goal?
      const goal = getDailyGoalProgress(studyHistory, dailyGoal);
      const goalReachedNow = !goal.reached && goal.minutes + TIMER_MODES.focus >= goal.goalMinutes;
      showToast(
        goalReachedNow
          ? 'Session complete — you reached your daily study goal! 🏆'
          : 'Pomodoro Session Complete! Take a well-deserved break! 🎉',
      );
    };
    const intervalId = setInterval(tick, 250);
    return () => clearInterval(intervalId); // stop ticking when paused, reset or finished
  }, [endsAt, mode, focusTask, studyHistory, dailyGoal, logStudySession, showToast]);

  const start = () => {
    setEndsAt(Date.now() + secondsLeft * 1000);
    const resuming = secondsLeft < secondsFor(mode);
    if (mode === 'focus') showToast(resuming ? 'Focus timer resumed.' : 'Focus timer started! Stay in the flow 🎯');
    else showToast(resuming ? 'Break resumed.' : 'Break started. Relax for a few minutes ☕');
  };

  const pause = () => {
    if (endsAt !== null) setSecondsLeft(secondsUntil(endsAt));
    setEndsAt(null);
  };

  const value = {
    mode,
    secondsLeft,
    totalSeconds: secondsFor(mode),
    isRunning,
    focusTask,
    toggle: () => (isRunning ? pause() : start()),
    reset: () => {
      setEndsAt(null);
      setSecondsLeft(secondsFor(mode));
    },
    selectMode: (nextMode) => {
      setMode(nextMode);
      setEndsAt(null);
      setSecondsLeft(secondsFor(nextMode));
    },
    selectFocusTask: (taskId) => {
      const task = tasks.find((item) => item.id === taskId);
      if (!task) return;
      setFocusTaskId(taskId);
      showToast(`Timer linked to ${task.title}.`);
    },
    // Stops the timer and unlinks the task. Called when someone logs in or out, so a session
    // is never saved to another account's history.
    stop: () => {
      setMode('focus');
      setEndsAt(null);
      setSecondsLeft(secondsFor('focus'));
      setFocusTaskId(null);
    },
  };

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}
