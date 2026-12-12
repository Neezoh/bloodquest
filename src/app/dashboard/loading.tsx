// Shown straight away while an organiser page loads its data, so navigation never feels frozen.
function Block({ className = "" }: { className?: string }) {
  return <div className={`border-4 border-ink bg-blush motion-safe:animate-pulse ${className}`} />;
}

export default function DashboardLoading() {
  return (
    <div className="space-y-8" role="status" aria-label="Loading">
      <header className="space-y-3">
        <Block className="h-6 w-24" />
        <Block className="h-8 w-full max-w-md" />
        <Block className="h-5 w-full max-w-xs" />
      </header>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Block key={i} className="h-24" />
        ))}
      </div>
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <Block key={i} className="h-16" />
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
