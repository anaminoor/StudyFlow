import { useContext } from 'react';
import { StoreContext } from '../context/StoreContext.js';
import { ToastContext } from '../context/ToastContext.js';
import { ConfirmContext } from '../context/ConfirmContext.js';
import { describeNextOccurrence, toggleSubtaskAt, toggleTaskCompletion } from '../utils/tasks.js';

// Task actions plus the toast/confirm steps that go with them, shared by
// TaskCard and the dashboard's task list.
export function useTaskActions() {
  const { tasks, toggleTask, toggleSubtask, deleteTask } = useContext(StoreContext);
  const { showToast } = useContext(ToastContext);
  const { confirm } = useContext(ConfirmContext);

  // Each toast works out the change first (the same pure function the store uses), so it can
  // mention when finishing a repeating task adds the next one.
  const toggleTaskWithToast = (id) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    const after = toggleTaskCompletion(task);
    toggleTask(id);
    showToast(`${after.completed ? 'Task completed! Great job! 🎉' : 'Task marked pending.'}${describeNextOccurrence(task, after)}`);
  };

  const toggleStep = (id, index) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    const after = toggleSubtaskAt(task, index);
    toggleSubtask(id, index);
    const finished = after.completed && !task.completed;
    showToast(finished ? `All steps done — task completed! 🎉${describeNextOccurrence(task, after)}` : 'Step progress updated.');
  };

  // Asks first. Returns the Promise so callers can wait for it if they need to.
  const confirmDeleteTask = (id) => {
    const task = tasks.find((item) => item.id === id);
    const name = task ? task.title : 'this task';
    return confirm('Delete task?', `"${name}" will be permanently removed.`)
      .then(() => {
        deleteTask(id);
        showToast('Task removed.');
      })
      .catch(() => {}); // the user cancelled
  };

  return { toggleTaskWithToast, toggleStep, confirmDeleteTask };
}
