// Owner: Grace. Hero page.
import { donor } from "@/lib/sample-data";
import HeroHeader from "./_components/HeroHeader";
import XpValue from "./_components/XpValue";

export default function ProfilePage() {
  const rows: [string, React.ReactNode][] = [
    ["Class", `Type ${donor.bloodType}`],
    ["Donations", String(donor.donations)],
    ["Level", String(donor.level)],
    ["Last quest", donor.lastDonation],
    ["Quest XP", <XpValue key="xp" />],
  ];
  return (
    <div className="space-y-5">
      <HeroHeader name={donor.name} stats={{ level: donor.level, donations: donor.donations }} />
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
