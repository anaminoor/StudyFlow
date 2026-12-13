import { useContext, useEffect, useState } from 'react';
import { StoreContext } from '../context/StoreContext.js';
import { ToastContext } from '../context/ToastContext.js';
import LoadingSpinner from './LoadingSpinner.jsx';
import { fetchSampleTasks } from '../utils/api.js';
import { addDays, toISODate } from '../utils/dates.js';
import { emptyTaskForm, formToTaskFields } from '../utils/taskForm.js';

// "Import sample tasks" panel on the Tasks page. It loads to-dos from a REST API
// (utils/api.js) and shows one of four states: loading, error (with Retry), empty, or the list.
export default function ApiTasks() {
  const { tasks, addTask, firstName } = useContext(StoreContext);
  const { showToast } = useContext(ToastContext);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [todos, setTodos] = useState([]);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0); // Retry adds 1, which runs the effect again

  // Imported tasks remember which to-do they came from (importId), so this list is worked
  // out from the saved tasks: it survives leaving the page, and deleting the task frees it.
  const importedIds = tasks.map((task) => task.importId);

  useEffect(() => {
    let ignore = false; // set when the page is left before the answer arrives

    async function loadTodos() {
      try {
        const items = await fetchSampleTasks();
        if (ignore) return;
        setTodos(items);
        setStatus('success');
      } catch (err) {
        if (ignore) return;
        setError(err.message);
        setStatus('error');
      }
    }

    loadTodos();
    return () => {
      ignore = true;
    };
  }, [attempt]);

  const retry = () => {
    setStatus('loading');
    setAttempt((count) => count + 1);
  };

  // A to-do becomes a StudyFlow task: the task form's defaults plus the to-do's text, due in a
  // week. addTask builds the full task with createTask (utils/tasks.js) and saves it.
  const importTodo = (todo) => {
    if (importedIds.includes(todo.id)) return;
    const form = {
      ...emptyTaskForm(firstName, toISODate(addDays(new Date(), 7))),
      title: todo.todo,
      status: todo.completed ? 'completed' : 'pending',
      notes: 'Imported from the DummyJSON sample tasks.',
    };
    addTask({ ...formToTaskFields(form, firstName), importId: todo.id });
    showToast(`"${todo.todo}" added to your tasks.`);
  };

  return (
    <section className="team-panel api-tasks">
      <div className="panel-heading">
        <h3>Import sample tasks</h3>
        <span className="count">from dummyjson.com</span>
      </div>

      {status === 'loading' && <LoadingSpinner label="Loading sample tasks…" />}

      {status === 'error' && (
        <div className="mini-empty" role="alert">
          <p>{error}</p>
          <button type="button" className="button button-secondary button-small" onClick={retry}>
            Retry
          </button>
        </div>
      )}

      {status === 'success' && todos.length === 0 && (
        <div className="mini-empty">No sample tasks are available right now.</div>
      )}

      {status === 'success' && todos.length > 0 && (
        <ul className="api-task-list">
          {todos.map((todo) => {
            const imported = importedIds.includes(todo.id);
            return (
              <li className="academic-item" key={todo.id}>
                <div>
                  <strong>{todo.todo}</strong>
                  <small>{todo.completed ? 'Completed' : 'Not started'}</small>
                </div>
                <button
                  type="button"
                  className="button button-primary button-small"
                  onClick={() => importTodo(todo)}
                  disabled={imported}
                  aria-label={imported ? `Imported: ${todo.todo}` : `Import: ${todo.todo}`}
                >
                  {imported ? 'Imported ✓' : 'Import'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
