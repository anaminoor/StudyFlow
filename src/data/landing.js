// Content for the landing page. Kept in arrays so the page builds itself with .map().

export const LANDING_NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About Us' },
  { href: '#contact', label: 'Contact Us' },
];

export const PROOF_AVATARS = [
  { letter: 'M', className: 'a1' },
  { letter: 'J', className: 'a2' },
  { letter: 'A', className: 'a3' },
  { letter: 'S', className: 'a4' },
];

// The tasks in the dashboard preview at the top of the page (sample content, not your data).
export const PREVIEW_TASKS = [
  { title: 'Finish chemistry lab report', subject: 'Chemistry', dot: 'red', due: 'Due today', priority: 'high', label: 'High', done: false },
  { title: 'Read chapter 6 notes', subject: 'Psychology', dot: 'purple', due: 'Completed', priority: 'done', label: 'Done', done: true },
  { title: 'Practice calculus problems', subject: 'Mathematics', dot: 'blue', due: 'Due tomorrow', priority: 'medium', label: 'Medium', done: false },
  { title: 'Research project sources', subject: 'History', dot: 'orange', due: 'Friday', priority: 'low', label: 'Low', done: false },
];

export const VALUE_WORDS = ['✦ focused', '◉ organized', '↗ on track', '✿ balanced'];

// Feature cards. `color` picks the card style (purple / yellow / mint).
// `preview` is the small example at the bottom of each card.
// `image` is empty for now. To add a picture to a card, import it and set it here, e.g.
//   import plannerImage from '../assets/planner.png';
//   { ..., image: plannerImage, imageAlt: 'Weekly planner screenshot' }
export const FEATURES = [
  {
    id: 'tasks',
    to: '/tasks',
    color: 'purple',
    icon: '✓',
    title: 'Smart task management',
    text: 'Add assignments, set priorities, and organize everything by subject.',
    image: null,
    preview: { type: 'task', checked: true, label: 'Complete biology worksheet', tag: 'High' },
  },
  {
    id: 'planner',
    to: '/calendar',
    color: 'yellow',
    icon: '▣',
    title: 'Weekly and monthly planner',
    text: 'See deadlines in a calendar view and plan each week around your real workload.',
    image: null,
    preview: {
      type: 'stats',
      items: [
        { top: 'MON', bottom: '2h study' },
        { top: 'TUE', bottom: '1h review' },
        { top: 'WED', bottom: '3h focus' },
      ],
    },
  },
  {
    id: 'assistant',
    to: '/ai',
    color: 'mint',
    icon: '✦',
    title: 'AI study assistant',
    text: 'Ask about pending work, priority, reminders, schedules, and assignment breakdowns.',
    image: null,
    preview: { type: 'chat', question: 'What should I work on?', answer: 'Start with the highest deadline risk.' },
  },
  {
    id: 'drag-and-drop',
    to: '/tasks',
    color: 'mint',
    icon: '↕',
    title: 'Drag-and-drop progress',
    text: 'Move tasks between Pending, In Progress, and Completed as your work advances.',
    image: null,
    preview: { type: 'task', checked: false, label: 'DBMS coding', tag: 'Team' },
  },
  {
    id: 'breakdown',
    to: '/ai',
    color: 'purple',
    icon: '☰',
    title: 'AI task breakdown',
    text: 'Turn large assignments like a DBMS project into research, design, coding, testing, docs, and presentation steps.',
    image: null,
    preview: { type: 'chat', question: 'Break down DBMS project', answer: 'Research · ERD · Design · Code' },
  },
  {
    id: 'team',
    to: '/team',
    color: 'yellow',
    icon: '◉',
    title: 'Team assignment hub',
    text: 'Create groups, assign members, chat, upload files, and monitor project completion.',
    image: null,
    preview: {
      type: 'stats',
      items: [
        { top: 'Lead', bottom: 'Noor' },
        { top: 'Files', bottom: '2' },
        { top: 'Done', bottom: '60%' },
      ],
    },
  },
];

export const ABOUT_POINTS = ['✓ Simple to use', '✓ Built for every subject'];

export const CONTACT_DETAILS = [
  { icon: '✉', label: 'Email us', value: 'hello@studyflow.com' },
  { icon: '◷', label: 'Support hours', value: 'Monday – Friday, 9am – 5pm' },
];
