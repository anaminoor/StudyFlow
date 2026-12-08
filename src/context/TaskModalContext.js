import { createContext } from 'react';

// Opens the create/edit task popup from any page inside the app layout:
//
//   const { openTaskModal } = useContext(TaskModalContext);
//   openTaskModal();                  // new task
//   openTaskModal(task.id);           // edit a task
//   openTaskModal(null, '2026-12-01'); // new task due on that date (calendar)
export const TaskModalContext = createContext(null);
