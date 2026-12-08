import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Scrolls to the top when moving to another page, like a normal page load did before.
// (In-page links such as #about don't change the path, so they still scroll as expected.)
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
