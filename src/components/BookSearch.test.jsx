import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import BookSearch from './BookSearch.jsx';

// fetch is mocked in every test, so no real request ever reaches Open Library. The default
// mock fails loudly if a test forgets to set its own reply.
let fetchMock;
const WAIT = { timeout: 2000 }; // longer than the 500 ms debounce

beforeEach(() => {
  fetchMock = vi.fn(() => Promise.reject(new Error('fetch was not mocked for this test')));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function jsonResponse(body, { ok = true, status = 200 } = {}) {
  return { ok, status, json: () => Promise.resolve(body) };
}

const SAMPLE_DOCS = [
  { key: '/works/OL1W', title: 'Calculus Made Easy', author_name: ['Silvanus P. Thompson'], first_publish_year: 1910, cover_i: 7 },
  { key: '/works/OL2W', title: 'Linear Algebra Done Right', author_name: ['Sheldon Axler'] },
];

function typeQuery(text) {
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search books' }), { target: { value: text } });
}

describe('BookSearch', () => {
  it('shows a hint and sends no request for fewer than 3 characters', async () => {
    render(<BookSearch />);
    typeQuery('ca');

    expect(screen.getByText(/type at least 3 letters/i)).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 700)); // wait past the debounce
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows a loading state while the request is on its way', async () => {
    fetchMock.mockReturnValue(new Promise(() => {})); // never answers
    render(<BookSearch />);
    typeQuery('calculus');

    expect(await screen.findByRole('status', {}, WAIT)).toHaveTextContent('Searching Open Library');
  });

  it('shows result cards with title, author, year, cover and link', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ docs: SAMPLE_DOCS }));
    render(<BookSearch />);
    typeQuery('calculus');

    expect(await screen.findByText('Calculus Made Easy', {}, WAIT)).toBeInTheDocument();
    expect(screen.getByText('2 results for “calculus”')).toBeInTheDocument();
    expect(screen.getByText('Silvanus P. Thompson')).toBeInTheDocument();
    expect(screen.getByText('First published 1910')).toBeInTheDocument();
    expect(screen.getByAltText('Cover of Calculus Made Easy')).toHaveAttribute(
      'src', 'https://covers.openlibrary.org/b/id/7-M.jpg',
    );
    // The second book has no cover id, so it gets the placeholder instead of an <img>.
    expect(screen.queryByAltText('Cover of Linear Algebra Done Right')).not.toBeInTheDocument();
    expect(screen.getByText('Year unknown')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view calculus made easy on open library/i })).toHaveAttribute(
      'href', 'https://openlibrary.org/works/OL1W',
    );
  });

  it('shows an empty state when no books match', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ docs: [] }));
    render(<BookSearch />);
    typeQuery('qwertyuiop');

    expect(await screen.findByText(/no books found for “qwertyuiop”/i, {}, WAIT)).toBeInTheDocument();
  });

  it('shows an error with a Retry button that searches again', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({}, { ok: false, status: 500 }))
      .mockResolvedValueOnce(jsonResponse({ docs: SAMPLE_DOCS }));
    render(<BookSearch />);
    typeQuery('calculus');

    const alert = await screen.findByRole('alert', {}, WAIT);
    expect(alert).toHaveTextContent('error 500');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Calculus Made Easy', {}, WAIT)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('waits until typing stops and sends one request for the last query', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ docs: SAMPLE_DOCS }));
    render(<BookSearch />);
    typeQuery('cal');
    typeQuery('calc');
    typeQuery('calculus');

    await screen.findByText('Calculus Made Easy', {}, WAIT);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(new URL(fetchMock.mock.calls[0][0]).searchParams.get('q')).toBe('calculus');
  });

  it('cancels the request still on its way when the query changes', async () => {
    fetchMock
      .mockReturnValueOnce(new Promise(() => {})) // first search never answers
      .mockResolvedValueOnce(jsonResponse({ docs: SAMPLE_DOCS }));
    render(<BookSearch />);
    typeQuery('algebra');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1), WAIT);
    const firstSignal = fetchMock.mock.calls[0][1].signal;
    expect(firstSignal.aborted).toBe(false);

    typeQuery('calculus');

    expect(firstSignal.aborted).toBe(true);
    expect(await screen.findByText('Calculus Made Easy', {}, WAIT)).toBeInTheDocument();
  });

  it('searches a subject when its quick-pick button is clicked', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ docs: SAMPLE_DOCS }));
    render(<BookSearch />);

    fireEvent.click(screen.getByRole('button', { name: 'Mathematics' }));

    expect(screen.getByRole('searchbox', { name: 'Search books' })).toHaveValue('Mathematics');
    expect(screen.getByRole('button', { name: 'Mathematics' })).toHaveAttribute('aria-pressed', 'true');
    await screen.findByText('Calculus Made Easy', {}, WAIT);
    expect(new URL(fetchMock.mock.calls[0][0]).searchParams.get('q')).toBe('Mathematics');
  });
});
