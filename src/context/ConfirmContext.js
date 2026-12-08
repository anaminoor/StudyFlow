import { createContext } from 'react';

// "Are you sure?" dialog. confirm() returns a Promise that resolves when the user clicks
// Delete and rejects when they cancel (same as confirmAction() in the original script.js):
//
//   const { confirm } = useContext(ConfirmContext);
//   confirm('Delete task?', '"Essay" will be permanently removed.')
//     .then(() => deleteTask(id))
//     .catch(() => {}); // cancelled
export const ConfirmContext = createContext(null);
