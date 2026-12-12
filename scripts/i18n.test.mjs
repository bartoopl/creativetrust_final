import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ROUTE_PAIRS, alternatePathFor, localeFromPath, localeOpenGraph, pageAlternates, selfAlternates } from '../src/lib/i18n.ts';

const SITE = 'https://www.creativetrust.pl';

/** App Router file for a URL path: Polish pages live in the (pl) route group. */
const pageFile = (path) => (path.startsWith('/en')
    ? `src/app${path}/page.tsx`
    : `src/app/(pl)${path === '/' ? '' : path}/page.tsx`);

test('every route pair has a page in both languages', () => {
    for (const [pl, en] of ROUTE_PAIRS) {
        assert.ok(existsSync(pageFile(pl)), `missing ${pageFile(pl)}`);
        assert.ok(existsSync(pageFile(en)), `missing ${pageFile(en)}`);
    }
});

test('route pairs are unique and English paths live under /en', () => {
    const pl = ROUTE_PAIRS.map(([p]) => p);
    const en = ROUTE_PAIRS.map(([, e]) => e);
    assert.equal(new Set(pl).size, pl.length);
    assert.equal(new Set(en).size, en.length);
    for (const path of en) assert.match(path, /^\/en(\/[a-z0-9-]+)*$/);
    for (const path of pl) assert.doesNotMatch(path, /^\/en(\/|$)/);
});

test('localeFromPath reads the /en prefix only', () => {
    assert.equal(localeFromPath('/'), 'pl');
    assert.equal(localeFromPath('/en'), 'en');
    assert.equal(localeFromPath('/en/services?x=1'), 'en');
    assert.equal(localeFromPath('/engineering'), 'pl');
    assert.equal(localeFromPath(null), 'pl');
});

test('alternatePathFor switches to the translated page or the other home', () => {
    assert.equal(alternatePathFor('/uslugi/strony-www', 'en'), '/en/services/websites');
    assert.equal(alternatePathFor('/en/services/websites/', 'pl'), '/uslugi/strony-www');
    assert.equal(alternatePathFor('/blog/some-post', 'en'), '/en');
    assert.equal(alternatePathFor('/en/unknown', 'pl'), '/');
    assert.equal(alternatePathFor('/kontakt', 'pl'), '/kontakt');
});

test('pageAlternates gives a self canonical and reciprocal hreflang links', () => {
    const pl = pageAlternates('/o-nas', 'pl', SITE);
    const en = pageAlternates('/o-nas', 'en', SITE);
    assert.equal(pl.canonical, `${SITE}/o-nas`);
    assert.equal(en.canonical, `${SITE}/en/about`);
    assert.deepEqual(pl.languages, en.languages);
    assert.deepEqual(en.languages, { 'pl-PL': `${SITE}/o-nas`, en: `${SITE}/en/about`, 'x-default': `${SITE}/o-nas` });
    assert.equal(pageAlternates('/', 'pl', SITE).canonical, SITE);
    assert.throws(() => pageAlternates('/blog', 'en', SITE));
});

test('localeOpenGraph gives pl_PL for Polish and en_GB with a Polish alternate for English', () => {
    assert.deepEqual(localeOpenGraph('pl'), { locale: 'pl_PL' });
    assert.equal(localeOpenGraph('pl').locale, 'pl_PL');
    assert.deepEqual(localeOpenGraph('en'), { locale: 'en_GB', alternateLocale: ['pl_PL'] });
});

test('selfAlternates gives a self canonical with self-referencing pl-PL and x-default', () => {
    const url = `${SITE}/blog/some-post`;
    assert.deepEqual(selfAlternates('/blog/some-post', SITE), {
        canonical: url,
        languages: { 'pl-PL': url, 'x-default': url },
    });
    assert.equal(selfAlternates('/blog/', SITE).canonical, `${SITE}/blog`);
});

test('Polish home and both layouts set og:locale through localeOpenGraph', () => {
    for (const file of ['src/app/(pl)/page.tsx', 'src/app/(pl)/layout.tsx', 'src/app/en/page.tsx', 'src/app/en/layout.tsx']) {
        assert.match(readFileSync(file, 'utf8'), /localeOpenGraph\('(pl|en)'\)/, file);
    }
});

test('Polish-only templates declare self-referencing hreflang', () => {
    for (const file of [
        'src/app/(pl)/blog/page.tsx',
        'src/app/(pl)/blog/[slug]/page.tsx',
        'src/app/(pl)/blog/kategoria/[slug]/page.tsx',
        'src/app/(pl)/blog/autor/[slug]/page.tsx',
        'src/app/(pl)/baza-wiedzy/page.tsx',
        'src/app/(pl)/baza-wiedzy/[slug]/page.tsx',
        'src/app/(pl)/portfolio/[slug]/page.tsx',
    ]) {
        assert.match(readFileSync(file, 'utf8'), /selfAlternates\(/, file);
    }
});

test('home hero H1 starts with the brand name in both languages', () => {
    const hero = readFileSync('src/components/home/HomeHero.tsx', 'utf8');
    assert.match(hero, /title: \['CreativeTrust — prowadzimy e‑commerce/);
    assert.match(hero, /title: \['CreativeTrust — we run e‑commerce/);
});
