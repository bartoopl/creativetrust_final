// Google test 2026-12-12, part 2: one contextual link per source article to Clarity,
// CPS or the SSL article, with the anchor from the brief, placed in the body text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyBlogPostFixes } from '../src/lib/blog-seo.ts';

const SSL = '/blog/ssl-co-to-jest-i-czy-jest-potrzebne-4-powody-dla-ktorych-powinienes-go-wlaczyc';

/** Source article → [heading the paragraph sits before (as in the CMS), target, anchor]. */
const LINKS = [
    ['audyt-ux-sklepu-internetowego-checklista', 'Ile trwa audyt UX sklepu', '/baza-wiedzy/clarity', 'narzędzia do analizy zachowań użytkowników (np. Microsoft Clarity)'],
    ['audyt-e-commerce-checklista', 'Ile trwa audyt e-commerce', '/baza-wiedzy/clarity', 'mapy cieplne i nagrania sesji (Microsoft Clarity)'],
    ['audyt-strony-internetowej-checklista', 'Ile trwa audyt strony internetowej', '/baza-wiedzy/clarity', 'Microsoft Clarity'],
    ['sprzedaz-rosnie-koszyk-stoi-co-naprawde-napedza-polski-e-commerce', '2. Powroty i baza klientów', '/baza-wiedzy/clarity', 'nagrania sesji użytkowników'],
    ['roas-cac-ltv-w-performance-marketingu', 'Najczęstsze błędy', '/baza-wiedzy/cps', 'CPS (koszt za sprzedaż)'],
    ['google-ads-dla-b2b-jak-zbierac-leady', 'Najczęstsze błędy', '/baza-wiedzy/cps', 'model rozliczenia za sprzedaż (CPS)'],
    ['optymalizacja-budzetu-google-ads', 'Najczęstsze błędy', '/baza-wiedzy/cps', 'koszt za sprzedaż'],
    ['audyt-konta-google-ads-checklista', 'Struktura konta i kampanii', '/baza-wiedzy/cps', 'CPS w raportach'],
    ['core-web-vitals-w-ecommerce', 'Jak mierzyć efekt', SSL, 'HTTPS i certyfikat SSL'],
    ['migracja-sklepu-bez-utraty-seo', 'Najczęstsze błędy', SSL, 'certyfikat SSL'],
    ['audyt-strony-internetowej-checklista', 'Ile trwa audyt strony internetowej', SSL, 'certyfikat SSL'],
    ['ile-trwa-stworzenie-strony-internetowej', 'Najczęstsze błędy', SSL, 'SSL'],
];

const block = (style, text, key) => ({ _type: 'block', _key: key, style, markDefs: [], children: [{ _type: 'span', _key: `${key}s`, text, marks: [] }] });
const cmsBody = (heading) => [block('h2', 'Wstęp', 'a'), block('normal', 'Treść sekcji.', 'b'), block('h3', heading, 'c'), block('normal', 'Dalsza treść.', 'd')];
const anchorsTo = (content, href) =>
    content.flatMap((b) =>
        (b.markDefs ?? [])
            .filter((def) => def.href === href)
            .map((def) => b.children.filter((child) => child.marks.includes(def._key)).map((child) => child.text).join('')),
    );

for (const [slug, heading, href, anchor] of LINKS) {
    test(`${slug} links ${href} as „${anchor}” in the body`, () => {
        const { content } = applyBlogPostFixes(slug, { title: 'x', content: cmsBody(heading) });
        assert.deepEqual(anchorsTo(content, href), [anchor], 'exactly one link with the brief anchor');
        const at = content.findIndex((b) => anchorsTo([b], href).length);
        assert.equal(content[at].style, 'normal', 'a paragraph, not a heading or a related-posts block');
        assert.equal(content[at + 1].children[0].text, heading, 'right before the planned heading');
    });

    test(`${slug} does not double a link the CMS already has (${href})`, () => {
        const linked = block('normal', 'Link już jest.', 'x');
        linked.markDefs = [{ _key: 'm', _type: 'link', href }];
        linked.children[0].marks = ['m'];
        const { content } = applyBlogPostFixes(slug, { title: 'x', content: [...cmsBody(heading), linked] });
        assert.equal(anchorsTo(content, href).length, 1);
    });
}
