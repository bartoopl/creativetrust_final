# Menu na mobile: drugi poziom „Usługi” się nie rozwija

Gałąź: `fix/mobile-uslugi-akordeon`
Brief: zgłoszenie użytkownika (2026-12-05, 20:14): „Trzeba poprawić menu na mobile bo wszystkie usługi się nie rozwija ten drugi poziom menu”.

## Kontekst

Panel mobilny w `src/components/Header.tsx` (arkusz `#mobile-menu`) renderuje **płaską** listę:
dwie oferty wiodące (Audyt, Zarządzanie), jedno ogniwo „Wszystkie usługi” → `/uslugi`,
pozycje nawigacji i kontakt. Katalog usług istnieje wyłącznie w `MegaMenu`, który jest panelem
desktopowym (hover/klik na „Usługi” w pasku, `hidden` na mobile przez `md:flex`).

Skutek: na telefonie nie da się rozwinąć listy usług. Jedyne wyjście to wejść na `/uslugi`,
czyli opuścić stronę, na której klient jest. Pięć z siedmiu usług (sklepy, strony, audyt strony,
marketing automation, social media) plus nowa „Wdrożenie AI i automatyzacji” nie ma na mobile
żadnego wejścia z menu.

## Cel

Drugi poziom w panelu mobilnym: pozycja „Usługi” jako rozwijana sekcja (akordeon) z pełnym
katalogiem z `servicesFor(locale)` i ogniwem „Wszystkie usługi” na końcu.

## Wdrożenie

- `src/components/Header.tsx`: nowy stan `mobileServicesOpen`, przycisk z `aria-expanded` /
  `aria-controls="mobile-services"`, lista `<ul id="mobile-services">` z `servicesFor(locale)`
  (akcent + tytuł), na końcu „Wszystkie usługi”. Wysokość wiersza 56 px (cel dotykowy).
  Stan zwijany przy zamknięciu arkusza, żeby menu otwierało się zawsze w tym samym stanie.
- Wiersze „Wszystkie usługi” nie są już osobnym ogniwem w płaskiej liście — przenoszą się do
  wnętrza akordeonu (jako ostatnia pozycja), żeby nie było dwóch linków do `/uslugi`.
- Arkusz mobilny ma pułapkę fokusa czytaną z DOM przy każdym Tab, więc nowe linki wchodzą
  do cyklu automatycznie; przycisk akordeonu jest `<button type="button">`, więc też jest w cyklu.
- `scripts/mobile-menu.test.mjs`: (a) akordeon istnieje i jest opisany przez `aria-expanded`
  + `aria-controls` + `id`, (b) pozycje biorą się z `servicesFor(locale)` — żadnej ręcznej listy,
  (c) każda usługa z katalogu PL ma swoje miejsce w panelu (asercja po źródle `site-services.ts`).

## Non-goals

- Bez zmian w `MegaMenu` (desktop), nawigacji desktopowej, `site-services.ts`, cen i treści.
- Bez zmian wyglądu poza nową sekcją w arkuszu mobilnym.
- Bez merge'a — PR do review użytkownika.

## Progress

- [x] plan + draft PR — 85b3b0d
- [x] kod (Header.tsx: rozwijana sekcja „Usługi”, katalog z `servicesFor`, landings z `landingsFor`)
- [x] test — `scripts/mobile-menu.test.mjs` (5 asercji)
- [x] walidacja (npm test 311/311, typecheck, check:redirects 120/120, check:design, eslint czysto)
- [x] weryfikacja na 390 px przez CDP: arkusz otwarty, „Usługi” 57 px, panel rozwija 15 ogniw
      (6 usług + 9 landings + „Wszystkie usługi”), wszystkie klikalne; zrzuty w komentarzu PR
- [ ] review / merge (użytkownik)

## Uwaga do review

Panel rozwinięty ma ~893 px, więc arkusz trzeba przewinąć. Gdyby to było za długo,
wystarczy odfiltrować `landingsFor(locale)` — sekcja usług zostaje bez zmian.
