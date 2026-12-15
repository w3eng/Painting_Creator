import type { Errors, Order } from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validate(o: Pick<Order, "theme" | "name" | "email" | "consent">): Errors {
  const errors: Errors = {};
  if (o.theme.trim().length < 10) errors.theme = "Opisz motyw w co najmniej 10 znakach.";
  if (o.name.trim().length < 3) errors.name = "Podaj imię i nazwisko.";
  if (!EMAIL_RE.test(o.email.trim())) errors.email = "Podaj poprawny adres e-mail.";
  if (!o.consent) errors.consent = "Zgoda jest wymagana.";
  return errors;
}
