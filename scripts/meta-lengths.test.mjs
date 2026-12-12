import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/**
 * Meta title and description limits for the pages that were cut off in Google.
 * The strings are pinned here and must also appear verbatim in the page source
 * (and in the content/ai twin, when one exists), so the test catches both an
 * over-long value and a page that does not use the approved string.
 */
const pages = [
    {
        route: '/uslugi',
        file: 'src/app/(pl)/uslugi/page.tsx',
        md: 'content/ai/uslugi.md',
        title: 'Audyt e-commerce, sklepy, strony internetowe | CreativeTrust',
        description: 'Audyt i zarządzanie e-commerce, projekt i budowa sklepów oraz stron internetowych, marketing automation i social media - w jednym zespole.',
    },
    {
        route: '/uslugi/e-commerce',
        file: 'src/app/(pl)/uslugi/e-commerce/page.tsx',
        md: 'content/ai/uslugi/e-commerce.md',
        title: 'Sklepy internetowe: projekt i wdrożenie | CreativeTrust',
        description: 'Budujemy sklepy internetowe: headless, WooCommerce, Shopify, migracje i integracje ERP. Pod sprzedaż, marżę i pracę zespołu.',
    },
    {
        route: '/uslugi/social-media',
        file: 'src/app/(pl)/uslugi/social-media/page.tsx',
        md: 'content/ai/uslugi/social-media.md',
        title: 'Social media dla marek: strategia i kampanie | CreativeTrust',
        description: 'Prowadzimy social media marek pod sprzedaż: strategia, content, kampanie i społeczność planowane z kalendarzem sprzedaży.',
    },
    {
        route: '/uslugi/strony-www',
        file: 'src/app/(pl)/uslugi/strony-www/page.tsx',
        md: 'content/ai/uslugi/strony-www.md',
        title: 'Strony internetowe dla firm, które sprzedają | CreativeTrust',
        description: 'Strony internetowe dla firm, które mają pracować na sprzedaż: projekt, wdrożenie i SEO. Strona internetowa dla firmy od briefu do startu.',
    },
    {
        route: '/uslugi/audyt-e-commerce',
        file: 'src/app/(pl)/uslugi/audyt-e-commerce/page.tsx',
        md: 'content/ai/uslugi/audyt-e-commerce.md',
        title: 'Audyt sklepu internetowego: 3 000 zł netto | CreativeTrust',
        // One constant used by metadata, OpenGraph and Twitter (see the page source).
        titleVar: 'PAGE_TITLE',
        description: 'Audyt sklepu internetowego za 3 000 zł netto: sprzedaż, marża, technologia i dane. Raport z roadmapą w 5–7 dni roboczych. Sprawdź, gdzie tracisz sprzedaż.',
    },
    {
        route: '/uslugi/ai-i-automatyzacja',
        file: 'src/app/(pl)/uslugi/ai-i-automatyzacja/page.tsx',
        md: 'content/ai/uslugi/ai-i-automatyzacja.md',
        title: 'Wdrożenie AI i automatyzacji w firmie | CreativeTrust',
        // One constant used by metadata, OpenGraph and Twitter (see the page source).
        titleVar: 'PAGE_TITLE',
        description: 'Od procesu do wdrożenia. Diagnoza procesów za 3 000 zł netto, wdrożenie wyceniamy po diagnozie. Agenci AI, automatyzacje i integracje, efekt w złotówkach.',
    },
    {
        route: '/uslugi/zarzadzanie-e-commerce',
        file: 'src/app/(pl)/uslugi/zarzadzanie-e-commerce/page.tsx',
        md: 'content/ai/uslugi/zarzadzanie-e-commerce.md',
        title: 'Agencja e-commerce i outsourcing sklepu | CreativeTrust',
        description: 'Prowadzimy e-commerce marek z zewnątrz: sprzedaż, marżę, zespół, dostawców i raportowanie. Start od audytu w 5-7 dni roboczych, potem stały abonament.',
    },
    {
        route: '/uslugi/tworzenie-stron-www-cennik',
        file: 'src/app/(pl)/uslugi/tworzenie-stron-www-cennik/page.tsx',
        md: 'content/ai/uslugi/tworzenie-stron-www-cennik.md',
        title: 'Ile kosztuje strona internetowa? Cennik | CreativeTrust',
        description: 'Ile kosztuje strona internetowa? Realne zakresy: landing page od 3 500 zł netto, strona firmowa od 7 500 zł, serwis z CMS. Sprawdź, co wpływa na cenę.',
    },
    {
        route: '/uslugi/wdrozenie-salesmanago',
        file: 'src/app/(pl)/uslugi/wdrozenie-salesmanago/page.tsx',
        md: 'content/ai/uslugi/wdrozenie-salesmanago.md',
        title: 'Wdrożenie SALESmanago i automatyzacje | CreativeTrust',
        description: 'Wdrożenie SALESmanago: automatyzacje, segmentacja i lead nurturing. Dla firm, które chcą mierzyć przychód z marketing automation.',
    },
    {
        route: '/en/services',
        file: 'src/app/en/services/page.tsx',
        title: 'Services: e-commerce audit, stores, websites | CreativeTrust',
        description: 'E-commerce audit, outsourced e-commerce management, online stores and websites, marketing automation and social media - one team.',
    },
    {
        route: '/en/services/e-commerce',
        file: 'src/app/en/services/e-commerce/page.tsx',
        title: 'Online stores: design, build, integrations | CreativeTrust',
        description: 'We design and build online stores: headless, WooCommerce, Shopify, migrations and ERP integrations - for sales, margin and the way your team works.',
    },
    {
        route: '/en/services/websites',
        file: 'src/app/en/services/websites/page.tsx',
        title: 'Websites for brands and companies | CreativeTrust',
        description: 'Company sites, product sites, landing pages and portals: fast, easy to edit, built for a specific role in sales. See the scope and pricing.',
    },
    {
        route: '/en/services/social-media',
        file: 'src/app/en/services/social-media/page.tsx',
        title: 'Social media for brands: strategy, campaigns | CreativeTrust',
        description: "We run brands' social media for sales: strategy, content, campaigns and community planned with your sales calendar and offer.",
    },
];

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replaceAll("\\'", "'");

test('SERP limits: title <= 60 and description <= 155 on the thirteen service pages', () => {
    assert.equal(pages.length, 13);
    for (const page of pages) {
        const titleMax = page.titleMax ?? 60;
        const descMax = page.descMax ?? 155;
        assert.ok(page.title.length <= titleMax, `${page.route} title is ${page.title.length} chars`);
        assert.ok(page.description.length <= descMax, `${page.route} description is ${page.description.length} chars`);
        assert.ok(page.title.endsWith('| CreativeTrust'), `${page.route} title keeps the brand suffix`);
        assert.ok(!page.title.includes('—') && !page.description.includes('—'), `${page.route} uses a plain hyphen`);
    }
});

test('every page source uses the approved title and description verbatim', () => {
    for (const page of pages) {
        const source = read(page.file);
        if (page.titleVar) {
            assert.ok(
                source.includes(`const ${page.titleVar} = '${page.title}'`),
                `${page.route} declares ${page.titleVar} with the approved title`
            );
            assert.ok(
                source.includes(`title: { absolute: ${page.titleVar} }`),
                `${page.route} metadata uses ${page.titleVar}`
            );
            assert.ok(
                source.includes(`title: ${page.titleVar}`),
                `${page.route} OpenGraph/Twitter use ${page.titleVar}`
            );
        } else {
            assert.ok(source.includes(`title: { absolute: '${page.title}' }`), `${page.route} title`);
        }
        assert.ok(source.includes(page.description), `${page.route} description`);
    }
});

test('the content/ai twins carry the same title and description', () => {
    for (const page of pages.filter(({ md }) => md)) {
        const source = read(page.md);
        assert.ok(source.includes(`title: "${page.title}"`), `${page.route} md title`);
        assert.ok(source.includes(`description: "${page.description}"`), `${page.route} md description`);
    }
});

test('the AI automation page description leads with the process, keeps the diagnosis price and quotes the constant', () => {
    const page = pages.find(({ route }) => route === '/uslugi/ai-i-automatyzacja');
    assert.ok(page, 'AI automation page is covered by the SERP limits');
    assert.ok(page.description.startsWith('Od procesu do wdrożenia.'), 'opens with the process, not the service name');
    assert.ok(page.description.includes('3 000 zł netto'), 'publishes the diagnosis price up front');
    assert.ok(page.description.includes('wdrożenie wyceniamy po diagnozie'), 'states that the rollout is quoted after the diagnosis');
    assert.ok(page.description.length <= 155, `description is ${page.description.length} chars`);
    const source = read(page.file);
    const price = source.match(/const DIAGNOSIS_PRICE = '([^']+)'/)?.[1] ?? '';
    assert.ok(price.length > 0, 'the page declares a single diagnosis price constant');
    assert.ok(page.description.includes(price), 'the description quotes the same price string as DIAGNOSIS_PRICE');
    for (const rel of [page.file, page.md]) {
        // The diagnosis fee is not deducted from the rollout: the user decided so on 2026-12-05.
        assert.doesNotMatch(read(rel), /odliczan/i, `${rel} must not promise the diagnosis fee back`);
    }
});

test('the AI automation twin mirrors every section heading of the page', () => {
    const page = pages.find(({ route }) => route === '/uslugi/ai-i-automatyzacja');
    assert.ok(page, 'AI automation page is covered by the SERP limits');
    const source = read(page.file);
    const headings = [...source.matchAll(/<Section[^>]*?title="([^"]+)"/g)].map((match) => match[1]);
    assert.ok(headings.length >= 6, `expected at least six sections, found ${headings.length}`);
    const twin = read(page.md);
    for (const heading of headings) {
        assert.ok(twin.includes(`## ${heading}`), `twin is missing the section: ${heading}`);
    }
});

test('the audit service page description keeps the price and the delivery time', () => {
    const page = pages.find(({ route }) => route === '/uslugi/audyt-e-commerce');
    assert.ok(page, 'audit page is covered by the SERP limits');
    assert.ok(page.description.includes('3 000 zł netto'), 'publishes the price up front');
    assert.ok(page.description.includes('5–7 dni'), 'publishes the delivery time');
    assert.ok(page.description.length <= 155, `description is ${page.description.length} chars`);
});

test('the audit service page title leads with the query it loses and keeps the brand', () => {
    // 12.12.2026: GSC gives the "audyt sklepu internetowego" family 497 impressions, of which
    // this page takes 231 — the checklist post's title held the exact phrase. The title now
    // carries it; the service phrase stays in the H1, description and URL.
    const page = pages.find(({ route }) => route === '/uslugi/audyt-e-commerce');
    assert.ok(page, 'audit page is covered by the SERP limits');
    assert.ok(page.title.toLowerCase().includes('audyt sklepu internetowego'), 'leads with the buying phrase');
    assert.ok(page.title.endsWith('| CreativeTrust'), 'keeps the brand suffix');
    assert.ok(page.title.length <= 60, `title is ${page.title.length} chars`);
});
