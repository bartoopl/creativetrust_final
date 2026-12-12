# Execution plan: klaster SEO „audyt” (audyt-cluster)

Date: 2026-12-12
Branch: `feat/audyt-cluster`
Engine: om-auto-create-pr (steps: 8, --loop: no)

## Goal

Give Google service-intent pages for "audyt sklepu internetowego": three new service pages (UX, SEO, Google Merchant Center) plus links from and to the existing `/uslugi/audyt-e-commerce`, so the audit topic has a cluster instead of one page.

## Scope

- New pages (own folder + `page.tsx`, pattern: `src/app/(pl)/uslugi/audyt-e-commerce/page.tsx`, same components and schema helpers):
  - `/uslugi/audyt-ux-sklepu`
  - `/uslugi/audyt-seo-sklepu`
  - `/uslugi/audyt-google-merchant`
- Each: `PAGE_TITLE`/`PAGE_DESCRIPTION` constants used by metadata, OpenGraph and Twitter; canonical via `pageAlternates`; Service + FAQPage + BreadcrumbList JSON-LD; H2s phrased as SERP questions; 900–1200 words; at least one table (existing `.ct-table` class) or numbered list; ≥2 links to `/uslugi/audyt-e-commerce`, ≥1 to `/uslugi/zarzadzanie-e-commerce`; UX ↔ SEO cross-links.
- `/uslugi/audyt-e-commerce`: add RelatedLinks to the three pages, a paragraph with contextual links (anchors "ile kosztuje audyt e-commerce", "checklista audytu e-commerce"), and FAQ questions bridging to the narrower audits. Price, canonical, `PAGE_TITLE`, `PAGE_DESCRIPTION` unchanged. The page already has an FAQ with `buildFaqSchema` (11 questions on main), so (a) is extended, not duplicated.
- Navigation: the service catalogue lives in one place (`src/lib/site-services.ts`, `seoLandings`, rendered by MegaMenu, Header mobile menu and WebMCP). Add the three pages there under `service: 'audyt-e-commerce'` (Polish-only, so they stay out of the English menu, like the Google Ads audit).
- Sitemap: the sitemap is generated at request time from `STATIC_ROUTES` in `src/lib/sitemap.ts`, and `scripts/sitemap.test.mjs` requires every static page to be listed there. Adding the three routes (+ `STATIC_LASTMOD`) is required for them to appear in `sitemap-0.xml`; no generated sitemap/robots/llms file is edited.
- Blog checklists (`src/lib/blog-seo.ts`): the UX and SEO checklist posts get a link to their new service page, so the cluster links both ways (test updated).

## Non-goals

- No change to robots.txt, llms.txt, llms-full.txt, or any generated sitemap output.
- No Markdown twins (`content/ai/uslugi/*.md`) for the new pages — optional registry, follow-up candidate.
- No English versions.
- No design or global-style change; no new dependencies.
- No redesign of service subpages (the user's remark that service pages differ from the rest of the site's design is reported back as a separate decision — it conflicts with the "no design change" constraint of this task).
- No invented data: only the facts already on the site (3 000 zł netto, 5–7 dni roboczych, 2 godziny wywiadu, 3 dni read-only access, `src/lib/experience.ts`), no rankings/sales promises or guarantees.

## Implementation Plan

### Phase 1: Nowe strony usługowe

1.1 `/uslugi/audyt-ux-sklepu` page.
1.2 `/uslugi/audyt-seo-sklepu` page.
1.3 `/uslugi/audyt-google-merchant` page.
1.4 Register routes in `STATIC_ROUTES`/`STATIC_LASTMOD` and update the service-route count in `scripts/sitemap.test.mjs`.

### Phase 2: Linkowanie i nawigacja

2.1 `/uslugi/audyt-e-commerce`: RelatedLinks, contextual paragraph, bridging FAQ.
2.2 `seoLandings` entries for the three pages (MegaMenu/Header/WebMCP).
2.3 Blog checklist configs link to the new UX/SEO pages; tests pin the cluster links (new test file).

### Phase 3: Weryfikacja

3.1 Full gate (lint, typecheck, test, check:design, check:redirects, build), local render of each page, sitemap-0.xml and JSON-LD check, internal link check.

## Risks

- Blog slugs live in the CMS: `/blog/ile-kosztuje-audyt-e-commerce` and `/blog/audyt-e-commerce-checklista` are already linked from main and pinned in tests, so they are treated as live; verified against production during the link check.
- `pageAlternates` throws for pages without an English pair; the three Polish-only pages use `alternates: { canonical }` like `/uslugi/audyt-google-ads`.
- Brief titles were 63–68 chars against the 60-char limit; shortened, phrase kept first.
- Pre-existing, not touched: 4 `eslint .` errors (ConsentManager, ContactForm, CookieConsent, LandingLeadForm); `seo-internal-links.test.mjs` fails when the checkout path contains a space (`URL.pathname` keeps `%20`) — passes from a space-free copy.
- No `.ai/agentic.config.json` in the repo: the run uses defaults (base `main`, runs dir `.ai/runs`, validation = the package.json scripts above, existing GitHub labels).

## Progress

PR: #74

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Nowe strony usługowe

- [x] 1.1 `/uslugi/audyt-ux-sklepu` page — dc58b67
- [x] 1.2 `/uslugi/audyt-seo-sklepu` page — 4afbe94
- [x] 1.3 `/uslugi/audyt-google-merchant` page — 84aa8fc
- [x] 1.4 Register routes in the sitemap route list — 32c438c

### Phase 2: Linkowanie i nawigacja

- [x] 2.1 Audyt e-commerce: RelatedLinks, contextual paragraph, bridging FAQ — 6f82a47
- [x] 2.2 Service navigation entries — 4cd8bf4
- [x] 2.3 Blog checklist links and cluster link tests — 9870077

### Phase 3: Weryfikacja

- [x] 3.1 Full gate, local render, sitemap and JSON-LD check — b0f8876
