// Filter chips on the Tasks page. `key` is the task field the group filters by.
export const TASK_FILTERS = [
  {
    key: 'subject',
    label: 'Subject:',
    options: [
      { value: 'all', label: 'All' },
      { value: 'Chemistry', label: 'Chemistry' },
      { value: 'Psychology', label: 'Psychology' },
      { value: 'Mathematics', label: 'Math' },
      { value: 'History', label: 'History' },
      { value: 'Computer Science', label: 'CS' },
    ],
  },
  {
    key: 'priority',
    label: 'Priority:',
    options: [
      { value: 'all', label: 'All' },
      { value: 'high', label: 'High' },
      { value: 'medium', label: 'Medium' },
      { value: 'low', label: 'Low' },
    ],
  },
  {
    key: 'status',
    label: 'Status:',
    options: [
      { value: 'all', label: 'All' },
      { value: 'pending', label: 'Pending' },
      { value: 'in-progress', label: 'In Progress' },
      { value: 'completed', label: 'Completed' },
    ],
  },
];

export const NO_FILTERS = { subject: 'all', priority: 'all', status: 'all' };
