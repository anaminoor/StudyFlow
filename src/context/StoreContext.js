import { createContext } from 'react';

// Shared app data (user, tasks, teams, exams, notes, study history) and the actions that
// change it. The values come from StoreProvider. Read them in any component with:
//
//   const { tasks, addTask } = useContext(StoreContext);
export const StoreContext = createContext(null);
