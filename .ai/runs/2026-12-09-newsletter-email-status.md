# Status wysyłki maili newslettera w CMS

Gałąź: `fix/newsletter-email-status`

## Cel

Po wdrożeniu #71 zapis do newslettera na produkcji nie wysłał ani maila do zespołu, ani potwierdzenia, a formularz pokazał „Gotowe!”. Błąd SMTP widać było tylko w logach serwera. Każdy subskrybent w CMS ma pokazywać, czy oba maile wyszły, a jeśli nie — z jakim błędem.

## Zakres

- Kolekcja `newsletter-subscribers`: pola tylko do odczytu `teamEmailSentAt`, `confirmationSentAt`, `emailError` + migracja.
- `/api/newsletter`: po próbie wysyłki zapisuje wynik przy subskrybencie; błąd w czytelnej, krótkiej formie (bez sekretów).
- `src/lib/newsletter.ts`: `describeEmailError` — skrót błędu nodemailera (kod, odpowiedź serwera) do CMS.
- Testy.

## Non-goals

- Naprawa konfiguracji SMTP na produkcji (zmienne w Dokploy — po stronie właściciela).
- Zmiany w formularzu kontaktowym.

## Ryzyka

- Migracja dodaje 3 kolumny (nullable), bez wpływu na istniejące wiersze.

## Progress

PR: #72

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Status maili

- [x] 1.1 Pola statusu maili w kolekcji i migracja — 0113c95
- [x] 1.2 Zapis wyniku wysyłki w `/api/newsletter` z testami — 50cf434

### Phase 2: Bramka

- [x] 2.1 typecheck, testy, check:design, build — 50cf434
