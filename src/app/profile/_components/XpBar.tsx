// Owner: Grace. Level progress. XP only comes from donations and is never spent,
// unlike Quest Points, so shopping in the Cavern Shop cannot drain this bar.
const XP_PER_DONATION = 100;

export default function XpBar({ level, donations, nextLevelAt }: { level: number; donations: number; nextLevelAt: number }) {
  const filled = Math.min(donations, nextLevelAt);
  const xp = filled * XP_PER_DONATION;
  const goal = nextLevelAt * XP_PER_DONATION;
  const left = nextLevelAt - filled;

  return (
    <div className="px-card p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="px-h text-[0.6rem]">XP to LVL {level + 1}</h2>
        <span className="px-h text-[0.6rem] text-brand">{xp}/{goal}</span>
      </div>
      <div
        role="progressbar"
        aria-label={`XP to level ${level + 1}`}
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={xp}
        className="px-bar mt-3"
        style={{ gridTemplateColumns: `repeat(${nextLevelAt}, 1fr)` }}
      >
        {Array.from({ length: nextLevelAt }, (_, i) => <span key={i} data-on={i < filled || undefined} />)}
      </div>
      <p className="mt-2 text-sm text-muted">
        {left > 0 ? `${left} more ${left === 1 ? "donation" : "donations"} to level up` : "Ready to level up!"}
      </p>
    </div>
  );
}
