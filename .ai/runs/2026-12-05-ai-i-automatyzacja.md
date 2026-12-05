# Nowa usługa: wdrożenie AI i automatyzacji w firmach (strona usługowa + bliźniak)

Gałąź: `feat/usluga-ai-i-automatyzacja`
Brief: `shared/seo/briefy/wdrozenie-ai-i-automatyzacji.md` (SEO, 2026-12-05).
Decyzja użytkownika: cennik wariant B — cena diagnozy podana, wdrożenie wyceniane po diagnozie.

## Cel

Jedna strona usługowa `/uslugi/ai-i-automatyzacja` + bliźniak Markdown, z ceną diagnozy
podaną wprost, schemą Service/FAQPage/BreadcrumbList i linkowaniem wewnętrznym w obie strony.
Artykuły klastra (3 szt.) idą osobnym ticketem.

## Zakres

- `src/app/(pl)/uslugi/ai-i-automatyzacja/page.tsx`: `PAGE_TITLE` (53 zn.) i `PAGE_DESCRIPTION`
  jako jedno źródło prawdy dla metadata / OpenGraph / Twitter; sekcje wg briefu §4:
  pieniądze przed narzędziami, 5 kroków, przypadki użycia, „czego nie robimy",
  bezpieczeństwo (RODO / AI Act / dane w UE / odpowiedzialność), cennik, FAQ, CTA.
- `content/ai/uslugi/ai-i-automatyzacja.md`: bliźniak pod llms.txt i agentów (title/description
  verbatim z page).
- `src/lib/site-services.ts`: wpis w `services` (slug `ai-i-automatyzacja`, accent `Automatyzacja`).
  Nie dodaję do `LEAD_SERVICE_SLUGS` ani `BUILD_SERVICE_SLUGS`.
- `src/lib/markdown/pages.ts`: rejestracja route (bliźniak `.md` obsługiwany przez `/md/[...path]`).
- `src/lib/sitemap.ts`: `STATIC_ROUTES` + `STATIC_LASTMOD` (nowa strona nie może wypaść z sitemapy).
- Linkowanie: `/uslugi/marketing-automation`, `/uslugi/zarzadzanie-e-commerce`,
  `/uslugi/audyt-e-commerce` → nowa strona, anchor „wdrożenie AI i automatyzacji";
  ze strony nowej → 4 powiązane (marketing automation, audyt e-commerce, zarządzanie, baza wiedzy).
- Testy: `meta-lengths` (title ≤60, desc ≤155, twin verbatim), `sitemap` (liczba tras usług),
  `seo-internal-links` (fraza w title/H1 + 3 linki z anchorami).

## Non-goals

- Bez artykułów klastra, bez strony EN (nie ma `servicesEn` dla tej usługi), bez zmian w
  `LEAD_SERVICE_SLUGS` / `BUILD_SERVICE_SLUGS`, bez `robots.txt`, bez merge'a.

## Braki danych (nie zmyślam)

- Czas trwania diagnozy i wdrożenia — brief go nie podaje, więc strona nie obiecuje terminów.
- Liczby z realnych wdrożeń (oszczędność zł/mies. na proces) — brak, w kodzie komentarz TODO.
- Kwota diagnozy 3 000 zł netto to propozycja SEO (spójna z `AUDIT_PRICE`), do potwierdzenia.

## Progress

- [x] plan
- [x] kod + testy
- [x] walidacja (npm test 304/304, typecheck, check:redirects 120/120, check:design, eslint na diffie)
- [ ] review / merge (użytkownik)

## Runda 2 — poprawki z review SEO (2026-12-05)

- `PAGE_DESCRIPTION` = wersja z ceną i obietnicą procesu (154 zn.), cena czytana ze stałej `DIAGNOSIS_PRICE`.
- H1 skrócony do `Wdrożenie AI i automatyzacji: od procesu do narzędzia` (bez „w firmie" — ta fraza
  zostaje w tytule, pierwszym akapicie i pierwszym H2).
- Przypadki użycia: 4 procesy × (proces / dziś / po wdrożeniu / jak mierzymy); zero liczb,
  miejsca na dane oznaczone komentarzem TODO.
- `content/ai/uslugi.md`: nowa usługa dopisana do listy (skrót jednozdaniowy).
- Bliźniak: sekcja „Gdzie szukać dalej" + nowe nagłówki, test pilnuje, że każda sekcja strony
  ma odpowiednik `##` w bliźniaku.
- Walidacja rundy 2: `npm test` 306/306, typecheck OK, check:redirects 120/120, check:design OK, eslint czysto.

## Runda 3 — decyzja użytkownika o cenie (2026-12-05)

- Kwota potwierdzona: diagnoza 3 000 zł netto. Zdanie o odliczaniu od wdrożenia usunięte
  ze strony (FAQ, cennik ×2, hero-facts), z bliźniaka oraz z `ai_summary` — to była dopiska,
  nie decyzja użytkownika.
- `publishedPrices`: wpis `Diagnoza procesów AI` / 3 000 zł netto / `/uslugi/ai-i-automatyzacja`,
  żeby WebMCP podawał cenę zamiast „quoted individually". Wdrożenie bez widełek.
- Walidacja rundy 3: `npm test` 306/306, typecheck OK, check:redirects 120/120, check:design OK, eslint czysto.
