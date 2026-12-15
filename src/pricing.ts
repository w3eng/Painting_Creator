import { FRAME, RUSH, SIZES, TECH } from "./catalog";
import type { Order } from "./types";

/** Wymiary w cm po uwzględnieniu orientacji: [szerokość, wysokość]. */
export function dimensions(o: Pick<Order, "size" | "orient">): [number, number] {
  const { w, h } = SIZES[o.size];
  return o.orient === "p" ? [w, h] : [h, w];
}

/** Czysta funkcja wyceny w zł, zaokrąglona do 5 zł. */
export function quote(o: Pick<Order, "size" | "tech" | "frame" | "rush">): number {
  const { w, h } = SIZES[o.size];
  const base = 80 + w * h * TECH[o.tech].rate;
  const frame = (FRAME[o.frame].k * 2 * (w + h)) / 10;
  return Math.round(((base + frame) * RUSH[o.rush].m) / 5) * 5;
}

export const formatPln = (n: number): string =>
  new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 0 }).format(n);
