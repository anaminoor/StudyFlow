import { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import { searchStudyItems } from '../utils/search.js';
import Icon from './Icon.jsx';

// Header search box with a dropdown of matching tasks, exams and notes.
// The typed text lives in AppLayout so the Tasks page can filter by it too.
export default function GlobalSearch({ query, onQueryChange }) {
  const { tasks, exams, notes } = useContext(StoreContext);
  const [isOpen, setIsOpen] = useState(false);
  const wrapper = useRef(null);

  const showResults = isOpen && query.trim() !== '';
  const results = showResults ? searchStudyItems({ tasks, exams, notes }, query) : [];

  // Close the dropdown when clicking anywhere outside the search box.
  useEffect(() => {
    if (!showResults) return undefined;
    const onMouseDown = (event) => {
      if (!wrapper.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [showResults]);

  return (
    <div className="search-bar-wrap" ref={wrapper}>
      <span className="search-icon"><Icon name="search" size={16} /></span>
      <input
        type="text"
        className="search-input"
        placeholder="Search tasks, subjects..."
        aria-label="Search tasks, exams and notes"
        value={query}
        onChange={(event) => {
          onQueryChange(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setIsOpen(false);
        }}
      />
      <div className={`global-search-results${showResults ? ' open' : ''}`}>
        {showResults && results.length === 0 && <div className="search-empty">No matching study items</div>}
        {results.map((result) => (
          <Link key={result.key} to={result.to} onClick={() => setIsOpen(false)}>
            <strong>{result.label}</strong>
            <span>{result.meta}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
