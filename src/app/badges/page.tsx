import PixelDrop from "@/components/PixelDrop";
import { badges } from "@/lib/sample-data";

export default function BadgesPage() {
  const earned = badges.filter((b) => b.earned).length;
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <h1 className="px-h text-sm md:text-lg">Badges</h1>
        <span className="px-h text-[0.6rem] text-muted">{earned}/{badges.length} unlocked</span>
      </div>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
        {badges.map((b) => (
          <div key={b.id} className={`px-card p-4 text-center ${b.earned ? "" : "opacity-60 grayscale"}`}>
            <div className={`mx-auto mb-3 flex size-20 items-center justify-center border-4 border-ink ${b.earned ? "bg-gold" : "bg-blush"}`}>
              <PixelDrop size={40} dim={!b.earned} />
            </div>
            <h2 className="px-h text-[0.6rem] leading-relaxed">{b.name}</h2>
            <p className="mt-2 text-sm text-muted">{b.earned ? b.description : "???"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
