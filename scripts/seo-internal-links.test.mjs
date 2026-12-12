import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { getBlogSeoConfig } from '../src/lib/blog-seo.ts';

const SRC = new URL('../src', import.meta.url).pathname;

function walk(dir) {
    return readdirSync(dir).flatMap((name) => {
        const full = join(dir, name);
        return statSync(full).isDirectory() ? walk(full) : [full];
    });
}

const tsxFiles = walk(SRC).filter((file) => file.endsWith('.tsx'));

test('no React key is assembled from a value and its label', () => {
    // Thrawn, GSC 16.11.2026: `key={item.href + item.label}` leaked "/blogBlog" and
    // "/kontaktKontakt" into the RSC payload, and Google crawled them as 404s.
    const offenders = tsxFiles.filter((file) => /key=\{[^}]*\+[^}]*\}/.test(readFileSync(file, 'utf8')));
    assert.deepEqual(offenders, [], `keys built by concatenation: ${offenders.join(', ')}`);
});

test('the Markdown twin is noindex but still followed', () => {
    const server = readFileSync(join(SRC, 'lib/markdown/server.ts'), 'utf8');
    assert.match(server, /'X-Robots-Tag': 'noindex, follow'/, 'the .md response must keep the twin out of the index and its links crawlable');
});

const EXPECTED_LINKS = {
    'audyt-e-commerce-checklista': ['/uslugi/audyt-e-commerce', '/uslugi/zarzadzanie-e-commerce'],
    'ile-kosztuje-audyt-e-commerce': ['/uslugi/audyt-e-commerce', '/uslugi/zarzadzanie-e-commerce'],
    'audyt-seo-sklepu-internetowego-checklista': ['/uslugi/audyt-e-commerce'],
    'audyt-ux-sklepu-internetowego-checklista': ['/uslugi/audyt-e-commerce'],
    'audyt-strony-internetowej-checklista': ['/uslugi/audyt-strony-internetowej', '/uslugi/strony-www'],
    'ile-kosztuje-audyt-strony-internetowej': ['/uslugi/audyt-strony-internetowej', '/uslugi/strony-www'],
    'tworzenie-stron-internetowych-przewodnik-od-a-do-z-dla-kreatywnych-przedsiebiorcow': ['/uslugi/strony-www', '/uslugi/e-commerce'],
    'jak-stworzyc-skuteczny-sklep-internetowy-6-czynnikow-ktore-musisz-wziac-pod-uwage': ['/uslugi/e-commerce', '/uslugi/strony-www'],
};

test('the buying-question posts carry the service links they answer for', () => {
    for (const [slug, hrefs] of Object.entries(EXPECTED_LINKS)) {
        const config = getBlogSeoConfig(slug);
        assert.ok(config, `${slug}: no SEO config`);
        const actual = config.links.map((link) => link.href);
        assert.deepEqual(actual, hrefs, `${slug}: wrong service links`);
        for (const link of config.links) {
            assert.ok([...link.title].length >= 8, `${slug}: anchor too short: ${link.title}`);
            assert.ok(link.description.length >= 40, `${slug}: link needs a sentence of context`);
        }
    }
});

test('the e-commerce audit page targets the "audyt sklepu internetowego" keyword', () => {
    const source = readFileSync(join(SRC, 'app/(pl)/uslugi/audyt-e-commerce/page.tsx'), 'utf8');
    // The SERP title carries the buying phrase "audyt sklepu internetowego" (GSC 12.12.2026: the
    // checklist post's title was taking that query family); the service phrase "audyt sklepu
    // e-commerce" stays in the URL, H1 and body asserted below.
    // The title is read from the PAGE_TITLE constant, so this test does not pin a copy of the string.
    const titleMatch = source.match(/const PAGE_TITLE = '([^']+)'/);
    assert.ok(titleMatch, 'the page must declare the title as PAGE_TITLE');
    const title = titleMatch[1];
    assert.ok(title.toLowerCase().includes('audyt sklepu internetowego'), `title must carry the buying phrase: ${title}`);
    assert.ok(title.endsWith('| CreativeTrust'), 'title must end with the brand');
    assert.ok([...title].length <= 60, `title is ${[...title].length} chars`);
    // The description is read from PAGE_DESCRIPTION for the same reason: no copy of the string here.
    const descriptionMatch = source.match(/const PAGE_DESCRIPTION = '([^']+)'/);
    assert.ok(descriptionMatch, 'the page must declare the description as PAGE_DESCRIPTION');
    assert.ok(
        descriptionMatch[1].toLowerCase().includes('audyt sklepu internetowego'),
        `description must carry the target keyword: ${descriptionMatch[1]}`
    );
    assert.match(source, /Audyt sklepu internetowego \(e-commerce\): zobacz, gdzie tracisz sprzedaż, marżę/, 'H1 must contain the target keyword');
    assert.match(source, /title="Czym jest audyt sklepu internetowego"/, 'the first H2 must contain the target keyword');
    assert.match(source, /Audyt sklepu internetowego \(e-commerce\) to analiza sklepu/, 'first paragraph must contain the target keyword');
});

test('the service pages link back to the checklists', () => {
    const pages = {
        'app/(pl)/uslugi/audyt-strony-internetowej/page.tsx': '/blog/audyt-strony-internetowej-checklista',
        'app/(pl)/uslugi/e-commerce/page.tsx': '/blog/audyt-e-commerce-checklista',
    };
    for (const [page, checklist] of Object.entries(pages)) {
        const source = readFileSync(join(SRC, page), 'utf8');
        assert.match(source, /<RelatedLinks/, `${page}: no related-reading block`);
        assert.ok(source.includes(checklist), `${page}: missing ${checklist}`);
    }
});

test('the AI automation service page carries the service phrase and is linked from the three related pages', () => {
    const page = 'app/(pl)/uslugi/ai-i-automatyzacja/page.tsx';
    const source = readFileSync(join(SRC, page), 'utf8');
    const title = source.match(/const PAGE_TITLE = '([^']+)'/)?.[1] ?? '';
    assert.ok(title.toLowerCase().includes('wdrożenie ai i automatyzacji'), `title must carry the service phrase: ${title}`);
    assert.match(source, /title={<\u003eWdrożenie AI i automatyzacji: od procesu do/, 'H1 must carry the service phrase');
    assert.ok(!source.includes('Wdrożenie AI i automatyzacji w firmie: od procesu do'), 'H1 must not repeat "w firmie" from the title');
    const firstParagraph = source.match(/<p className="ct-body">\s*([^<]+)/)?.[1] ?? '';
    assert.ok(firstParagraph.includes('w firmie'), 'the first paragraph carries "w firmie"');
    const firstH2 = source.match(/<Section eyebrow="Metoda" title="([^"]+)"/)?.[1] ?? '';
    assert.ok(firstH2.includes('w firmie'), 'the first H2 carries "w firmie"');
    for (const from of ['marketing-automation', 'zarzadzanie-e-commerce', 'audyt-e-commerce']) {
        const other = readFileSync(join(SRC, `app/(pl)/uslugi/${from}/page.tsx`), 'utf8');
        assert.ok(
            other.includes('<Link href="/uslugi/ai-i-automatyzacja" style={linkStyle}>wdrożenie AI i automatyzacji</Link>'),
            `${from}: missing descriptive link to the new service page`
        );
    }
});
