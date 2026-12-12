import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { StoreContext } from '../context/StoreContext.js';
import TaskDetail from './TaskDetail.jsx';

// Renders TaskDetail at the given address with the given tasks in the store.
function renderTaskDetail(path, tasks) {
  render(
    <StoreContext.Provider value={{ tasks }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/tasks/:taskId" element={<TaskDetail />} />
        </Routes>
      </MemoryRouter>
    </StoreContext.Provider>,
  );
}

describe('TaskDetail', () => {
  it('shows "Task not found" for an id that does not exist', () => {
    renderTaskDetail('/tasks/no-such-task', [
      { id: 't1', title: 'Finish chemistry lab report', subject: 'Chemistry', dueDate: '2026-12-12', priority: 'high' },
    ]);

    expect(screen.getByRole('heading', { name: 'Task not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to tasks/i })).toHaveAttribute('href', '/tasks');
    expect(screen.queryByText('Finish chemistry lab report')).not.toBeInTheDocument();
  });
});
