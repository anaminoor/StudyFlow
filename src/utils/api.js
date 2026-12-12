// Talking to a REST API. DummyJSON is a free practice API that returns sample to-dos:
//   GET https://dummyjson.com/todos?limit=10
//   -> { todos: [{ id, todo, completed, userId }, ...], total, skip, limit }
const SAMPLE_TASKS_URL = 'https://dummyjson.com/todos?limit=10';

// Resolves with an array of to-dos, or throws an Error with a message we can show the user.
export async function fetchSampleTasks() {
  try {
    const response = await fetch(SAMPLE_TASKS_URL);
    // fetch only rejects when there's no connection; a 404 or 500 still "succeeds", so check it.
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
    const data = await response.json();
    return Array.isArray(data.todos) ? data.todos : [];
  } catch (error) {
    // A friendly message for the screen; the original error is kept as `cause` for debugging.
    throw new Error('Could not load sample tasks. Check your internet connection and try again.', { cause: error });
  }
}
