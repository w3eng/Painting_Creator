import { FRAME, RUSH, TECH } from "./catalog";
import { dimensions, formatPln, quote } from "./pricing";
import type { Order } from "./types";

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT;

export type SubmitResult = { ok: true } | { ok: false; error: string };

/** Czytelna treść maila z zamówieniem. */
export function buildMessage(o: Order): string {
  const [w, h] = dimensions(o);
  return [
    `Rozmiar: ${w} × ${h} cm`,
    `Technika: ${TECH[o.tech].n}`,
    `Rama: ${FRAME[o.frame].n}`,
    `Termin: ${RUSH[o.rush].n} (${RUSH[o.rush].d})`,
    `Cena: ${formatPln(quote(o))}`,
    `Motyw: ${o.theme}`,
  ].join("\n");
}

export async function submitOrder(o: Order, honeypot: string): Promise<SubmitResult> {
  if (!ENDPOINT) {
    return { ok: false, error: "Formularz nie ma skonfigurowanego adresu wysyłki (VITE_FORM_ENDPOINT)." };
  }
  const [w, h] = dimensions(o);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: o.name,
        email: o.email, // Formspree ustawia go jako adres do odpowiedzi
        _subject: `Nowe zamówienie obrazu: ${w} × ${h} cm`,
        message: buildMessage(o),
        _gotcha: honeypot, // pole-pułapka na boty, dla ludzi zawsze puste
      }),
    });
    return res.ok ? { ok: true } : { ok: false, error: `Serwer odrzucił zgłoszenie (kod ${res.status}).` };
  } catch {
    return { ok: false, error: "Brak połączenia. Sprawdź internet i spróbuj ponownie." };
  }
}
