// SEO expansion 2026-12-12: six pages ranking 27–57 get a full answer, a table,
// contextual links, an FAQ and the audit CTA. Content rules are hard: one price,
// one turnaround, one interview length, no guarantees.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { applyKnowledgeBaseSeo } from '../src/lib/knowledge-base-seo.ts';
import { applyBlogPostFixes } from '../src/lib/blog-seo.ts';
import { portableTextToMarkdown } from '../src/lib/markdown/portable-text.ts';
import { extractFaq } from '../src/lib/faq.ts';

const SSL = 'ssl-co-to-jest-i-czy-jest-potrzebne-4-powody-dla-ktorych-powinienes-go-wlaczyc';
const entry = { title: 'Nazwa', letter: 'x', shortDescription: 'Z CMS', seoDescription: 'Z CMS', content: [] };

/** Slug → [rendered body, minimum words]. */
const pages = {
    clarity: [applyKnowledgeBaseSeo('clarity', entry).content, 1200],
    cps: [applyKnowledgeBaseSeo('cps', entry).content, 1200],
    [SSL]: [applyBlogPostFixes(SSL, { title: 'SSL', content: [] }).content, 1800],
    'google-analytics': [applyKnowledgeBaseSeo('google-analytics', entry).content, 1200],
    html: [applyKnowledgeBaseSeo('html', entry).content, 1200],
    'sales-manago': [applyKnowledgeBaseSeo('sales-manago', entry).content, 1200],
};

const markdownOf = (content) => portableTextToMarkdown(content);
const wordsOf = (markdown) =>
    markdown
        .replace(/\]\([^)]*\)/g, ']')
        .replace(/[#*|\-[\]>`]/g, ' ')
        .split(/\s+/)
        .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
const internalLinks = (markdown) => [...markdown.matchAll(/\]\((\/[^)\s]*)\)/g)].map((match) => match[1]);

for (const [slug, [content, minimum]] of Object.entries(pages)) {
    const markdown = markdownOf(content);

    test(`${slug}: reaches ${minimum} words`, () => {
        assert.ok(wordsOf(markdown) >= minimum, `${wordsOf(markdown)} words`);
    });

    test(`${slug}: opens with a direct answer, not a heading`, () => {
        assert.equal(content[0].style, 'normal');
        assert.doesNotMatch(markdown, /w dzisiejszych czasach/i);
    });

    test(`${slug}: has a table, ≥4 FAQ questions and ≥3 contextual links`, () => {
        assert.ok(content.some((block) => block._type === 'table'));
        assert.ok(extractFaq(content).length >= 4, `${extractFaq(content).length} FAQ`);
        assert.ok(new Set(internalLinks(markdown)).size >= 3, internalLinks(markdown).join(' '));
    });

    test(`${slug}: the CTA names only the audit price, turnaround and interview`, () => {
        assert.match(markdown, /3 000 zł netto/);
        assert.match(markdown, /5–7 dni roboczych/);
        assert.match(markdown, /2 godziny wywiadu/);
        assert.ok(internalLinks(markdown).includes('/uslugi/audyt-e-commerce'));
        assert.equal(markdown.match(/zł netto/g).length, 1, 'one price only');
        assert.doesNotMatch(markdown.replace(/5–7 dni roboczych/g, ''), /dni roboczych/);
        assert.doesNotMatch(markdown, /gwarant/i);
    });

    test(`${slug}: static internal links point at existing routes`, () => {
        for (const href of internalLinks(markdown)) {
            if (/^\/(baza-wiedzy|blog)\/./.test(href)) continue; // CMS slugs, checked against the live site in the run
            const dir = new URL(`../src/app/(pl)${href}/page.tsx`, import.meta.url);
            assert.ok(existsSync(dir), href);
        }
    });
}

test('new KB meta copy fits the 160-character CMS limits', () => {
    for (const slug of ['clarity', 'google-analytics', 'html']) {
        const { seoDescription, shortDescription } = applyKnowledgeBaseSeo(slug, entry);
        assert.ok(seoDescription.length <= 160, `${slug} seoDescription ${seoDescription.length}`);
        assert.ok(shortDescription.length <= 160, `${slug} shortDescription ${shortDescription.length}`);
    }
});
