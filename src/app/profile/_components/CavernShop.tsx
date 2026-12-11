"use client";

import Link from "next/link";
import { useState } from "react";
import { buy, equip, resetDemo, useHero, type Purchase } from "../_lib/hero-store";
import { DEFAULT_FRAME, findItem, rewards, upgrades, type Cosmetic, type Reward } from "../_lib/shop";

type Tab = "upgrades" | "rewards";

const kindLabel = { frame: "Avatar frame", title: "Profile title", theme: "Card theme" } as const;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
}

function Preview({ item }: { item: Cosmetic }) {
  if (item.kind === "frame")
    return <div className={`size-14 border-4 ${item.frameClass ?? DEFAULT_FRAME}`} aria-hidden />;
  if (item.kind === "theme")
    return (
      <div className="flex size-14 items-center justify-center border-4 border-ink" style={{ background: item.theme?.bg }} aria-hidden>
        <span className="px-h text-[0.5rem]" style={{ color: item.theme?.accent }}>LV</span>
      </div>
    );
  return (
    <div className="flex size-14 items-center justify-center border-4 border-ink bg-blush px-1 text-center text-xs leading-tight font-bold" aria-hidden>
      {item.title}
    </div>
  );
}

function Receipt({ purchase, onClose }: { purchase: Purchase; onClose?: () => void }) {
  const item = findItem(purchase.itemId) as Reward | undefined;
  return (
    <div className="px-card border-dashed p-5" role="status">
      <p className="px-h text-[0.55rem] text-muted">Reward voucher</p>
      <h3 className="px-h mt-2 text-xs leading-relaxed">{item?.name ?? "Reward"}</h3>
      <p className="text-muted">{item?.partner}</p>
      <p className="px-h my-4 border-4 border-ink bg-gold p-3 text-center text-sm tracking-widest select-all">{purchase.code}</p>
      <dl className="grid grid-cols-2 gap-1 text-sm">
        <dt className="text-muted">Redeemed</dt>
        <dd className="text-right">{formatDate(purchase.at)}</dd>
        <dt className="text-muted">Cost</dt>
        <dd className="text-right">{purchase.cost} pts</dd>
      </dl>
      <p className="mt-3 text-sm text-muted">Show this code at the partner counter.</p>
      {onClose && (
        <button type="button" onClick={onClose} className="px-btn px-btn-brand mt-4 w-full">Done</button>
      )}
    </div>
  );
}

export default function CavernShop() {
  const { state, spendable } = useHero();
  const [tab, setTab] = useState<Tab>("upgrades");
  const [confirming, setConfirming] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Purchase | null>(null);

  const vouchers = state.purchases.filter((p) => p.code).slice().reverse();

  const shortBy = (cost: number) => Math.max(0, cost - spendable);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link href="/profile" className="px-btn px-btn-light px-3!">&larr; Hero</Link>
        <span className="px-h border-4 border-ink bg-gold px-3 py-2 text-[0.6rem] shadow-[4px_4px_0_#3a0f14]" aria-live="polite">
          {spendable} pts
        </span>
      </div>

      <div>
        <h1 className="px-h text-sm md:text-lg">Cavern shop</h1>
        <p className="mt-1 text-muted">Spend Quest Points on hero upgrades and partner rewards.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:max-w-md" role="tablist">
        {(["upgrades", "rewards"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`px-btn px-2! text-[0.55rem]! ${tab === t ? "px-btn-brand" : "px-btn-light"}`}
          >
            {t === "upgrades" ? "Hero upgrades" : "Quest rewards"}
          </button>
        ))}
      </div>

      {tab === "upgrades" && (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {upgrades.map((item) => {
            const owned = state.owned.includes(item.id);
            const equipped = state.equipped[item.kind] === item.id;
            const need = shortBy(item.cost);
            return (
              <li key={item.id} className="px-card flex items-center gap-4 p-4">
                <Preview item={item} />
                <div className="min-w-0 flex-1">
                  <p className="px-h text-[0.5rem] text-muted">{kindLabel[item.kind]}</p>
                  <h2 className="font-bold leading-tight">{item.name}</h2>
                  <p className="text-sm text-muted">{owned ? "Owned" : `${item.cost} pts`}</p>
                  <div className="mt-2">
                    {equipped ? (
                      <button type="button" onClick={() => equip(item.kind, null)} className="px-btn px-btn-gold w-full px-2! text-[0.55rem]!">
                        Equipped
                      </button>
                    ) : owned ? (
                      <button type="button" onClick={() => equip(item.kind, item.id)} className="px-btn px-btn-light w-full px-2! text-[0.55rem]!">
                        Equip
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={need > 0}
                        onClick={() => buy(item)}
                        className="px-btn px-btn-brand w-full px-2! text-[0.55rem]! disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {need > 0 ? `Need ${need} more` : `Buy ${item.cost}`}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {tab === "rewards" && (
        <div className="space-y-5">
          {receipt && <Receipt purchase={receipt} onClose={() => setReceipt(null)} />}

          <ul className="grid gap-4 md:grid-cols-2">
            {rewards.map((item) => {
              const need = shortBy(item.cost);
              const isConfirming = confirming === item.id;
              return (
                <li key={item.id} className="px-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-bold leading-tight">{item.name}</h2>
                      <p className="text-sm text-muted">{item.partner}</p>
                    </div>
                    <span className="px-h shrink-0 text-[0.55rem] text-brand">{item.cost} pts</span>
                  </div>
                  <p className="mt-2 text-sm">{item.description}</p>
                  {isConfirming ? (
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <button type="button" onClick={() => setConfirming(null)} className="px-btn px-btn-light px-2! text-[0.55rem]!">
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = buy(item);
                          setConfirming(null);
                          if (res.ok) setReceipt(res.purchase);
                        }}
                        className="px-btn px-btn-brand px-2! text-[0.55rem]!"
                      >
                        Confirm
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={need > 0}
                      onClick={() => setConfirming(item.id)}
                      className="px-btn px-btn-gold mt-3 w-full px-2! text-[0.55rem]! disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {need > 0 ? `Need ${need} more pts` : "Redeem"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <section>
            <h2 className="px-h mb-3 text-xs">My vouchers</h2>
            {vouchers.length === 0 ? (
              <p className="text-muted">No vouchers yet. Redeem a reward to get a code.</p>
            ) : (
              <ul className="px-card divide-y-4 divide-blush">
                {vouchers.map((p) => {
                  const item = findItem(p.itemId);
                  return (
                    <li key={p.id} className="flex items-center justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <p className="font-bold">{item?.name}</p>
                        <p className="text-sm text-muted">{formatDate(p.at)}</p>
                      </div>
                      <span className="px-h shrink-0 text-[0.55rem] select-all">{p.code}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}

      <footer className="space-y-3 border-t-4 border-dashed border-muted pt-4 text-sm text-muted">
        <p>Spending points never lowers your LEVEL or DONATIONS. Sample rewards only.</p>
        <button
          type="button"
          onClick={() => {
            setReceipt(null);
            resetDemo();
          }}
          className="underline underline-offset-4"
        >
          Reset demo data
        </button>
      </footer>
    </div>
  );
}
