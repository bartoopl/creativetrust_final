# Audyt e-commerce: krótszy description strony i cena podana wprost

Gałąź: `fix/audyt-desc-cena`
Brief: ticket SEO #2 (2026-12-05), decyzje użytkownika z 2026-12-05.

## Cel

1. Description strony `/uslugi/audyt-e-commerce` 173 → 154 znaków (Google ucinał ogon)
   i jedno źródło prawdy `PAGE_DESCRIPTION` w metadata / OpenGraph / Twitter + bliźniak md.
2. Usunięcie hedgingu cenowego — cena jest podana wprost (3 000 zł netto, bez widełek,
   bez „od", bez „ustalana na rozmowie wstępnej po ustaleniu zakresu").

## Wdrożenie

- `src/app/(pl)/uslugi/audyt-e-commerce/page.tsx`: `PAGE_DESCRIPTION` (3 miejsca),
  trzy zdania o cenie (linie ~291, ~348, FAQ ~235).
- `content/ai/uslugi/audyt-e-commerce.md`: frontmatter `description:` + te same trzy zdania.
- `content/ai/index.md`: odpowiedź „Ile kosztuje audyt e-commerce w CreativeTrust?" z kwotą.
- `scripts/meta-lengths.test.mjs`: nowy description w asercji verbatim, koniec z wyjątkiem
  `descMax: 180` (domyślny limit 155), nowy test na cenę i termin w description.

## Non-goals

- Bez zmian H1, title, URL, sekcji, FAQ (poza zdaniem o cenie), `robots.txt`, `AUDIT_PRICE`.
- Bez merge'a — PR do review użytkownika.

## Progress

- [x] plan
- [x] kod + testy — c3f0637
- [x] walidacja (npm test 303/303, typecheck, check:redirects 120/120, check:design, eslint)
- [ ] review / merge (użytkownik)
