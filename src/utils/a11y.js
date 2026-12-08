// Props that make a non-button element (such as a calendar day) act like a button:
// it can be clicked, reached with Tab, and pressed with Enter or Space.
//   <div {...clickableProps(() => openDay(date))}>...</div>
export function clickableProps(onActivate) {
  return {
    role: 'button',
    tabIndex: 0,
    onClick: onActivate,
    onKeyDown: (event) => {
      if (event.target !== event.currentTarget) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onActivate();
      }
    },
  };
}
