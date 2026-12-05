# Title strony usługowej audytu: 74 → 57 znaków

Gałąź: `feat/audyt-title-serp`
Brief: SEO (ticket po PR #65), zatwierdzony przez użytkownika 2026-12-05.

## Cel

Live title `/uslugi/audyt-e-commerce` ma 74 znaki, więc Google ucina `| CreativeTrust`.
Skracamy do 57 znaków, stawiając na początku frazę „audyt e-commerce” (260/mies., strona
nie jest w TOP), a frazę „audyt sklepu internetowego” (210/mies.) zostawiając artykułowi
blogowemu. H1, description, cena i URL bez zmian.

## Wdrożenie

- `src/app/(pl)/uslugi/audyt-e-commerce/page.tsx`: jedno źródło prawdy `const PAGE_TITLE`
  użyte w `metadata.title`, `openGraph.title` i `twitter.title`.
- `content/ai/uslugi/audyt-e-commerce.md`: bliźniak `title:` zsynchronizowany (test wymaga zgodności).
- `scripts/meta-lengths.test.mjs`: limit tej strony 60 znaków (domyślny, zamiast `titleMax: 80`),
  obsługa `titleVar` w asercji „verbatim”, nowa asercja: title zawiera „audyt e-commerce”
  i kończy się `| CreativeTrust`.

## Non-goals

- Bez zmian H1, description, ceny (3 000 zł netto), URL, sekcji, FAQ i `robots.txt`.
- Bez merge'a — PR do review użytkownika.

## Progress

- [x] plan
- [x] kod + test
- [x] walidacja
- [ ] review / merge (użytkownik)
