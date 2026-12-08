import { createContext } from 'react';

// Toast notifications. Show one from any component with:
//
//   const { showToast } = useContext(ToastContext);
//   showToast('Task saved!');
export const ToastContext = createContext(null);
