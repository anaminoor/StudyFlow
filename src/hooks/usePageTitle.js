import { useEffect } from 'react';

// Sets the browser tab title while a page is on screen:
//   usePageTitle('Tasks — StudyFlow');
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
