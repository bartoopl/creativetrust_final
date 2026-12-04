# Audyt e-commerce: domknięcie treści i dostęp botów AI

Gałąź: `feat/audyt-e-commerce-content-ai-access`
Brief: `/home/rakazo/shared/seo/briefy/2026-12-04-audyt-ecommerce.md` (SEO, 04.12.2026)

## Cel

Wzmocnić istniejące aktywa pod frazy „audyt e-commerce" i „audyt sklepu internetowego": uzupełnić braki treści na stronie usługowej i w artykule, jawnie wpuścić boty AI w `robots.txt`.

## Rozbieżności z briefem (stan repo, main @ da246bb)

1. **URL strony usługowej już istnieje**: `/uslugi/audyt-e-commerce` (200, w sitemapie, canonical self, jeden H1, `Service` + `FAQPage` + `BreadcrumbList`). Nowy adres `/audyt-e-commerce/` byłby drugą stroną o tej samej intencji, więc brief realizujemy **na istniejącym URL-u**; nowego nie tworzymy.
2. **Cena jest opublikowana**: 3 000 zł netto (meta strony, `src/lib/site-services.ts` → `publishedPrices`, `llms.txt`, testy `meta-lengths`/`webmcp`). Decyzja właściciela z 13.11.2026 (`.ai/runs/2026-11-13-ecommerce-audit-copy.md`). Placeholder `[CENA …]` cofałby publikowaną cenę — zostaje 3 000 zł netto, bez `offers`/`price` w schema.
3. **Briefowa tabela 5 obszarów (SEO, wydajność, UX, analityka, konwersja)** przeczy zatwierdzonemu pozycjonowaniu strony (audyt zarządczy: sprzedaż, marża, technologia, operacje; „Audyt nie jest listą błędów UX ani przeglądem SEO"). Nie dokładamy drugiej, sprzecznej listy obszarów — to decyzja właściciela.
4. **FAQ artykułu już istnieje** (8 pytań w CMS, render + `FAQPage`), a `robots.txt` ma `*` `Allow: /`, więc boty AI nie są blokowane. Brakuje tylko jawnych grup.

## Zakres

- `public/robots.txt`: jawne grupy `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended` z `Allow: /`; istniejące reguły i `Content-Signal` bez zmian.
- `src/app/(pl)/uslugi/audyt-e-commerce/page.tsx`: sekcje „Jak wygląda audyt sklepu internetowego krok po kroku" (5 kroków) i „Czego audyt nie zrobi" (uczciwe ograniczenia); 3 pytania PAA do istniejącego FAQ (czas, koszt, co dostaję) — łącznie 12 pytań, `FAQPage` aktualizuje się sam.
- `content/ai/uslugi/audyt-e-commerce.md`: bliźniak zgodny z HTML.
- `src/lib/blog-seo.ts`: dla `audyt-e-commerce-checklista` — title i description z frazą „audyt sklepu internetowego", zdanie definiujące, H2 „Audyt sklepu internetowego krok po kroku" z 5 krokami, dwa linki wewnętrzne z tym anchorem do `/uslugi/audyt-e-commerce`.
- Testy: rozszerzenie `scripts/llm-visibility.test.mjs` (grupy botów), `scripts/blog-seo.test.mjs` (nowe sekcje i linki), `scripts/faq.test.mjs` bez zmian; bliźniak pilnuje `markdown-ai` i `meta-lengths`.

## Non-goals

- Nowy URL `/audyt-e-commerce/`, zmiana H1 i meta strony usługowej, zmiana ceny.
- Zmiany w CMS (treść artykułu, `dateModified` — ustawia się przy zapisie w Panelu, nie w repo).
- Inne artykuły, inne strony usług, wygląd, przekierowania.
- `offers`/`price` w `Service`, kwoty abonamentu, obietnice pozycji.

## Ryzyka

- Overlay sekcji artykułu dopasowuje się po tekście nagłówka z CMS; zmiana nagłówka przez redaktora wyłącza wstawkę (mechanizm istnieje, test pokrywa).
- `dateModified` artykułu nie zmieni się od samego merge — potrzebny zapis w CMS; zgłoszone w PR.
- `npm run lint` na `main` ma 4 błędy `react-hooks` w `ConsentManager`, `ContactForm`, `CookieConsent`, `LandingLeadForm` (pliki spoza tej zmiany); lint plików z diffu jest czysty, a CI (`.github/workflows/deploy.yml`) uruchamia `typecheck` i `test`.

## Plan

### Phase 1: Dostęp botów AI

- 1.1 `public/robots.txt` — jawna lista botów AI z `Allow: /`.
- 1.2 Test w `scripts/llm-visibility.test.mjs`.

### Phase 2: Strona usługowa

- 2.1 Sekcja „Jak wygląda audyt sklepu internetowego krok po kroku" (5 kroków).
- 2.2 Sekcja „Czego audyt nie zrobi".
- 2.3 Trzy pytania PAA w FAQ (czas, koszt, co dostaję).
- 2.4 Bliźniak `content/ai/uslugi/audyt-e-commerce.md`.

### Phase 3: Artykuł blogowy

- 3.1 Title i description z frazą „audyt sklepu internetowego".
- 3.2 Zdanie definiujące + H2 „Audyt sklepu internetowego krok po kroku" z 5 krokami.
- 3.3 Dwa linki wewnętrzne z anchorem „audyt sklepu internetowego".
- 3.4 Testy `scripts/blog-seo.test.mjs`.

### Phase 4: Bramka

- 4.1 `npm test`, `npm run lint`, `npm run typecheck`, `npm run check:redirects`.

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Dostęp botów AI

- [x] 1.1 `public/robots.txt` — jawna lista botów AI z `Allow: /`.
- [x] 1.2 Test w `scripts/llm-visibility.test.mjs`.

### Phase 2: Strona usługowa

- [x] 2.1 Sekcja „Jak wygląda audyt sklepu internetowego krok po kroku" (5 kroków).
- [x] 2.2 Sekcja „Czego audyt nie zrobi".
- [x] 2.3 Trzy pytania PAA w FAQ (czas, koszt, co dostaję).
- [x] 2.4 Bliźniak `content/ai/uslugi/audyt-e-commerce.md`.

### Phase 3: Artykuł blogowy

- [x] 3.1 Title i description z frazą „audyt sklepu internetowego".
- [x] 3.2 Zdanie definiujące + H2 „Audyt sklepu internetowego krok po kroku" z 5 krokami.
- [x] 3.3 Dwa linki wewnętrzne z anchorem „audyt sklepu internetowego".
- [x] 3.4 Testy `scripts/blog-seo.test.mjs`.

### Phase 4: Bramka

- [x] 4.1 `npm test`, `npm run lint`, `npm run typecheck`, `npm run check:redirects`.
