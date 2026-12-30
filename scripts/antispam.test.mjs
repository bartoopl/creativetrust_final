import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateFormTime, validateContent, validateHoneypot, checkEmailRateLimit, containsLink, getClientIP } from '../src/lib/antispam.ts';

test('form timestamp is required and must be plausible', () => {
    assert.equal(validateFormTime(undefined), false);
    assert.equal(validateFormTime('1'), false);
    assert.equal(validateFormTime(Date.now()), false); // too fast
    assert.equal(validateFormTime(Date.now() + 60_000), false); // from the future
    assert.equal(validateFormTime(Date.now() - 2 * 24 * 3600_000), false); // stale
    assert.equal(validateFormTime(Date.now() - 10_000), true);
});

test('honeypot tolerates non-string values', () => {
    assert.equal(validateHoneypot({ website: '' }), true);
    assert.equal(validateHoneypot({}), true);
    assert.equal(validateHoneypot({ website: 'http://spam' }), false);
    assert.equal(validateHoneypot({ website: { a: 1 } }), false);
});

test('more than two links is rejected', () => {
    assert.equal(validateContent({ message: 'http://a.pl http://b.pl' }).valid, true);
    assert.equal(validateContent({ message: 'http://a.pl http://b.pl http://c.pl' }).valid, false);
});

test('shortener and arrow-prefixed link spam is rejected', () => {
    const spam = '>> https://share.google/bI9WIDLW0Y7jP5ods < We are delighted to share that you have available a way to claim your access';
    assert.equal(validateContent({ message: spam }).valid, false);
    assert.equal(validateContent({ message: 'Claim here: https://bit.ly/abc' }).valid, false);
    assert.equal(validateContent({ message: '-> http://example.com claim' }).valid, false);
    assert.equal(validateContent({ message: 'https://mojsklep.pl - proszę o audyt' }).valid, true);
    assert.equal(validateContent({ message: 'Nasz sklep: https://habit.ly/oferta' }).valid, true);
    assert.equal(validateContent({ message: 'https://example.com/help/bit.ly/guide' }).valid, true);
    assert.equal(validateContent({ message: 'Temat: SEO\nWiadomość: -> https://example.com claim' }).valid, false);
    assert.equal(validateContent({ shopUrl: 'https://bit.ly/abc' }).valid, false);
    assert.equal(validateContent({ shopUrl: 'mojsklep.pl' }).valid, true);
});

test('confirmation e-mails are limited per address and skipped for links', () => {
    const addr = `x${Date.now()}@example.com`;
    assert.equal(checkEmailRateLimit(addr), true);
    assert.equal(checkEmailRateLimit(addr.toUpperCase()), true);
    assert.equal(checkEmailRateLimit(addr), false);
    assert.equal(containsLink('see www.spam.example'), true);
    assert.equal(containsLink('Dzień dobry, proszę o wycenę'), false);
});

test('client IP prefers the Cloudflare header over a spoofable x-forwarded-for', () => {
    const req = new Request('https://x.test', { headers: { 'x-forwarded-for': '6.6.6.6', 'cf-connecting-ip': '1.2.3.4' } });
    assert.equal(getClientIP(req), '1.2.3.4');
});
