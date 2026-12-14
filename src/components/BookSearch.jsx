import { useState } from 'react';
import { SUBJECTS } from '../data/defaults.js';
import { MIN_QUERY_LENGTH, useBookSearch } from '../hooks/useBookSearch.js';

// One result card. If the book has no cover, or the cover image fails to load,
// a plain placeholder is shown instead.
function BookCard({ book }) {
  const [coverFailed, setCoverFailed] = useState(false);
  const showCover = book.coverUrl && !coverFailed;

  return (
    <li className="book-card">
      {showCover ? (
        <img className="book-cover" src={book.coverUrl} alt={`Cover of ${book.title}`} loading="lazy" onError={() => setCoverFailed(true)} />
      ) : (
        <div className="book-cover book-cover-fallback" aria-hidden="true">
          <span>{book.title.charAt(0).toUpperCase()}</span>
        </div>
      )}
      <div className="book-info">
        <strong>{book.title}</strong>
        <small>{book.author}</small>
        <small>{book.year ? `First published ${book.year}` : 'Year unknown'}</small>
        <a href={book.link} target="_blank" rel="noopener noreferrer" aria-label={`View ${book.title} on Open Library (opens in a new tab)`}>
          View on Open Library
        </a>
      </div>
    </li>
  );
}

// "Find Study Books" (Academics page): searches the Open Library REST API.
// The fetching, debounce and cancelling live in the useBookSearch hook; this component only
// shows the input and one of the states: hint, loading, error, empty or results.
export default function BookSearch() {
  const [query, setQuery] = useState('');
  const { status, books, error, searchedFor, retry } = useBookSearch(query);

  return (
    <section className="team-panel book-search" aria-labelledby="book-search-title">
      <div className="panel-heading">
        <h3 id="book-search-title">Find Study Books</h3>
        <span className="count">Open Library</span>
      </div>

      <form className="compact-form" role="search" onSubmit={(event) => event.preventDefault()}>
        <input
          className="form-input"
          type="search"
          placeholder="Search by title, author or topic..."
          aria-label="Search books"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="filter-group" role="group" aria-label="Search a subject">
          <span className="filter-label">Subjects</span>
          {SUBJECTS.map((subject) => (
            <button
              key={subject}
              type="button"
              className={`filter-chip${query === subject ? ' active' : ''}`}
              aria-pressed={query === subject}
              onClick={() => setQuery(subject)}
            >
              {subject}
            </button>
          ))}
        </div>
      </form>

      {status === 'idle' && (
        <div className="mini-empty">Type at least {MIN_QUERY_LENGTH} letters or pick a subject to find books.</div>
      )}

      {status === 'loading' && (
        <div className="book-status" role="status">
          <span className="book-spinner" aria-hidden="true" /> Searching Open Library...
        </div>
      )}

      {status === 'error' && (
        <div className="book-error" role="alert">
          <p>{error}</p>
          <button type="button" className="button button-secondary button-small" onClick={retry}>Retry</button>
        </div>
      )}

      {status === 'success' && books.length === 0 && (
        <div className="mini-empty">No books found for &ldquo;{searchedFor}&rdquo;. Try different words.</div>
      )}

      {status === 'success' && books.length > 0 && (
        <>
          <p className="book-results-label">
            {books.length} {books.length === 1 ? 'result' : 'results'} for &ldquo;{searchedFor}&rdquo;
          </p>
          <ul className="book-grid" aria-label="Book results">
            {books.map((book) => <BookCard key={book.key} book={book} />)}
          </ul>
        </>
      )}
    </section>
  );
}
