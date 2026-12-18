export default function Loading() {
  return (
    <div role="status" aria-label="Loading workspace" className="o-loading">
      <div className="w-40 h-8 mb-3" />
      <div className="w-60 h-4 mb-8" />
      <div className="w-full h-12 mb-5" />
      <div className="o-collection">
        {[1, 2, 3].map((i) => (
          <span key={i} className="h-64" />
        ))}
      </div>
    </div>
  );
}
