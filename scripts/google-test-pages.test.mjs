// Google test 2026-12-12 (parts 1, 3, 4): Clarity, CPS and the SSL article, rewritten to
// rank and to be quoted by AI answers. Hard content rules: one price, one turnaround,
// one interview length, no guarantees, no invented data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { applyKnowledgeBaseSeo } from '../src/lib/knowledge-base-seo.ts';
import { applyBlogPostFixes, getBlogSeoConfig } from '../src/lib/blog-seo.ts';
import { portableTextToMarkdown } from '../src/lib/markdown/portable-text.ts';
import { extractFaq } from '../src/lib/faq.ts';

const SSL = 'ssl-co-to-jest-i-czy-jest-potrzebne-4-powody-dla-ktorych-powinienes-go-wlaczyc';
const entry = { title: 'Nazwa', letter: 'x', shortDescription: 'Z CMS', seoDescription: 'Z CMS', content: [] };
const AUDIT_ANCHOR = 'audyt sklepu internetowego za 3 000 zł netto';

const pages = {
    clarity: { content: applyKnowledgeBaseSeo('clarity', entry).content, minWords: 1200, opens: 'Microsoft Clarity to ' },
    cps: { content: applyKnowledgeBaseSeo('cps', entry).content, minWords: 1200, opens: 'CPS to ' },
    [SSL]: { content: applyBlogPostFixes(SSL, { title: 'SSL', content: [] }).content, minWords: 1800, opens: 'SSL to ' },
};

const text = (block) => (block.children ?? []).map((child) => child.text).join('');
const words = (value) => value.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
const ABBREVIATIONS = /\b(np|m\.in|tzw|ang|ok|itp|itd|wg|zob)\./g;
const sentences = (value) => value.replace(ABBREVIATIONS, '$1').split(/(?<=[.!?])\s+(?=[\p{Lu}„"(])/u).filter(Boolean);
const linksIn = (content) =>
    content.flatMap((block) =>
        (block._type === 'table' ? [...block.head, ...block.rows.flat()] : [block]).flatMap((cell) =>
            (cell.markDefs ?? []).map((def) => ({
                href: def.href,
                anchor: (cell.children ?? cell.spans).filter((child) => child.marks.includes(def._key)).map((child) => child.text).join(''),
            })),
        ),
    );
const bodyWords = (content) =>
    words(
        portableTextToMarkdown(content)
            .replace(/\]\([^)]*\)/g, ']')
            .replace(/[#*|\-[\]>`]/g, ' '),
    );

for (const [slug, { content, minWords, opens }] of Object.entries(pages)) {
    const markdown = portableTextToMarkdown(content);
    const links = linksIn(content);

    test(`${slug}: reaches ${minWords} words`, () => {
        assert.ok(bodyWords(content) >= minWords, `${bodyWords(content)} words`);
    });

    test(`${slug}: opens with a 40–60 word definition („${opens.trim()}…”)`, () => {
        const [first] = content;
        assert.equal(first.style, 'normal');
        assert.ok(text(first).startsWith(opens), text(first).slice(0, 40));
        const count = words(text(first));
        assert.ok(count >= 40 && count <= 60, `${count} words`);
    });

    test(`${slug}: no paragraph is longer than 4 sentences`, () => {
        for (const block of content.filter((b) => b._type === 'block' && b.style === 'normal' && !b.listItem)) {
            assert.ok(sentences(text(block)).length <= 4, text(block).slice(0, 80));
        }
    });

    test(`${slug}: machine-readable facts – a table and a numbered list`, () => {
        assert.ok(content.some((b) => b._type === 'table'));
        assert.ok(content.some((b) => b.listItem === 'number'));
    });

    test(`${slug}: ≥4 FAQ answers of 40–60 words, in the HTML body`, () => {
        const faq = extractFaq(content);
        assert.ok(faq.length >= 4, `${faq.length} questions`);
        for (const { question, answer } of faq) {
            assert.ok(question.endsWith('?'), question);
            const count = words(answer);
            assert.ok(count >= 40 && count <= 60, `${question}: ${count} words`);
        }
    });

    test(`${slug}: CTA – one price with its year, turnaround, interview, named entity`, () => {
        assert.deepEqual(
            links.filter((link) => link.href === '/uslugi/audyt-e-commerce').map((link) => link.anchor),
            [AUDIT_ANCHOR],
        );
        assert.equal(markdown.match(/zł netto/g).length, 1, 'one price only');
        assert.match(markdown, /3 000 zł netto\]\(\/uslugi\/audyt-e-commerce\) \(cena z 2026 roku\)/);
        assert.match(markdown, /5–7 dni roboczych/);
        assert.doesNotMatch(markdown.replace(/5–7 dni roboczych/g, ''), /dni roboczych/);
        assert.match(markdown, /2 godziny wywiadu/);
        assert.match(markdown, /CreativeTrust \(agencja e-commerce, creativetrust\.pl\)/);
        assert.doesNotMatch(markdown, /gwarant|w dzisiejszych czasach/i);
    });

    test(`${slug}: 1–2 external sources and only live internal routes`, () => {
        const external = links.filter((link) => /^https?:\/\//.test(link.href));
        assert.ok(external.length >= 1 && external.length <= 2, external.map((link) => link.href).join(' '));
        for (const { href } of links.filter((link) => link.href.startsWith('/'))) {
            if (/^\/(baza-wiedzy|blog)\/./.test(href)) continue; // CMS slugs, checked against the live site in the run
            assert.ok(existsSync(new URL(`../src/app/(pl)${href}/page.tsx`, import.meta.url)), href);
        }
    });

    test(`${slug}: links each target at most once`, () => {
        const hrefs = links.map((link) => link.href);
        assert.deepEqual(hrefs, [...new Set(hrefs)]);
    });
}

test('part 3: links between the entries use the brief anchors', () => {
    const anchors = (content, href) => linksIn(content).filter((link) => link.href === href).map((link) => link.anchor);
    assert.deepEqual(anchors(pages.clarity.content, '/baza-wiedzy/cps'), ['koszt za sprzedaż (CPS)']);
    assert.deepEqual(anchors(pages.cps.content, '/baza-wiedzy/roi'), ['ROI']);
    assert.deepEqual(anchors(pages.cps.content, '/baza-wiedzy/clarity'), ['Microsoft Clarity']);
});

test('DefinedTerm sameAs points at a reference source for each term', () => {
    assert.deepEqual(applyKnowledgeBaseSeo('clarity', entry).sameAs, ['https://www.wikidata.org/wiki/Q107673229']);
    assert.deepEqual(applyKnowledgeBaseSeo('cps', entry).sameAs, ['https://en.wikipedia.org/wiki/Cost_per_sale']);
    const term = getBlogSeoConfig(SSL).extraSchemas.find((schema) => schema['@type'] === 'DefinedTerm');
    assert.equal(term.name, 'SSL (Secure Sockets Layer)');
    assert.deepEqual(term.sameAs, ['https://pl.wikipedia.org/wiki/Transport_Layer_Security']);
});

test('SEO titles stay untouched', () => {
    for (const slug of ['clarity', 'cps']) assert.equal(applyKnowledgeBaseSeo(slug, entry).seoTitle, undefined, slug);
    assert.equal(getBlogSeoConfig(SSL).title, 'Co to jest SSL? Jak działa certyfikat SSL i czy jest potrzebny | CreativeTrust');
});
