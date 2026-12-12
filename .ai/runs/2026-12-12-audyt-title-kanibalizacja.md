# 2026-12-12 — audyt title + kanibalizacja checklisty

Status: in-progress
Owner: Dev
Base: main
Branch: feat/audyt-title-kanibalizacja
Source doc: shared/seo/briefs/2026-12-12-audyt-ecommerce/PROMPT-DEV-AUDYT-TITLE-KANIBALIZACJA.md

## Cel

GSC (90 dni do 10.12.2026) pokazuje, że /uslugi/audyt-e-commerce ma 701 wyświetleń i 1 klik
(CTR 0,1%, śr. poz. 16,6), a rodzinę zapytań „audyt sklepu internetowego*" dzieli z postem
checklistowym: usługa 231, post 201 wyświetleń. Title usługi nie zawiera frazy, title posta
zawiera ją dokładnie — post przejmuje intencję zakupową. Ten run rozdziela intencje i dokłada
linki kontekstowe wysoko w treści.

## Ograniczenia z briefu

- Cena 3 000 zł, reguła „odliczane w pierwszym miesiącu stałej współpracy", FAQ (8 pytań), H1,
  slug i canonical bez zmian.
- Żadnych nowych stron /uslugi/audyt-seo ani /uslugi/audyt-ux.
- Zero wymyślonych kwot, dat i liczb.

## Ustalenia z weryfikacji (12.12.2026)

- Repo ma twardy limit title ≤ 60 znaków (meta-lengths.test.mjs + seo-internal-links.test.mjs),
  a brief podaje 66 i 70 znaków — obie wersje z briefu padają. Title usługi:
  `Audyt sklepu internetowego: 3 000 zł netto | CreativeTrust` (58); posta:
  `Checklista audytu e-commerce: 15 punktów | CreativeTrust` (56).
- Post checklistowy ma 15 punktów (tabela: 16 wierszy = nagłówek + 15), nie 30 — stąd „15 punktów"
  zamiast wariantu z briefu, który też nie mieści się w 60 znakach (69).
- Link `/uslugi/audyt-e-commerce` z anchorem „audyt sklepu internetowego" JUŻ JEST w 2. akapicie
  treści (Payload, potwierdzone w HTML) w postach checklista e-commerce i ile-kosztuje. Dokładamy
  tylko w postach SEO i UX, gdzie pierwszy taki link jest dopiero w akapicie 19.
- Opis usługi zostaje (zaczyna się od „Audyt sklepu internetowego", ma cenę i 5–7 dni).

## Implementation plan

### Phase 1 — title strony usługi
1. `PAGE_TITLE` w `src/app/(pl)/uslugi/audyt-e-commerce/page.tsx` na wersję ≤60 z frazą.
2. Ten sam title w bliźniaku `content/ai/uslugi/audyt-e-commerce.md`.
3. `scripts/meta-lengths.test.mjs` + `scripts/seo-internal-links.test.mjs`: pin nowego title
   i frazy (dotąd pinowały „audyt sklepu e-commerce").

### Phase 2 — title posta checklistowego
4. `title` w `blogSeoConfig['audyt-e-commerce-checklista']` (`src/lib/blog-seo.ts`).
5. `scripts/blog-seo.test.mjs`: pin nowego title.

### Phase 3 — linki kontekstowe w 2. akapicie (posta SEO i UX)
6. `ParagraphFix.to` jako `RichText` + `fixParagraph` buduje spany i markDefs (dziś tylko tekst).
7. `paragraphs` dla `audyt-seo-sklepu-internetowego-checklista` i
   `audyt-ux-sklepu-internetowego-checklista`: jedno zdanie z linkiem, anchor „audyt sklepu internetowego".

### Phase 4 — FAQ strony usługi
8. Dwa pytania (Magento/PrestaShop/WooCommerce, fashion) w `faqs` page.tsx i w bliźniaku md.

### Phase 5 — testy i walidacja
9. Nowy `scripts/audit-title-kanibalizacja.test.mjs` na fixture'ach z prawdziwego payloadu CMS
   (pierwsze akapity postów SEO/UX), asercje title, linków w 1.–2. akapicie i FAQ.
10. `npm test`, `npm run lint`, `npm run typecheck`, `npm run check:redirects`.

## Progress

PR: #78

- [x] Phase 1 — title strony usługi
- [x] Phase 2 — title posta checklistowego
- [x] Phase 3 — linki kontekstowe
- [x] Phase 4 — FAQ
- [x] Phase 5 — testy i walidacja
