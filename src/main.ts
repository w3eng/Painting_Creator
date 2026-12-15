import "./style.css";
import { FRAME, RUSH, SIZES, SIZE_IDS, TECH } from "./catalog";
import { dimensions, formatPln, quote } from "./pricing";
import { clearDraft, DEFAULT_ORDER, loadDraft, saveDraft } from "./storage";
import type { Errors, Order, RadioKey, TextKey } from "./types";
import { submitOrder } from "./submit";
import { validate } from "./validation";

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Brak elementu #${id}`);
  return el as T;
};
const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ESC[c] ?? c);

const NAMES = ["Format", "Technika i rama", "Motyw i kontakt", "Podsumowanie"] as const;
const RADIO_KEYS: readonly string[] = ["size", "orient", "tech", "frame", "rush"];
const TEXT_KEYS: readonly string[] = ["theme", "name", "email"];
const isRadioKey = (k: string): k is RadioKey => RADIO_KEYS.includes(k);
const isTextKey = (k: string): k is TextKey => TEXT_KEYS.includes(k);

const draft = loadDraft();
let order: Order = draft.order;
let step = draft.step;
let errors: Errors = {};
let sent = false;
let sending = false;
let submitError = "";
const persist = (): void => saveDraft({ order, step });

function option(name: string, value: string, label: string): string {
  const checked = (order as unknown as Record<string, unknown>)[name] === value ? "checked" : "";
  return `<label class="opt"><input type="radio" name="${name}" value="${value}" ${checked}><span>${label}</span></label>`;
}
function radios<T>(name: RadioKey, items: Record<string, T>, fmt: (v: T) => string): string {
  return `<div class="opts">${Object.entries(items).map(([k, v]) => option(name, k, fmt(v))).join("")}</div>`;
}
const fieldErr = (k: keyof Errors): string => errors[k] ?? "";

function stepHtml(): string {
  if (step === 0) {
    const sizes = SIZE_IDS.map((id) => option("size", id, `${SIZES[id].w} × ${SIZES[id].h}`)).join("");
    return `<fieldset><legend>Rozmiar (cm)</legend><div class="opts">${sizes}</div></fieldset>
    <fieldset><legend>Orientacja</legend><div class="opts">${option("orient", "p", "Pionowo")}${option("orient", "l", "Poziomo")}</div></fieldset>`;
  }
  if (step === 1) {
    return `<fieldset><legend>Technika</legend>${radios("tech", TECH, (v) => v.n)}</fieldset>
    <fieldset><legend>Rama</legend>${radios("frame", FRAME, (v) => v.n)}</fieldset>
    <fieldset><legend>Termin realizacji</legend>${radios("rush", RUSH, (v) => `${v.n}<small>${v.d}</small>`)}</fieldset>`;
  }
  if (step === 2) {
    return `<label class="f">Opisz motyw
    <textarea id="theme" rows="4" aria-invalid="${!!errors.theme}" aria-describedby="e-theme" placeholder="np. widok na morze o zachodzie słońca, ciepłe kolory">${esc(order.theme)}</textarea><span class="err" id="e-theme">${fieldErr("theme")}</span></label>
    <label class="f">Imię i nazwisko<input type="text" id="name" autocomplete="name" value="${esc(order.name)}" aria-invalid="${!!errors.name}" aria-describedby="e-name"><span class="err" id="e-name">${fieldErr("name")}</span></label>
    <label class="f">E-mail<input type="email" id="email" autocomplete="email" value="${esc(order.email)}" aria-invalid="${!!errors.email}" aria-describedby="e-email"><span class="err" id="e-email">${fieldErr("email")}</span></label>
    <label class="check"><input type="checkbox" id="consent" ${order.consent ? "checked" : ""} aria-describedby="e-consent"> <span>Zgadzam się na przetwarzanie danych w celu realizacji zamówienia.</span></label><span class="err" id="e-consent">${fieldErr("consent")}</span>`;
  }
  if (sent) {
    return `<div class="ok" role="status"><strong>Dziękuję, ${esc(order.name)}!</strong> Zamówienie zostało wysłane. Odpowiedź przyjdzie na ${esc(order.email)}.</div>`;
  }
  const [w, h] = dimensions(order);
  return `<dl><dt>Rozmiar</dt><dd>${w} × ${h} cm</dd><dt>Technika</dt><dd>${TECH[order.tech].n}</dd><dt>Rama</dt><dd>${FRAME[order.frame].n}</dd><dt>Termin</dt><dd>${RUSH[order.rush].n}, ${RUSH[order.rush].d}</dd><dt>Motyw</dt><dd>${esc(order.theme)}</dd><dt>Kontakt</dt><dd>${esc(order.name)}, ${esc(order.email)}</dd><dt>Cena</dt><dd>${formatPln(quote(order))}</dd></dl>
  <input class="hp" type="text" id="hp" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p class="err" role="alert">${esc(submitError)}</p>`;
}

function render(): void {
  $("stepname").textContent = `Krok ${step + 1} z 4`;
  $("title").textContent = NAMES[step] ?? "";
  Array.from($("bar").children).forEach((li, i) => li.classList.toggle("done", i <= step));
  $("body").innerHTML = stepHtml();
  $("back").hidden = step === 0 || sent;
  $<HTMLButtonElement>("back").disabled = sending;
  $("next").hidden = sent;
  $<HTMLButtonElement>("next").disabled = sending;
  $("next").textContent = step === 3 ? (sending ? "Wysyłanie…" : "Złóż zamówienie") : "Dalej";
  drawPreview();
}

function drawPreview(): void {
  const [w, h] = dimensions(order);
  const t = TECH[order.tech];
  const fr = FRAME[order.frame];
  const x = 165 - w / 2;
  const y = 125 - h;
  $("svg").innerHTML = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.c[0]}"/><stop offset="1" stop-color="${t.c[1]}"/></linearGradient></defs>
 <rect width="330" height="240" fill="var(--wall)"/><rect y="225" width="330" height="15" fill="var(--line)"/>
 <rect x="65" y="145" width="200" height="75" fill="var(--sofa)"/><rect x="55" y="165" width="22" height="55" fill="var(--sofa)"/><rect x="253" y="165" width="22" height="55" fill="var(--sofa)"/>
 <rect x="${x - fr.width}" y="${y - fr.width}" width="${w + 2 * fr.width}" height="${h + 2 * fr.width}" fill="${fr.color}" style="filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))"/>
 <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#g)"/>
 <circle cx="${x + w * 0.7}" cy="${y + h * 0.3}" r="${Math.min(w, h) * 0.14}" fill="#fff" opacity=".35"/>
 <text x="165" y="237" text-anchor="middle" font-size="8" fill="var(--muted)">${w} × ${h} cm</text>`;
  $("price").textContent = formatPln(quote(order));
  $("eta").textContent = `Realizacja: ${RUSH[order.rush].d}`;
}

async function send(): Promise<void> {
  if (sending) return;
  const honeypot = document.querySelector<HTMLInputElement>("#hp")?.value ?? "";
  sending = true;
  submitError = "";
  render();
  const result = await submitOrder(order, honeypot);
  sending = false;
  if (result.ok) {
    sent = true;
    clearDraft();
  } else {
    submitError = result.error;
  }
  render();
  $("title").focus();
}

function goTo(n: number): void {
  step = n;
  persist();
  render();
  $("title").focus();
}

$("body").addEventListener("change", (e) => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement)) return;
  if (t.type === "radio" && isRadioKey(t.name)) {
    Object.assign(order, { [t.name]: t.value });
    persist();
    drawPreview();
  } else if (t.id === "consent") {
    order.consent = t.checked;
    persist();
  }
});

$("body").addEventListener("input", (e) => {
  const t = e.target;
  if ((t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) && isTextKey(t.id)) {
    order[t.id] = t.value;
    persist();
  }
});

$("next").addEventListener("click", () => {
  if (step === 2) {
    errors = validate(order);
    if (Object.keys(errors).length > 0) {
      render();
      (document.querySelector<HTMLElement>("[aria-invalid=true]") ?? $("consent")).focus();
      return;
    }
  }
  if (step === 3) {
    void send();
    return;
  }
  errors = {};
  goTo(step + 1);
});

$("back").addEventListener("click", () => goTo(step - 1));
$("reset").addEventListener("click", () => {
  order = { ...DEFAULT_ORDER };
  errors = {};
  sent = false;
  submitError = "";
  clearDraft();
  goTo(0);
});

render();
