// The big heading at the top of an app page. `children` go on the right (e.g. a button).
export default function PageTitle({ title, subtitle, children }) {
  return (
    <div className="page-title-row">
      <div>
        <h2 className="page-title">{title}</h2>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
