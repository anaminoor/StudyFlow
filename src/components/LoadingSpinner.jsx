// A spinning circle with a label. Used while a lazy-loaded page downloads (the <Suspense>
// fallback in App.jsx) and while sample tasks load from the API (ApiTasks.jsx).
export default function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <div className="loading-box" role="status">
      <div className="load-spinner" />
      <p>{label}</p>
    </div>
  );
}
