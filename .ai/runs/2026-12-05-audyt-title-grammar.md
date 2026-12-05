# Title strony audytu: poprawka gramatyczna po review (PR #66 już zmergowany)

Gałąź: `fix/audyt-title-grammar`
Brief: recenzja SEO do PR #66 (2026-12-05), po tym jak PR #66 zmergowano z przedreviewową wersją.

## Kontekst

PR #66 (commit `bd3b929`) został zmergowany o 2026-12-05T07:10:24Z, zanim wszedł commmit
z poprawką po review. Na `main` jest więc title `Audyt e-commerce sklepu: raport w 5–7 dni
| CreativeTrust` — 57 znaków, ale gramatycznie koślawy („Audyt e-commerce sklepu”).
Recenzja SEO wskazała poprawną wersję: `Audyt sklepu e-commerce: raport w 5–7 dni | CreativeTrust`.

## Cel

Wprowadzić na `main` wersję zaakceptowaną w review: 57 znaków, fraza „audyt sklepu e-commerce”
na początku (zawiera oba człony), marka na końcu, naturalna polszczyzna.

## Wdrożenie

- `src/app/(pl)/uslugi/audyt-e-commerce/page.tsx`: wartość `PAGE_TITLE` + komentarz nad stałą.
- `content/ai/uslugi/audyt-e-commerce.md`: bliźniak `title:` (test wymaga zgodności).
- `scripts/meta-lengths.test.mjs`: asercja wodząca na „audyt sklepu e-commerce”.
- `scripts/seo-internal-links.test.mjs`: title czytany z `PAGE_TITLE` (koniec z kopią stringa
  w regeksie), asercje `includes` + `endsWith` + `<= 60`.

## Non-goals

- Bez zmian H1, description, ceny (3 000 zł netto), URL, sekcji, FAQ, `robots.txt`.
- Bez merge'a — PR do review użytkownika.

## Progress

- [x] kod + test — 8b8517c
- [x] walidacja (npm test 302/302, typecheck, check:redirects 120/120, check:design, eslint)
- [ ] review / merge (użytkownik)
