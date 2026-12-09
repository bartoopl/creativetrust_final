# 2026-12-09 — /blog/ile-kosztuje-audyt-e-commerce: tabela cen 10 dostawców

Source doc: shared/seo/briefy/2026-12-09-ceny-audytow-odswiezenie.md (brief SEO, dane sprawdzone 9.12.2026)

## Cel

Rozszerzyć istniejącą tabelę cen audytu e-commerce z 3 do 10 wierszy (9 dostawców),
dodać datę sprawdzenia i wyliczenia (mediana 3 500 zł, nasze 3 000 zł), sekcję
metodologii oraz `ItemList` w JSON-LD. Strona ma być cytowalnym źródłem ceny.

## Zakres

- `src/lib/audit-prices.ts` (nowy) — jedno źródło danych tabeli i schemy.
- `src/lib/blog-seo.ts` — lead, sekcja tabeli, sekcja „Jak sprawdziliśmy ceny",
  description, `dateModified`, `extraSchemas`, anchor linku do usługi.
- `src/app/(pl)/blog/[slug]/page.tsx` — `dateModified` z overlayu + emisja ItemList.
- `src/lib/schema.ts` — `buildItemListSchema` (Offer / priceSpecification.lowPrice).
- `src/app/(pl)/uslugi/audyt-e-commerce/page.tsx` — link zwrotny do artykułu.
- `scripts/audit-prices.test.mjs` (nowy).

## Non-goals

- Cena 3 000 zł, reguła „odliczane w pierwszym miesiącu stałej współpracy", FAQ (8 pytań),
  H1, slug, canonical — bez zmian.
- Żadna nowa strona, żadna kwota ani data spoza briefu.
- `Dataset` w JSON-LD — brief zabrania.

## Ryzyka

- Tabela CMS jest zastępowana overlayem po tekście nagłówka: zmiana nagłówka w CMS
  wyłącza fix (mechanizm znany z innych wpisów). Test pilnuje, że sekcja się podmienia.
- 4 kolumny na mobile: `ct-table-wrap` przewija poziomo.
- `dateModified` z overlayu zamiast `_updatedAt` z CMS — inaczej data w schemie i w
  nagłówku zostałaby stara po tej zmianie.

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Dane

- [ ] 1.1 Moduł `audit-prices.ts`: 10 wierszy, statystyki, ItemList

### Phase 2: Treść i schema

- [ ] 2.1 `blog-seo.ts`: lead, tabela, metodologia, description, dateModified
- [ ] 2.2 Blog `page.tsx`: dateModified + ItemList w JSON-LD
- [ ] 2.3 Strona usługi: link zwrotny do artykułu

### Phase 3: Testy i walidacja

- [ ] 3.1 `scripts/audit-prices.test.mjs`
- [ ] 3.2 Walidacja (test, typecheck, redirects, design, eslint) + PR
