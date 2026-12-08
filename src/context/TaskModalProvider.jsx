import { useContext, useState } from 'react';
import { TaskModalContext } from './TaskModalContext.js';
import { StoreContext } from './StoreContext.js';
import { ToastContext } from './ToastContext.js';
import TaskModal from '../components/TaskModal.jsx';
import { emptyTaskForm, formToTaskFields, taskToForm } from '../utils/taskForm.js';
import { applyTaskEdits, createTask, describeNextOccurrence } from '../utils/tasks.js';

// Owns the single task popup used by every app page (each HTML page had its own copy before).
export default function TaskModalProvider({ children }) {
  const { tasks, firstName, addTask, editTask } = useContext(StoreContext);
  const { showToast } = useContext(ToastContext);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null = creating a new task
  const [form, setForm] = useState(() => emptyTaskForm(firstName));

  const openTaskModal = (taskId = null, dueDate) => {
    const task = taskId ? tasks.find((item) => item.id === taskId) : undefined;
    setEditingId(task ? task.id : null);
    setForm(task ? taskToForm(task) : emptyTaskForm(firstName, dueDate));
    setIsOpen(true);
  };

  const closeTaskModal = () => setIsOpen(false);

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const fields = formToTaskFields(form, firstName);
    if (!fields.title) {
      showToast('Please enter a task title');
      return;
    }
    // The toasts mention it when finishing a repeating task adds the next one.
    if (editingId) {
      const task = tasks.find((item) => item.id === editingId);
      editTask(editingId, fields);
      showToast(`Task updated successfully! ✨${task ? describeNextOccurrence(task, applyTaskEdits(task, fields)) : ''}`);
    } else {
      addTask(fields);
      showToast(`New task created! 🚀${describeNextOccurrence(null, createTask(fields))}`);
    }
    setIsOpen(false);
  };

  return (
    <TaskModalContext.Provider value={{ openTaskModal, closeTaskModal }}>
      {children}
      {isOpen && (
        <TaskModal
          isEditing={Boolean(editingId)}
          form={form}
          onFieldChange={updateField}
          onSubmit={handleSubmit}
          onClose={closeTaskModal}
        />
      )}
    </TaskModalContext.Provider>
  );
}
