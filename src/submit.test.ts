import { describe, expect, it } from "vitest";
import { DEFAULT_ORDER } from "./storage";
import { buildMessage } from "./submit";

describe("buildMessage", () => {
  it("zawiera kluczowe dane zamówienia", () => {
    const m = buildMessage({ ...DEFAULT_ORDER, theme: "widok na morze", name: "Jan", email: "j@e.pl", consent: true });
    expect(m).toContain("50 × 70 cm");
    expect(m).toContain("185");
    expect(m).toContain("widok na morze");
  });
});
