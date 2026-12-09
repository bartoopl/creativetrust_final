import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    AUDIT_PRICE_ROWS,
    PRICE_CHECK_DATE,
    applyBlogPostFixes,
    auditPriceItemList,
    auditPriceStats,
    getBlogSeoConfig,
} from '../src/lib/blog-seo.ts';
import { portableTextToMarkdown } from '../src/lib/markdown/portable-text.ts';

const block = (style, text) => ({
    _type: 'block',
    _key: text.slice(0, 12),
    style,
    markDefs: [],
    children: [{ _type: 'span', _key: 's', text, marks: [] }],
});
const text = (b) => (b.children ?? []).map((child) => child.text).join('');

// The article as the CMS stores it on 2026-12-09 (POST /api/posts?where[slug][equals]=ile-kosztuje-audyt-e-commerce).
const SLUG = 'ile-kosztuje-audyt-e-commerce';
const LEAD =
    'Audyt e-commerce kosztuje w Polsce od około 3 000 do 16 900 zł netto. Dolna granica to przegląd jednego sklepu z jednym magazynem i kilkoma integracjami, górna to katalog z dziesiątkami tysięcy adresów, wieloma rynkami i historią migracji.';
const cmsPost = () => ({
    title: 'Ile kosztuje audyt e-commerce w 2026 roku',
    seoTitle: 'Ile kosztuje audyt e-commerce w 2026 | CreativeTrust',
    seoDescription: 'CMS description',
    _updatedAt: '2026-11-23T10:00:00.000Z',
    content: [
        block('normal', LEAD),
        block(
            'normal',
            'Nasz audyt kosztuje 3 000 zł netto i jest odliczany w pierwszym miesiącu stałej współpracy. Poniżej rozkładam cenę na czynniki.'
        ),
        block('h2', 'Ile kosztuje audyt e-commerce w 2026 roku?'),
        block('normal', 'Widełki na rynku są szerokie, bo „audyt e-commerce” oznacza dziś trzy różne usługi.'),
        block('normal', 'Ceny sprawdzone 17.11.2026, netto:'),
        {
            _type: 'table',
            _key: 't',
            head: [
                { spans: [{ _type: 'span', _key: 'h0', text: 'Źródło, sprawdzone 17.11.2026', marks: [] }] },
                { spans: [{ _type: 'span', _key: 'h1', text: 'Kwota', marks: [] }] },
                { spans: [{ _type: 'span', _key: 'h2', text: 'Co obejmuje według opisu na stronie', marks: [] }] },
            ],
            rows: [
                {
                    cells: [
                        { spans: [{ _type: 'span', _key: 'c0', text: 'strategicmind.pl/audyt-ecommerce', marks: [] }] },
                        { spans: [{ _type: 'span', _key: 'c1', text: '5 720-14 400 zł', marks: [] }] },
                        { spans: [{ _type: 'span', _key: 'c2', text: 'Audyt sprzedaży online', marks: [] }] },
                    ],
                },
            ],
        },
        block('normal', 'To nie jest ranking. To cztery punkty odniesienia.'),
        block('normal', 'Nasza cena to 3 000 zł netto za audyt czterech obszarów.'),
        block('h2', 'Co podnosi cenę audytu e-commerce?'),
        block('normal', 'Cenę podnosi praca, nie „wartość marki”.'),
    ],
});

test('the table carries ten offers from nine providers, each with a source URL', () => {
    assert.equal(AUDIT_PRICE_ROWS.length, 10);
    assert.equal(new Set(AUDIT_PRICE_ROWS.map((row) => row.provider)).size, 9);
    for (const row of AUDIT_PRICE_ROWS) {
        assert.match(row.url, /^https:\/\/\S+$/, `${row.provider}: source must be an absolute https URL`);
        assert.ok(row.scope.trim().length > 10, `${row.provider}: scope missing`);
        assert.equal(
            Number(row.amount !== undefined) + Number(row.lowPrice !== undefined),
            1,
            `${row.provider}: exactly one of amount/lowPrice`
        );
        assert.ok(row.price.includes('zł'), `${row.provider}: price text must carry the currency`);
    }
});

test('the entry prices put the median at 3 500 zł and our fee 500 zł below it', () => {
    const stats = auditPriceStats();
    assert.deepEqual(stats.starting, [800, 1290, 2000, 3000, 3500, 3900, 3960, 5720, 8900]);
    assert.equal(stats.median, 3500);
    assert.equal(stats.ours, 3000);
    assert.equal(stats.belowMedian, -500);
    assert.equal(stats.belowMedianPercent, -14);
    assert.equal(stats.lowest, 800);
    assert.equal(stats.highest, 14900, 'the range covers every row, not one price per provider');
});

test('the ItemList is ten Offer items with PLN prices and no Dataset', () => {
    const schema = auditPriceItemList;
    assert.equal(schema['@type'], 'ItemList');
    assert.equal(schema.numberOfItems, 10);
    assert.equal(schema.itemListElement.length, 10);
    const offers = schema.itemListElement.map((entry) => {
        assert.equal(entry['@type'], 'ListItem');
        assert.equal(entry.item['@type'], 'Offer');
        assert.match(entry.item.url, /^https:\/\//);
        return entry.item;
    });
    const fixed = offers.filter((offer) => offer.price !== undefined);
    const ranges = offers.filter((offer) => offer.priceSpecification);
    assert.equal(fixed.length + ranges.length, 10);
    for (const offer of fixed) assert.equal(offer.priceCurrency, 'PLN');
    for (const offer of ranges) {
        assert.equal(offer.priceSpecification.priceCurrency, 'PLN');
        assert.equal(offer.priceSpecification.lowPrice > 0, true);
    }
    assert.equal(offers.find((offer) => offer.name.startsWith('CreativeTrust')).price, 3000);
    assert.equal(offers.find((offer) => offer.name.startsWith('E2G')).priceSpecification.lowPrice, 800);
    assert.ok(!JSON.stringify(schema).includes('Dataset'));
});

test('the lead and the section quote the numbers from the table, not the old ones', () => {
    const post = applyBlogPostFixes(SLUG, cmsPost());
    const lead = text(post.content[0]);
    assert.match(lead, /^Audyt e-commerce kosztuje w Polsce od 800 do 14 900 zł netto \(10 ofert, 9 dostawców, sprawdzone 9 grudnia 2026\)/);
    assert.match(lead, /Mediana to 3 500 zł/);
    assert.match(lead, /3 000 zł netto — 500 zł poniżej mediany/);

    const markdown = portableTextToMarkdown(post.content);
    assert.ok(!markdown.includes('17.11.2026'), 'the old check date must be gone');
    assert.match(markdown, /Ceny sprawdzone 9 grudnia 2026, netto/);
    for (const row of AUDIT_PRICE_ROWS) {
        assert.ok(markdown.includes(row.provider), `${row.provider}: missing from the table`);
        assert.ok(markdown.includes(row.url), `${row.provider}: source link missing`);
    }
    assert.match(markdown, /Mediana cen wejściowych to 3 500 zł/);
    assert.match(markdown, /poniżej mediany \(−14%\)/, 'the percentage carries a typographic minus');
    assert.match(markdown, /Rozstęp: od 800 zł do 14 900 zł wejściowo/);
    assert.match(markdown, /odliczany w pierwszym miesiącu stałej współpracy/, 'the fee-credit rule stays');
});

test('the table replaces the old three-row table and keeps its heading', () => {
    const post = applyBlogPostFixes(SLUG, cmsPost());
    const tables = post.content.filter((block) => block._type === 'table');
    assert.equal(tables.length, 1);
    assert.equal(tables[0].head.length, 4);
    assert.deepEqual(
        tables[0].head.map((cell) => cell.spans.map((span) => span.text).join('')),
        ['Wykonawca', 'Zakres według opisu dostawcy', 'Cena netto (wejściowa)', 'Źródło']
    );
    assert.equal(tables[0].rows.length, 10);
    const firstRow = tables[0].rows[0].map((cell) => cell.spans.map((span) => span.text).join(''));
    assert.equal(firstRow[0], 'E2G');
    assert.match(firstRow[2], /^od 800 zł/);
    assert.ok(post.content.some((block) => block.style === 'h2' && text(block) === 'Ile kosztuje audyt e-commerce w 2026 roku?'));
});

test('the methodology section sits right before the first content H2', () => {
    const post = applyBlogPostFixes(SLUG, cmsPost());
    const headings = post.content.filter((block) => block.style === 'h2').map(text);
    assert.deepEqual(headings, ['Ile kosztuje audyt e-commerce w 2026 roku?', 'Jak sprawdziliśmy ceny', 'Co podnosi cenę audytu e-commerce?']);
    const index = post.content.findIndex((block) => block.style === 'h2' && text(block) === 'Jak sprawdziliśmy ceny');
    const body = text(post.content[index + 1]);
    assert.equal(body.split('. ').length - 1, 2, 'three sentences of method');
    assert.match(body, /Każdą cenę wzięliśmy z cennika na stronie dostawcy/);
});

test('the meta description fits 155 characters and dates the check', () => {
    const config = getBlogSeoConfig(SLUG);
    assert.ok(config.description.length <= 155, `description is ${config.description.length} chars`);
    assert.match(config.description, /sprawdzone 9\.12\.2026/);
    assert.match(config.description, /od 800 do 14 900 zł/);
    assert.equal(config.dateModified, PRICE_CHECK_DATE);
    assert.equal(config.extraSchemas.length, 1);
    assert.equal(config.extraSchemas[0]['@type'], 'ItemList');
    assert.equal(config.links[0].title, 'Audyt e-commerce 3 000 zł');
    assert.equal(config.title, undefined, 'the CMS title stays');
});

test('the fee-credit rule is not a claim of this refresh', () => {
    // The article keeps "odliczany w pierwszym miesiącu stałej współpracy" (rule of
    // 2026-12-04, PR #65). It is not the AI-diagnosis fee, which is not credited.
    const config = getBlogSeoConfig(SLUG);
    assert.ok(!JSON.stringify(config).includes('odliczana od wdrożenia'));
});
