// The round tick box used on task cards and the dashboard list.
// Works with the mouse and with the keyboard (Space / Enter).
export default function TaskCheckbox({ checked, label, onToggle }) {
  const handleKeyDown = (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      onToggle();
    }
  };

  return (
    <span
      className={`checkbox${checked ? ' checked' : ''}`}
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={handleKeyDown}
    >
      {checked ? '✓' : ''}
    </span>
  );
}
