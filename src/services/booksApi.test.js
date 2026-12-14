import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getCoverUrl, searchBooks } from './booksApi.js';

// fetch is replaced with a mock in every test, so no real network request is made.
let fetchMock;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// A fake fetch Response.
function jsonResponse(body, { ok = true, status = 200 } = {}) {
  return { ok, status, json: () => Promise.resolve(body) };
}

describe('searchBooks', () => {
  it('requests the search URL and returns the books in the page format', async () => {
    fetchMock.mockResolvedValue(jsonResponse({
      docs: [
        { key: '/works/OL1W', title: 'Organic Chemistry', author_name: ['Jane Doe', 'Sam Roe'], first_publish_year: 1999, cover_i: 42 },
        { key: '/works/OL2W', title: 'No Extras' },
      ],
    }));

    const books = await searchBooks('organic chemistry');

    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe('https://openlibrary.org/search.json');
    expect(url.searchParams.get('q')).toBe('organic chemistry');
    expect(url.searchParams.get('limit')).toBe('8');
    expect(url.searchParams.get('fields')).toBe('key,title,author_name,first_publish_year,cover_i');

    expect(books).toEqual([
      {
        key: '/works/OL1W',
        title: 'Organic Chemistry',
        author: 'Jane Doe, Sam Roe',
        year: 1999,
        coverUrl: 'https://covers.openlibrary.org/b/id/42-M.jpg',
        link: 'https://openlibrary.org/works/OL1W',
      },
      {
        key: '/works/OL2W',
        title: 'No Extras',
        author: 'Unknown author',
        year: null,
        coverUrl: '',
        link: 'https://openlibrary.org/works/OL2W',
      },
    ]);
  });

  it('shortens a long author list to the first two names', async () => {
    fetchMock.mockResolvedValue(jsonResponse({
      docs: [{ key: '/works/OL3W', title: 'Chemistry', author_name: ['Brown', 'LeMay', 'Bursten', 'Murphy'] }],
    }));
    const [book] = await searchBooks('chemistry');
    expect(book.author).toBe('Brown, LeMay et al.');
  });

  it('passes the AbortController signal to fetch', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ docs: [] }));
    const controller = new AbortController();

    await searchBooks('history', { signal: controller.signal });

    expect(fetchMock.mock.calls[0][1].signal).toBe(controller.signal);
  });

  it('returns an empty list when nothing matches', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ numFound: 0, docs: [] }));
    await expect(searchBooks('zzzzqqq')).resolves.toEqual([]);
  });

  it('rejects with a clear message on an HTTP error', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, { ok: false, status: 503 }));
    await expect(searchBooks('mathematics')).rejects.toThrow(
      'Open Library could not complete the search (error 503). Please try again.',
    );
  });

  it('rejects with a clear message when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(searchBooks('mathematics')).rejects.toThrow('Could not reach Open Library');
  });

  it('passes a cancelled request through as an AbortError', async () => {
    fetchMock.mockRejectedValue(new DOMException('The operation was aborted.', 'AbortError'));
    await expect(searchBooks('mathematics')).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('getCoverUrl', () => {
  it('builds the medium cover URL, or an empty string without a cover id', () => {
    expect(getCoverUrl(123)).toBe('https://covers.openlibrary.org/b/id/123-M.jpg');
    expect(getCoverUrl(undefined)).toBe('');
  });
});
