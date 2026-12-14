// Open Library book search (REST API). Docs: https://openlibrary.org/dev/docs/api/search
// No API key is needed. Only the search words are sent; nothing from your workspace.

const SEARCH_URL = 'https://openlibrary.org/search.json';
const COVER_URL = 'https://covers.openlibrary.org/b/id';
const BOOK_PAGE_URL = 'https://openlibrary.org';
const FIELDS = 'key,title,author_name,first_publish_year,cover_i';
const RESULT_LIMIT = 8;

// The cover image for a cover id, or '' when the book has no cover.
export function getCoverUrl(coverId) {
  return coverId ? `${COVER_URL}/${coverId}-M.jpg` : '';
}

// "A", "A, B", or "A, B et al." when there are more (some books list 10+ authors).
function formatAuthors(names) {
  if (!Array.isArray(names) || names.length === 0) return 'Unknown author';
  const shown = names.slice(0, 2).join(', ');
  return names.length > 2 ? `${shown} et al.` : shown;
}

// Turns one result from the API into the shape the page uses.
function toBook(doc) {
  return {
    key: doc.key,
    title: doc.title || 'Untitled',
    author: formatAuthors(doc.author_name),
    year: doc.first_publish_year || null,
    coverUrl: getCoverUrl(doc.cover_i),
    link: `${BOOK_PAGE_URL}${doc.key}`,
  };
}

// GET /search.json?q=<query>&limit=8&fields=...
// Resolves with a list of books (possibly empty). Rejects with an Error whose message can be
// shown to the user. Pass `signal` from an AbortController to cancel the request; a cancelled
// request rejects with an error named "AbortError".
export async function searchBooks(query, { signal } = {}) {
  const params = new URLSearchParams({ q: query, limit: String(RESULT_LIMIT), fields: FIELDS });

  let res;
  try {
    res = await fetch(`${SEARCH_URL}?${params}`, { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error; // cancelled on purpose: let the caller ignore it
    throw new Error('Could not reach Open Library. Check your internet connection and try again.', { cause: error });
  }

  // fetch() only rejects on network failure, so HTTP errors (404, 500, ...) are checked here.
  if (!res.ok) {
    throw new Error(`Open Library could not complete the search (error ${res.status}). Please try again.`);
  }

  let data;
  try {
    data = await res.json();
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Open Library sent a reply that could not be read. Please try again.', { cause: error });
  }
  return Array.isArray(data.docs) ? data.docs.map(toBook) : [];
}
