import type { Order } from "./types";

const KEY = "obraz-szkic-v1";

export const DEFAULT_ORDER: Order = {
  size: "50x70", orient: "p", tech: "acr", frame: "none", rush: "std",
  theme: "", name: "", email: "", consent: false,
};

export interface Draft { order: Order; step: number }

function isDraft(p: unknown): p is { order: Partial<Order>; step: number } {
  return typeof p === "object" && p !== null && "order" in p && "step" in p;
}

export function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p: unknown = JSON.parse(raw);
      if (isDraft(p)) {
        return { order: { ...DEFAULT_ORDER, ...p.order }, step: Math.min(3, Math.max(0, Number(p.step) | 0)) };
      }
    }
  } catch { /* brak dostępu do storage albo uszkodzony JSON: start od zera */ }
  return { order: { ...DEFAULT_ORDER }, step: 0 };
}

export function saveDraft(d: Draft): void {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignoruj */ }
}

export function clearDraft(): void {
  try { localStorage.removeItem(KEY); } catch { /* ignoruj */ }
}
