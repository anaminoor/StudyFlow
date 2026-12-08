import { createContext } from 'react';

// The Pomodoro timer. It lives above the pages, so a running session keeps going while
// you visit other pages. Read it with:
//
//   const timer = useContext(TimerContext);
//   timer.secondsLeft, timer.isRunning, timer.toggle(), timer.selectMode('short'), ...
export const TimerContext = createContext(null);
