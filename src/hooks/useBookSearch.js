import { useCallback, useEffect, useRef, useState } from 'react';
import { searchBooks } from '../services/booksApi.js';

export const MIN_QUERY_LENGTH = 3;
export const DEBOUNCE_MS = 500;

// Searches Open Library for `query` and keeps track of the request.
//  - Debounce: the request is sent 500 ms after the user stops typing, not on every key.
//  - Cancel: when the query changes (or the page closes), the timer is cleared and the request
//    still on its way is cancelled with AbortController, so an old, slow reply can never
//    replace the newest results. The AbortError this causes is ignored.
//  - Queries shorter than 3 characters are not sent.
//  - retry() sends the same search again straight away (used by the "Retry" button).
//
// Returns { status, books, error, searchedFor, retry }, where status is
// 'idle' (nothing to search yet), 'loading', 'success' or 'error'.
export function useBookSearch(query) {
  const trimmed = query.trim();
  const [result, setResult] = useState({ status: 'idle', books: [], error: '', searchedFor: '' });
  const [attempt, setAttempt] = useState(0); // changing it re-runs the effect (retry)
  const skipDebounce = useRef(false);

  useEffect(() => {
    if (trimmed.length < MIN_QUERY_LENGTH) return undefined;

    const controller = new AbortController();
    const delay = skipDebounce.current ? 0 : DEBOUNCE_MS;
    skipDebounce.current = false;

    const timer = setTimeout(async () => {
      setResult((prev) => ({ ...prev, status: 'loading', error: '' }));
      try {
        const books = await searchBooks(trimmed, { signal: controller.signal });
        setResult({ status: 'success', books, error: '', searchedFor: trimmed });
      } catch (error) {
        if (error.name === 'AbortError') return; // a newer search replaced this one
        setResult({ status: 'error', books: [], error: error.message, searchedFor: trimmed });
      }
    }, delay);

    // Cleanup runs before the next search starts and when the component unmounts.
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, attempt]);

  const retry = useCallback(() => {
    skipDebounce.current = true;
    setResult((prev) => ({ ...prev, status: 'loading', error: '' }));
    setAttempt((count) => count + 1);
  }, []);

  // A query that is too short shows the hint instead of old results.
  if (trimmed.length < MIN_QUERY_LENGTH) {
    return { status: 'idle', books: [], error: '', searchedFor: '', retry };
  }
  return { ...result, retry };
}
