"use client";

import { HEARD_FROM, type HeardFrom } from "@/lib/heard-from";

/** One-of-five choice (the five BloodQuest channels) shown as pixel buttons. Used on the sign-up form and in the one-time question. */
export default function HeardFromChoice({
  value,
  onChange,
  disabled = false,
}: {
  value: HeardFrom | "";
  onChange: (id: HeardFrom) => void;
  disabled?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label="Where did you hear about BloodQuest?" className="grid grid-cols-2 gap-2 [&>button:last-child:nth-child(odd)]:col-span-2">
      {HEARD_FROM.map((h) => {
        const on = value === h.id;
        return (
          <button
            key={h.id}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={disabled}
            onClick={() => onChange(h.id)}
            className={`px-h min-h-11 border-4 border-ink px-2 text-[0.5rem] leading-relaxed disabled:opacity-60 ${
              on ? "bg-brand text-white shadow-[3px_3px_0_#3a0f14]" : "bg-white text-ink hover:bg-blush"
            }`}
          >
            {h.label}
          </button>
        );
      })}
    </div>
  );
}
