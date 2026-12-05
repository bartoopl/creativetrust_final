import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { services, landingsFor } from '../src/lib/site-services.ts';

const header = readFileSync(new URL('../src/components/Header.tsx', import.meta.url), 'utf8');
const sheetAt = header.indexOf('id="mobile-menu"');
const sheet = sheetAt === -1 ? '' : header.slice(sheetAt);

test('the mobile sheet renders the services catalogue as a second level', () => {
    assert.ok(sheetAt !== -1, 'the mobile sheet is missing');
    // A disclosure, not a link straight to /uslugi: on a phone the catalogue has to open in place.
    const trigger = sheet.match(/<button[^>]*aria-expanded=\{mobileServicesOpen\}[^>]*>/s)?.[0] ?? '';
    assert.ok(trigger, 'the mobile sheet needs an expandable services trigger');
    assert.match(trigger, /aria-controls="mobile-services"/, 'the trigger names the panel it controls');
    assert.match(trigger, /type="button"/, 'a disclosure must not submit anything');
    assert.ok(sheet.includes('id="mobile-services"'), 'the panel the trigger controls is missing');
});

test('the mobile catalogue comes from site-services, not a hand-written list', () => {
    assert.match(
        header,
        /import \{ landingsFor, servicesFor \} from '@\/lib\/site-services';/,
        'the sheet must read the catalogue from its single source'
    );
    assert.ok(sheet.includes('servicesFor(locale)'), 'service rows must come from servicesFor(locale)');
    assert.ok(sheet.includes('landingsFor(locale)'), 'landing rows must come from landingsFor(locale)');
    // Every published service reaches the phone menu without touching the header.
    for (const service of services) {
        assert.ok(!header.includes(`href={\`${service.href}\`}`), `${service.href} must not be hard-coded in the header`);
    }
});

test('the mobile sheet keeps exactly one link to the full catalogue', () => {
    const allServices = sheet.match(/href=\{t\.allServices\.href\}/g) ?? [];
    assert.equal(allServices.length, 1, 'one "all services" link, inside the expanded panel');
    assert.ok(sheet.includes('{t.allServices.label}'), 'the link keeps its label');
});

test('the second level closes with the sheet so the menu always opens collapsed', () => {
    assert.match(header, /setMobileServicesOpen\(false\)/, 'opening the sheet must reset the second level');
    const toggleAt = header.indexOf('const toggleMobile');
    assert.ok(toggleAt !== -1, 'the sheet toggle disappeared');
    const toggle = header.slice(toggleAt, toggleAt + 400);
    assert.match(toggle, /setMobileServicesOpen\(false\)/, 'the reset belongs to the open path, not a stray line');
});

test('the landing group keeps the desktop wording', () => {
    assert.equal(landingsFor('pl').length > 0, true);
    assert.ok(header.includes("landings: 'Konkretne potrzeby'"), 'Polish label for the landing group');
    assert.ok(header.includes("landings: 'Landing pages'"), 'English label for the landing group');
});
