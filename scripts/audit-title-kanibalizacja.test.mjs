import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyBlogPostFixes, getBlogSeoConfig } from '../src/lib/blog-seo.ts';

/**
 * Brief SEO 12.12.2026 (GSC 90 days to 10.12.2026): the "audyt sklepu internetowego*" family gets
 * 497 impressions and 0 clicks; the service page takes 231 of them, the checklist post 201,
 * because the post's title carried the exact phrase and the service page's did not.
 *
 * The fixtures below are the first paragraphs as stored in Payload on 12.12.2026 (read through
 * `/api/posts?where[slug][equals]=…`), so the overlay is exercised against the real text.
 */
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const span = (text, marks = []) => ({ _type: 'span', _key: `s-${text.slice(0, 6)}`, text, marks });

const block = (text, style = 'normal') => ({
    _type: 'block',
    _key: `k-${text.slice(0, 10)}`,
    style,
    markDefs: [],
    children: [span(text)],
});

const SEO_INTRO =
    'Audyt SEO sklepu internetowego obejmuje indeksację katalogu, jakość adresów z filtrów i sortowania, dane strukturalne produktów, linkowanie wewnętrzne i wydajność szablonów. Nie da się go zrobić z perspektywy jednej strony, bo sklep to tysiące adresów generowanych przez system.';
const UX_INTRO =
    'Audyt UX sklepu internetowego sprawdza, czy klient przechodzi drogę od wejścia do potwierdzenia zamówienia bez zgadywania i bez cofania. Obejmuje wyszukiwanie, kategorie, kartę produktu, koszyk, checkout, formularze i komunikaty błędów.';

const post = (intro) => ({
    title: 'Tytuł z Payload',
    seoTitle: 'SEO title z Payload',
    seoDescription: 'Opis z Payload.',
    content: [block(intro), block('Drugi akapit.'), block('Co obejmuje audyt', 'h2'), block('Treść.')],
});

const linksTo = (content, href) =>
    (content ?? []).flatMap((b) =>
        (b.markDefs ?? [])
            .filter((def) => def.href === href)
            .map((def) => ({
                text: (b.children ?? [])
                    .filter((child) => child.marks?.includes(def._key))
                    .map((child) => child.text)
                    .join(''),
                index: b,
            })),
    );

const paragraphIndex = (content, href) =>
    content.findIndex((b) => (b.markDefs ?? []).some((def) => def.href === href));

test('the audit service title carries the buying phrase, the price and the brand within 60 chars', () => {
    const source = read('src/app/(pl)/uslugi/audyt-e-commerce/page.tsx');
    const title = source.match(/const PAGE_TITLE = '([^']+)'/)?.[1];
    assert.ok(title, 'PAGE_TITLE constant');
    assert.ok([...title].length <= 60, `title is ${[...title].length} chars`);
    assert.ok(title.toLowerCase().includes('audyt sklepu internetowego'), 'carries the query the page loses');
    assert.ok(title.includes('3 000 zł'), 'publishes the price up front');
    assert.ok(title.endsWith('| CreativeTrust'), 'keeps the brand suffix');
    // The twin Markdown carries the same string (meta-lengths.test.mjs pins both).
    assert.ok(read('content/ai/uslugi/audyt-e-commerce.md').includes(`title: "${title}"`), 'md twin title');
    // H1 and the service phrase stay where they were.
    assert.match(source, /Audyt sklepu internetowego \(e-commerce\): zobacz, gdzie tracisz sprzedaż, marżę/);
});

test('the audit service description is untouched: phrase first, price and delivery time inside', () => {
    const source = read('src/app/(pl)/uslugi/audyt-e-commerce/page.tsx');
    const description = source.match(/const PAGE_DESCRIPTION = '([^']+)'/)?.[1] ?? '';
    assert.ok(description.startsWith('Audyt sklepu internetowego'), 'opens with the query');
    assert.ok(description.includes('3 000 zł netto'), 'price');
    assert.ok(description.includes('5–7 dni'), 'delivery time');
    assert.ok([...description].length <= 155, `${[...description].length} chars`);
});

test('the checklist post title gives the exact phrase up and counts the points the table has', () => {
    const config = getBlogSeoConfig('audyt-e-commerce-checklista');
    assert.ok(config?.title, 'overlay title');
    const title = config.title;
    assert.ok([...title].length <= 60, `title is ${[...title].length} chars`);
    assert.doesNotMatch(title, /audyt sklepu internetowego/i, 'the exact phrase belongs to the service page');
    // The article's checklist table has 16 rows: one header and 15 points.
    assert.match(title, /\b15 punktów\b/);
    const applied = applyBlogPostFixes('audyt-e-commerce-checklista', post('Akapit.'));
    assert.equal(applied.seoTitle, title);
});

test('the SEO and UX checklists link the service from the first paragraph, with the planned anchor', () => {
    const cases = [
        { slug: 'audyt-seo-sklepu-internetowego-checklista', intro: SEO_INTRO },
        { slug: 'audyt-ux-sklepu-internetowego-checklista', intro: UX_INTRO },
    ];
    for (const { slug, intro } of cases) {
        const { content } = applyBlogPostFixes(slug, post(intro));
        const links = linksTo(content, '/uslugi/audyt-e-commerce');
        assert.equal(links.length, 1, `${slug}: expected exactly one service link`);
        assert.equal(links[0].text, 'audyt sklepu internetowego', `${slug}: anchor`);
        const at = paragraphIndex(content, '/uslugi/audyt-e-commerce');
        assert.ok(at >= 0 && at < 2, `${slug}: the link sits in paragraph ${at + 1}, not in the first two`);
        // The editor's paragraph survives; the overlay only appends one sentence.
        const text = content[at].children.map((child) => child.text).join('');
        assert.ok(text.startsWith(intro.slice(0, 60)), `${slug}: the original paragraph was rewritten`);
        assert.ok(text.includes('3 000 zł netto') || text.includes('5–7 dni'), `${slug}: no price or timing`);
    }
});

test('a renamed opening paragraph leaves the checklist overlay alone', () => {
    const edited = post('Akapit po redakcji.');
    const { content } = applyBlogPostFixes('audyt-seo-sklepu-internetowego-checklista', edited);
    assert.deepEqual(linksTo(content, '/uslugi/audyt-e-commerce'), []);
});

test('the two new FAQ answers stay on the page, in its schema input and in the Markdown twin', () => {
    const source = read('src/app/(pl)/uslugi/audyt-e-commerce/page.tsx');
    const md = read('content/ai/uslugi/audyt-e-commerce.md');
    const questions = [
        'Czy robicie audyt sklepu na Magento, PrestaShop i WooCommerce?',
        'Czy audyt sklepu z branży fashion wygląda inaczej?',
    ];
    for (const question of questions) {
        assert.ok(source.includes(`question: '${question}'`), `page.tsx: ${question}`);
        assert.ok(md.includes(`### ${question}`), `md twin: ${question}`);
    }
    // The FAQ array feeds buildFaqSchema, so both answers reach the visible HTML and FAQPage.
    assert.match(source, /const faqSchema = buildFaqSchema\(faqs\)/);
    // The fashion answer repeats the claim the /o-nas page publishes, not a new number.
    assert.ok(md.includes('Trzy ogólnopolskie marki odzieżowe'), 'fashion answer');
    assert.ok(read('content/ai/o-nas.md').includes('ogólnopolskie marki odzieżowe'), 'source of the claim');
});
