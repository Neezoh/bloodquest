"use client";

import { useHero } from "../_lib/hero-store";

export default function XpValue() {
  const { spendable } = useHero();
  return <>{spendable}</>;
}
