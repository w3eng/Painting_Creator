import { describe, expect, it } from "vitest";
import { dimensions, quote } from "./pricing";
import { validate } from "./validation";

const base = { size: "50x70", tech: "acr", frame: "none", rush: "std" } as const;

describe("quote", () => {
  it("liczy cenę bazową z powierzchni i techniki", () => {
    expect(quote(base)).toBe(185); // 80 + 3500 * 0.03
  });
  it("dolicza ramę wg obwodu", () => {
    expect(quote({ ...base, frame: "wood" })).toBe(215);
  });
  it("mnoży przez współczynnik terminu", () => {
    expect(quote({ ...base, rush: "fast" })).toBe(230);
  });
  it("zawsze zwraca wielokrotność 5", () => {
    expect(quote({ ...base, tech: "oil", frame: "black", rush: "exp" }) % 5).toBe(0);
  });
});

describe("dimensions", () => {
  it("zamienia wymiary przy orientacji poziomej", () => {
    expect(dimensions({ size: "50x70", orient: "l" })).toEqual([70, 50]);
  });
});

describe("validate", () => {
  it("zgłasza wszystkie błędy dla pustego formularza", () => {
    expect(Object.keys(validate({ theme: "", name: "", email: "", consent: false }))).toHaveLength(4);
  });
  it("przepuszcza poprawne dane", () => {
    const ok = { theme: "widok na morze", name: "Jan Kowalski", email: "jan@example.com", consent: true };
    expect(validate(ok)).toEqual({});
  });
});
