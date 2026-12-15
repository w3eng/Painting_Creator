export const SIZES = {
  "30x40": { w: 30, h: 40 },
  "40x50": { w: 40, h: 50 },
  "50x70": { w: 50, h: 70 },
  "70x100": { w: 70, h: 100 },
  "100x100": { w: 100, h: 100 },
  "80x120": { w: 80, h: 120 },
} as const;
export type SizeId = keyof typeof SIZES;
export const SIZE_IDS = Object.keys(SIZES) as SizeId[];

export interface TechInfo { n: string; rate: number; c: [string, string] }
export const TECH = {
  oil: { n: "Olej na płótnie", rate: 0.045, c: ["#5a6b2a", "#d6a84a"] },
  acr: { n: "Akryl", rate: 0.03, c: ["#3f7a62", "#e0b83c"] },
  wat: { n: "Akwarela", rate: 0.022, c: ["#a9b98a", "#f0dcae"] },
} satisfies Record<string, TechInfo>;
export type TechId = keyof typeof TECH;

export interface FrameInfo { n: string; k: number; color: string; width: number }
export const FRAME = {
  none: { n: "Bez ramy", k: 0, color: "none", width: 0 },
  wood: { n: "Rama drewniana", k: 1.2, color: "#9a6b3f", width: 3 },
  black: { n: "Rama czarna", k: 1.5, color: "#111", width: 2.5 },
} satisfies Record<string, FrameInfo>;
export type FrameId = keyof typeof FRAME;

export interface RushInfo { n: string; m: number; d: string }
export const RUSH = {
  std: { n: "Standardowo", m: 1, d: "ok. 4 tygodni" },
  fast: { n: "Przyspieszone", m: 1.25, d: "ok. 2 tygodni" },
  exp: { n: "Ekspres", m: 1.5, d: "ok. 1 tygodnia" },
} satisfies Record<string, RushInfo>;
export type RushId = keyof typeof RUSH;
