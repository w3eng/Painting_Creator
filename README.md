# Painting Creator

Kreator zamówienia obrazu w czterech krokach. Użytkownik wybiera format, technikę, ramę i termin, na bieżąco widzi swój obraz na ścianie nad kanapą w prawdziwej skali oraz cenę, a na końcu wysyła zamówienie na e-mail.

**Demo:** https://w3eng.github.io/Painting_Creator/

![Podgląd kreatora zamówienia obrazu](docs/preview.png)

## Co potrafi

- **Kreator w krokach** z paskiem postępu: format, technika i rama, motyw z danymi kontaktowymi, podsumowanie.
- **Podgląd w skali:** obraz (SVG) wisi nad kanapą o szerokości 200 cm, więc od razu widać różnicę między 50 × 70 a 80 × 120 cm. Zmieniają się też rama i kolorystyka zależnie od techniki.
- **Wycena na żywo:** cena zależy od powierzchni, techniki, obwodu ramy i terminu realizacji.
- **Walidacja** z komunikatami powiązanymi z polami (`aria-describedby`), fokusem na pierwszym błędzie i na nagłówku po zmianie kroku.
- **Szkic w localStorage:** po odświeżeniu strony użytkownik wraca tam, gdzie skończył.
- **Prawdziwa wysyłka e-mail** przez Formspree, ze stanem „Wysyłanie…", obsługą błędów i honeypotem na boty.
- **Dostępność i responsywność:** pełna obsługa klawiaturą, widoczny focus, tryb jasny i ciemny, układ działający na telefonie.

## Stack

- TypeScript (tryb `strict`, `noUncheckedIndexedAccess`)
- Vite
- Vitest
- czysty CSS (zmienne CSS, `color-mix`, media queries)
- GitHub Actions + GitHub Pages
- Formspree

## Uruchomienie lokalnie

```bash
git clone https://github.com/w3eng/Painting_Creator.git
cd Painting_Creator
npm install
cp .env.example .env.local   # wklej swój adres z Formspree
npm run dev
```

Pozostałe komendy:

| Komenda | Co robi |
| --- | --- |
| `npm test` | uruchamia testy Vitest |
| `npm run build` | sprawdza typy (`tsc`) i buduje do `dist/` |
| `npm run preview` | podgląd zbudowanej wersji |

## Konfiguracja wysyłki formularza

1. Załóż formularz na [formspree.io](https://formspree.io) i potwierdź swój adres e-mail.
2. Skopiuj adres formularza (`https://formspree.io/f/xxxxxxxx`).
3. Lokalnie wpisz go do `.env.local` jako `VITE_FORM_ENDPOINT=...`.
4. Na GitHubie dodaj tę samą wartość jako **zmienną repozytorium**: Settings → Secrets and variables → Actions → Variables → `VITE_FORM_ENDPOINT`.

Vite wstawia zmienną do kodu w momencie budowania, więc po jej zmianie trzeba zbudować projekt od nowa (lokalnie zrestartować `npm run dev`, na GitHubie uruchomić workflow ponownie). Adres endpointu jest publiczny, bo trafia do zbudowanego JS, dlatego nie traktuję go jako sekretu.

## Deploy

Każdy push na `main` uruchamia workflow `.github/workflows/deploy.yml`: instalacja, testy, build i publikacja na GitHub Pages. Wdrożenie nie dojdzie do skutku, jeśli testy lub build się nie powiodą. W ustawieniach repo źródłem Pages musi być **GitHub Actions**.

## Struktura

```
src/
  catalog.ts      rozmiary, techniki, ramy, terminy; z nich wynikają typy
  types.ts        interfejs Order i typy pomocnicze
  pricing.ts      czyste funkcje: quote(), dimensions(), formatPln()
  validation.ts   validate(): zwraca obiekt błędów
  storage.ts      szkic w localStorage z type guardem
  submit.ts       wysyłka do Formspree i budowa treści maila
  main.ts         widok, zdarzenia, podgląd SVG
  *.test.ts       testy wyceny, walidacji i treści wiadomości
```

## Decyzje projektowe

- **Wycena jako czysta funkcja.** `quote()` nie dotyka DOM ani stanu, więc łatwo ją przetestować i zmienić cennik w jednym miejscu.
- **Typy z danych.** Identyfikatory rozmiarów, technik i ram są wyprowadzone z obiektów w `catalog.ts` przez `keyof typeof`, więc dodanie nowej opcji nie wymaga ręcznej aktualizacji typów.
- **Odporny odczyt szkicu.** Dane z localStorage są traktowane jako `unknown` i przechodzą przez type guard. Uszkodzony JSON albo brak dostępu do storage nie psuje aplikacji, formularz zaczyna wtedy od wartości domyślnych.
- **Statyczny hosting bez własnego backendu.** Wysyłkę obsługuje Formspree, a `base: "./"` w Vite sprawia, że strona działa na GitHub Pages niezależnie od nazwy repozytorium.
- **Brak wysyłki zdjęć inspiracji.** Świadoma decyzja: wymagałaby osobnej usługi do przechowywania plików, co wykracza poza zakres statycznej strony.
- **Ochrona przed spamem** ogranicza się do honeypota `_gotcha` i filtra po stronie Formspree. Przy większym ruchu warto dodać CAPTCHA albo ograniczenie domeny w panelu.

## Pomysły na rozwój

- dodawanie zdjęcia inspiracji z podglądem po stronie przeglądarki,
- eksport podsumowania zamówienia do PDF,
- własne wymiary obrazu zamiast gotowej listy,
- wersja w Reakcie z React Hook Form i Zod.

## Licencja

MIT
