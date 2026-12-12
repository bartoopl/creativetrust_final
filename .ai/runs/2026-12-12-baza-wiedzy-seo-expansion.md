# Execution plan: rozbudowa 6 stron bazy wiedzy wg SEO (2026-12-12)

## Goal

Rozbudować 6 istniejących stron (5 haseł bazy wiedzy + 1 artykuł blogowy), które rankują na pozycjach 27–57, tak aby odpowiadały wyczerpująco na frazę, miały tabelę, linki kontekstowe, FAQ, CTA z ceną audytu i komplet schema. Bez nowych URL-i.

## Scope

| Kolejność | Strona | Gdzie leży treść |
|---|---|---|
| 1 | `/baza-wiedzy/clarity` | CMS → przejmujemy override `content` w `src/lib/knowledge-base-seo.ts` |
| 5 | `/baza-wiedzy/cps` | override w repo (WEW-12) |
| 6 | `/blog/ssl-co-to-jest-i-czy-jest-potrzebne-4-powody-dla-ktorych-powinienes-go-wlaczyc` | `body` w `src/lib/blog-seo.ts` (WEW-18: to artykuł jest stroną dla „co to jest ssl”, hasło `/baza-wiedzy/ssl` zostaje krótką definicją) |
| 3 | `/baza-wiedzy/google-analytics` | CMS → override `content` |
| 4 | `/baza-wiedzy/html` | CMS → override `content` |
| 2 | `/baza-wiedzy/sales-manago` | override w repo (WEW-12) |

Kod: obsługa bloku `table` w overlayach, FAQPage JSON-LD na stronie hasła (`extractFaq` + `buildFaqSchema`), test martwych linków w overlayach.

### Non-goals

- Nowe URL-e, zmiany designu, nowe zależności, robots.txt / sitemap / llms.txt.
- Edycja rekordów w Payload (treść żyje w overlayu w repo, jak dotąd dla cps/sales-manago/ssl).

## Assumptions (briefy niedostępne)

Briefy `/home/rakazo/shared/seo/briefs/2026-12-12-baza-wiedzy/*` nie istnieją na maszynie wykonującej (ani w repo, gałęziach, issue). Użytkownik polecił kontynuować bez pytań, więc:

- docelowa liczba słów: ≥1200 dla hasła bazy wiedzy, ≥1800 dla artykułu SSL (liczone z treści body + FAQ, bez nawigacji i stopki);
- strukturę H2 projektujemy sami pod intencję frazy, zachowując H2 już ustalone w WEW-12/WEW-18;
- po dostarczeniu briefów H2 i liczby słów trzeba porównać z briefem (follow-up).

Zasady treści (twarde): cena wyłącznie „3 000 zł netto”, termin wyłącznie „5–7 dni roboczych”, wywiad „2 godziny”; zero wymyślonych danych, statystyk, nazw klientów; zero obietnic pozycji/wyników; pierwszy akapit = odpowiedź; ≥1 tabela, ≥3 linki kontekstowe, FAQ ≥4, CTA z ceną w treści.

## Implementation Plan

### Phase 1: Infrastruktura

- 1.1 Blok `table` w overlayach KB i blogu (+ testy Markdown twin).
- 1.2 FAQPage JSON-LD na stronie hasła bazy wiedzy (+ test).

### Phase 2: Treść

- 2.1 Clarity, 2.2 CPS, 2.3 SSL (blog), 2.4 Google Analytics, 2.5 HTML, 2.6 SALESmanago.

### Phase 3: Weryfikacja

- 3.1 Test: każdy link wewnętrzny w overlayach prowadzi do istniejącej trasy/wpisu; liczniki słów, tabela, FAQ ≥4, CTA.
- 3.2 Pełna bramka (lint, typecheck, test, check:design, check:redirects, build) + render lokalny.

## Risks

- Bez briefów H2 mogą się różnić od oczekiwanych — do porównania po dostarczeniu briefów.
- Override `content` przejmuje body z CMS: edycje tych haseł w adminie przestaną działać, dopóki slug jest w overlayu (udokumentowane w pliku).
- Render lokalny wymaga Postgresa (docker/colima).

## Scope change (2026-12-12, prompt-dev-baza-wiedzy-2)

Decyzja: test Google na 3 stronach zamiast 6. Hasła google-analytics, html i sales-manago wracają do stanu z `main` (briefy 2/3/4 odłożone). Doszły: część 2 (12 linków kontekstowych z 11 artykułów), część 3 (linki między hasłami + anchor CTA „audyt sklepu internetowego za 3 000 zł netto”) i część 4 (AEO: definicja 40–60 słów, akapity ≤4 zdania, FAQ 40–60 słów, encja CreativeTrust, DefinedTerm sameAs, 1 źródło zewnętrzne na stronę, FAQ w HTML bez JS). Briefy 1/5/6 nadal niedostępne na maszynie wykonującej.

## Progress

PR: #76

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Infrastruktura

- [x] 1.1 Blok table w overlayach KB i blogu — 7129f42
- [x] 1.2 FAQPage JSON-LD na stronie hasła — 7129f42

### Phase 2: Treść

- [x] 2.1 Clarity — 85c46a7
- [x] 2.2 CPS — de220a5
- [x] 2.3 SSL (blog) — a36dafa
- [x] 2.4 Google Analytics — 630791e
- [x] 2.5 HTML — cf5ed62
- [x] 2.6 SALESmanago — 252f387

### Phase 3: Weryfikacja

- [x] 3.1 Test linków i wymagań treści — e6de8a5
- [x] 3.2 Pełna bramka i render lokalny — e6de8a5 (build/typecheck/test/check:* zielone; lint: 4 błędy w nieruszanych plikach; render komponentami bez DB)

### Phase 4: Zmiana zakresu – test Google (3 strony)

- [x] 4.1 Wycofanie google-analytics, html, sales-manago do main — 07afe98
- [x] 4.2 Część 2: linki kontekstowe z 11 artykułów — a29f5ca
- [x] 4.3 Części 1, 3, 4: AEO Clarity, CPS, SSL + linki między hasłami — eea1040
- [x] 4.4 Bramka, render HTML stron, linki na żywo — eea1040
