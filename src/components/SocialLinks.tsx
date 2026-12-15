// BloodQuest's official social channels. Links open in a new tab.
// (Tracking parameters from the "share" links were removed; the links point to the same pages.)
export const SOCIALS = [
  { name: "TikTok", handle: "@bloodquestt", href: "https://www.tiktok.com/@bloodquestt" },
  { name: "Instagram", handle: "@bloodquest_", href: "https://www.instagram.com/bloodquest_" },
  { name: "Facebook", handle: "BloodQuest", href: "https://www.facebook.com/share/1CZTfmsFxS/" },
  { name: "WhatsApp Channel", handle: "Join the channel", href: "https://whatsapp.com/channel/0029Vb9GlrXA89MoHjTie900" },
  { name: "Telegram Channel", handle: "@BloodQuest_official", href: "https://t.me/BloodQuest_official" },
] as const;

// variant "card": the home page section. variant "compact": a short row for the sign-in screen.
export default function SocialLinks({ variant = "card" }: { variant?: "card" | "compact" }) {
  if (variant === "compact") {
    return (
      <nav aria-label="BloodQuest on social media" className="w-full max-w-md text-center">
        <p className="px-h text-[0.55rem] text-white">Visit our socials</p>
        <ul className="mt-3 flex flex-wrap justify-center gap-2">
          {SOCIALS.map((s) => (
            <li key={s.name}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="px-h flex min-h-11 items-center border-4 border-ink bg-white px-3 text-[0.5rem] text-ink hover:bg-blush"
              >
                {s.name.replace(" Channel", "")}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <section className="px-card space-y-4 p-5" aria-labelledby="socials-title">
      <div className="space-y-1">
        <h2 id="socials-title" className="px-h text-xs md:text-sm">Visit our socials</h2>
        <p className="text-muted">Follow BloodQuest for drive dates, tips and news.</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {SOCIALS.map((s) => (
          <li key={s.name}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-14 flex-col justify-center border-4 border-ink bg-white px-4 py-2 hover:bg-blush"
            >
              <span className="px-h text-[0.6rem]">{s.name}</span>
              <span className="text-sm text-muted">{s.handle}</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
