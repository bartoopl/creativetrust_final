import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { seoLandings } from '../src/lib/site-services.ts';
import { STATIC_ROUTES } from '../src/lib/sitemap.ts';

/**
 * The "audyt" topic cluster (12.12.2026): three narrower audit pages around
 * /uslugi/audyt-e-commerce. The links between them are the point of the cluster,
 * so they are pinned here, together with the schema and meta every page needs.
 */
const AUDIT = '/uslugi/audyt-e-commerce';
const MANAGEMENT = '/uslugi/zarzadzanie-e-commerce';
const CLUSTER = {
    '/uslugi/audyt-ux-sklepu': { mustLink: ['/uslugi/audyt-seo-sklepu'] },
    '/uslugi/audyt-seo-sklepu': { mustLink: ['/uslugi/audyt-ux-sklepu'] },
    '/uslugi/audyt-google-merchant': { mustLink: [] },
};

const source = (route) => readFileSync(new URL(`../src/app/(pl)${route}/page.tsx`, import.meta.url), 'utf8');
const constant = (src, name) => src.match(new RegExp(`const ${name} = '([^']+)'`))?.[1];
/** Link targets in a page: `href="/x"`, `href={X_HREF}` and `href: '/x'` (RelatedLinks entries, CTA props). */
const linkCount = (src, path, constName) => {
    const literal = src.split(`href="${path}"`).length - 1 + src.split(`href: '${path}'`).length - 1;
    const viaConst = constName ? (src.match(new RegExp(`href(=\\{|: )${constName}\\b`, 'g')) ?? []).length : 0;
    return literal + viaConst;
};

for (const [route, { mustLink }] of Object.entries(CLUSTER)) {
    test(`${route}: page exists with metadata from the PAGE_TITLE/PAGE_DESCRIPTION constants`, () => {
        assert.ok(existsSync(new URL(`../src/app/(pl)${route}/page.tsx`, import.meta.url)));
        const src = source(route);
        const title = constant(src, 'PAGE_TITLE');
        const description = constant(src, 'PAGE_DESCRIPTION');
        assert.ok(title && [...title].length <= 60, `${route}: title over 60 chars: ${title}`);
        assert.ok(description && [...description].length <= 160, `${route}: description over 160 chars`);
        assert.match(src, /title: \{ absolute: PAGE_TITLE \}/);
        assert.equal((src.match(/title: PAGE_TITLE,/g) ?? []).length, 2, 'OpenGraph and Twitter reuse PAGE_TITLE');
        assert.match(src, new RegExp(`const PATH = '${route}'`));
        assert.match(src, /alternates: \{ canonical: canonicalUrl \}/);
        assert.match(src, /const canonicalUrl = `\$\{SITE_URL\}\$\{PATH\}`/);
    });

    test(`${route}: Service, FAQPage and BreadcrumbList JSON-LD`, () => {
        const src = source(route);
        for (const builder of ['buildServiceSchema', 'buildFaqSchema', 'buildBreadcrumbSchema']) {
            assert.ok(src.includes(`${builder}(`), `${route}: ${builder} missing`);
        }
        for (const schema of ['breadcrumbSchema', 'serviceSchema', 'faqSchema']) {
            assert.ok(src.includes(`<SchemaScript schema={${schema}} />`), `${route}: ${schema} not rendered`);
        }
        const faqCount = (src.match(/question: '/g) ?? []).length;
        assert.ok(faqCount >= 4 && faqCount <= 6, `${route}: ${faqCount} FAQ questions, expected 4-6`);
    });

    test(`${route}: links to the e-commerce audit (2+), management (1+) and its cluster pair`, () => {
        const src = source(route);
        assert.ok(linkCount(src, AUDIT, 'AUDIT_HREF') >= 2, `${route}: fewer than 2 links to ${AUDIT}`);
        assert.ok(linkCount(src, MANAGEMENT, 'MANAGEMENT_HREF') >= 1, `${route}: no link to ${MANAGEMENT}`);
        for (const target of mustLink) {
            assert.ok(linkCount(src, target) >= 1, `${route}: no link to ${target}`);
        }
    });

    test(`${route}: a table, no promised result, only the published audit facts`, () => {
        const src = source(route);
        assert.ok(src.includes('<table className="ct-table">'), `${route}: no table`);
        assert.ok(src.includes("const AUDIT_PRICE = '3 000 zł netto'"), `${route}: price must match the published one`);
        // "gwarant…" may appear only negated ("nie gwarantuje").
        for (const [match] of src.matchAll(/\S+\s+gwarant\w*/gi)) {
            assert.match(match, /^nie\s/i, `${route}: "${match}" reads like a guarantee`);
        }
        assert.doesNotMatch(src, /w dzisiejszych czasach/i);
        // The site canvas is the Paper --bg of the .ct-v2 theme; a white <main> breaks it between header and footer.
        assert.doesNotMatch(src, /bg-white/, `${route}: white page background over the site canvas`);
    });

    test(`${route}: listed in the sitemap and the service navigation`, () => {
        assert.ok(STATIC_ROUTES.includes(route), `${route}: missing from STATIC_ROUTES`);
        const landing = seoLandings.find((item) => item.href === route);
        assert.ok(landing, `${route}: missing from seoLandings`);
        assert.equal(landing.service, 'audyt-e-commerce');
    });
}

test('the e-commerce audit links to the three cluster pages and the two buying-question posts', () => {
    const src = source(AUDIT);
    for (const route of Object.keys(CLUSTER)) {
        assert.ok(linkCount(src, route) >= 1, `${AUDIT}: no link to ${route}`);
    }
    assert.ok(src.includes('<Link href="/blog/ile-kosztuje-audyt-e-commerce" style={linkStyle}>ile kosztuje audyt e-commerce</Link>'));
    assert.ok(src.includes('<Link href="/blog/audyt-e-commerce-checklista" style={linkStyle}>checklista audytu e-commerce</Link>'));
    assert.ok(src.includes('buildFaqSchema(faqs)'));
});
