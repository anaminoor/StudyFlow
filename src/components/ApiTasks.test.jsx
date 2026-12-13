import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StoreContext } from '../context/StoreContext.js';
import { ToastContext } from '../context/ToastContext.js';
import ApiTasks from './ApiTasks.jsx';

const TODOS = [
  { id: 1, todo: 'Read a book', completed: false },
  { id: 2, todo: 'Go for a walk', completed: true },
];

// What a successful fetch() resolves with: DummyJSON's { todos } body.
function okResponse(todos) {
  return Promise.resolve({ ok: true, json: () => Promise.resolve({ todos }) });
}

// Renders the panel with a fake store and toast; returns the addTask mock.
function renderApiTasks(tasks = []) {
  const addTask = vi.fn();
  render(
    <StoreContext.Provider value={{ tasks, addTask, firstName: 'Noor' }}>
      <ToastContext.Provider value={{ showToast: vi.fn() }}>
        <ApiTasks />
      </ToastContext.Provider>
    </StoreContext.Provider>,
  );
  return addTask;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ApiTasks', () => {
  it('shows loading, then an error with Retry, and Retry loads the list', async () => {
    const fetchMock = vi.fn()
      .mockImplementationOnce(() => Promise.reject(new Error('offline')))
      .mockImplementationOnce(() => okResponse(TODOS));
    vi.stubGlobal('fetch', fetchMock);
    renderApiTasks();

    expect(screen.getByRole('status')).toHaveTextContent('Loading sample tasks');
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load sample tasks');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Read a book')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows a message when the API returns no to-dos', async () => {
    vi.stubGlobal('fetch', vi.fn(() => okResponse([])));
    renderApiTasks();

    expect(await screen.findByText('No sample tasks are available right now.')).toBeInTheDocument();
  });

  it('marks to-dos that are already tasks, and imports the others', async () => {
    vi.stubGlobal('fetch', vi.fn(() => okResponse(TODOS)));
    const addTask = renderApiTasks([{ id: 't1', title: 'Read a book', importId: 1 }]);

    expect(await screen.findByRole('button', { name: 'Imported: Read a book' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Import: Go for a walk' }));
    expect(addTask).toHaveBeenCalledTimes(1);
    expect(addTask).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Go for a walk', status: 'completed', importId: 2 }),
    );
  });
});
