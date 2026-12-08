const ROW_STYLE = { marginBottom: 24 };
const TITLE_STYLE = { font: '700 28px Outfit, sans-serif', margin: '0 0 4px', color: 'var(--ink)' };
const SUBTITLE_STYLE = { color: 'var(--muted)', margin: 0, fontSize: 14 };

// The big heading at the top of an app page. `children` go on the right (e.g. a button).
export default function PageTitle({ title, subtitle, children }) {
  return (
    <div className="page-title-row" style={ROW_STYLE}>
      <div>
        <h2 style={TITLE_STYLE}>{title}</h2>
        <p style={SUBTITLE_STYLE}>{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
