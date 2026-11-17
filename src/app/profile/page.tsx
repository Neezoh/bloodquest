import PixelDrop from "@/components/PixelDrop";
import { donor } from "@/lib/sample-data";

export default function ProfilePage() {
  const rows = [
    ["Class", `Type ${donor.bloodType}`],
    ["Donations", String(donor.donations)],
    ["Level", String(donor.level)],
    ["Last quest", donor.lastDonation],
  ];
  return (
    <div className="space-y-5">
      <div className="px-card flex items-center gap-5 p-5">
        <div className="flex size-20 items-center justify-center border-4 border-ink bg-blush">
          <PixelDrop size={44} />
        </div>
        <div>
          <h1 className="px-h text-xs md:text-base">{donor.name}</h1>
          <p className="px-h mt-2 text-[0.6rem] text-brand">LVL {donor.level} donor</p>
        </div>
      </div>
      <dl className="px-card divide-y-4 divide-ink">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between p-4">
            <dt className="px-h text-[0.6rem] text-muted">{k}</dt>
            <dd className="text-xl font-bold">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
