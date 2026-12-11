"use client";

import { useHero } from "../_lib/hero-store";

export default function PointsValue() {
  const { spendable } = useHero();
  return <>{spendable}</>;
}
