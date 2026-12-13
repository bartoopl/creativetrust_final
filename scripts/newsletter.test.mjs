import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeEmailError, smtpConfigProblem, normalizeShopUrl, subscriberConfirmation, teamNotification, validateNewsletterSignup, NEWSLETTER_REPLIES } from '../src/lib/newsletter.ts';

test('a store address is normalised to https without a trailing slash or hash', () => {
    assert.equal(normalizeShopUrl('sklep.pl'), 'https://sklep.pl');
    assert.equal(normalizeShopUrl('  WWW.Sklep.PL/ '), 'https://www.sklep.pl');
    assert.equal(normalizeShopUrl('http://sklep.pl/kategoria/'), 'http://sklep.pl/kategoria');
    assert.equal(normalizeShopUrl('https://sklep.com.pl/buty?kolor=czarny#top'), 'https://sklep.com.pl/buty?kolor=czarny');
});

test('anything that is not a public store address is rejected', () => {
    for (const raw of ['', '   ', 'sklep', 'localhost:3000', 'http://127.0.0.1', 'ftp://sklep.pl', 'javascript:alert(1)', 'https://user:pass@sklep.pl', 'sklep .pl', 'x'.repeat(301) + '.pl', 42, null, undefined]) {
        assert.equal(normalizeShopUrl(raw), null, String(raw));
    }
});

test('a valid signup is accepted with a lower-cased e-mail and the page locale', () => {
    const result = validateNewsletterSignup({ email: ' Jan@Sklep.PL ', shopUrl: 'sklep.pl', consent: true, locale: 'en' });
    assert.deepEqual(result, { ok: true, signup: { email: 'jan@sklep.pl', shopUrl: 'https://sklep.pl', locale: 'en' } });
    const pl = validateNewsletterSignup({ email: 'jan@sklep.pl', shopUrl: 'sklep.pl', consent: true, locale: 'de' });
    assert.equal(pl.ok && pl.signup.locale, 'pl');
});

test('the first failing field is reported', () => {
    assert.deepEqual(validateNewsletterSignup({ email: 'nie-email', shopUrl: 'sklep.pl', consent: true }), { ok: false, error: 'email' });
    assert.deepEqual(validateNewsletterSignup({ email: '<b>x</b>@sklep.pl', shopUrl: 'sklep.pl', consent: true }), { ok: false, error: 'email' });
    assert.deepEqual(validateNewsletterSignup({ email: 'jan@sklep.pl', shopUrl: 'localhost', consent: true }), { ok: false, error: 'shopUrl' });
    assert.deepEqual(validateNewsletterSignup({ email: 'jan@sklep.pl', shopUrl: 'sklep.pl', consent: 'true' }), { ok: false, error: 'consent' });
    assert.deepEqual(validateNewsletterSignup(null), { ok: false, error: 'email' });
});

test('every error has a reply in both languages', () => {
    for (const locale of ['pl', 'en']) {
        for (const key of ['spam', 'email', 'shopUrl', 'consent', 'failed', 'sent']) {
            assert.ok(NEWSLETTER_REPLIES[locale][key], `${locale}.${key}`);
        }
    }
});

test('the team e-mail names the store to audit and the three-problem scope', () => {
    const { subject, text } = teamNotification({ email: 'jan@sklep.pl', shopUrl: 'https://sklep.pl', locale: 'pl' }, '/');
    assert.match(subject, /^\[Newsletter\] .*https:\/\/sklep\.pl$/);
    assert.match(text, /jan@sklep\.pl/);
    assert.match(text, /3 widoczne problemy/);
    assert.match(teamNotification({ email: 'a@b.co', shopUrl: 'https://b.co', locale: 'en' }, '/en').subject, /^\[EN\] /);
});

test('the subscriber confirmation follows the locale and promises the mini-audit', () => {
    const pl = subscriberConfirmation({ email: 'jan@sklep.pl', shopUrl: 'https://sklep.pl', locale: 'pl' });
    assert.match(pl.text, /https:\/\/sklep\.pl/);
    assert.match(pl.text, /3 widoczne problemy/);
    assert.match(pl.text, /wypiszesz/);
    const en = subscriberConfirmation({ email: 'a@b.co', shopUrl: 'https://b.co', locale: 'en' });
    assert.match(en.text, /3 visible problems/);
    assert.match(en.text, /unsubscribe/);
});

test('subscribers live in an editors-only Payload collection with a migration', async () => {
    const { readFileSync } = await import('node:fs');
    const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    const collection = read('src/payload/collections/NewsletterSubscribers.ts');
    assert.match(collection, /slug: 'newsletter-subscribers'/);
    assert.match(collection, /access: \{ read: editorsOnly, create: editorsOnly, update: editorsOnly, delete: editorsOnly \}/);
    assert.match(read('src/payload.config.ts'), /NewsletterSubscribers, Users\]/);
    const index = read('src/migrations/index.ts');
    const name = index.match(/name: '(\d+_\d+_newsletter_subscribers)'/)?.[1];
    assert.ok(name, 'migration registered in src/migrations/index.ts');
    assert.match(read(`src/migrations/${name}.ts`), /CREATE UNIQUE INDEX "newsletter_subscribers_email_idx"/);
});

test('the API route validates, saves to the CMS and keeps a signup when the database fails', async () => {
    const { readFileSync } = await import('node:fs');
    const route = readFileSync(new URL('../src/app/api/newsletter/route.ts', import.meta.url), 'utf8');
    assert.match(route, /validateAntispam\(/);
    assert.match(route, /validateNewsletterSignup\(data\)/);
    assert.match(route, /collection: 'newsletter-subscribers'/);
    assert.match(route, /if \(subscriberId === null && teamError\)/);
    assert.match(route, /recordDelivery\(subscriberId/);
    assert.doesNotMatch(route, /console\.(log|error)\([^)]*signup\.email/);
});

test('the homepage shows the newsletter section before the closing call to action', async () => {
    const { readFileSync } = await import('node:fs');
    const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    const page = read('src/components/home/HomePage.tsx');
    assert.ok(page.indexOf('<HomeNewsletter') > page.indexOf('<HomeBlog'), 'after the blog');
    assert.ok(page.indexOf('<HomeNewsletter') < page.indexOf('<HomeClosing'), 'before the closing');
    assert.match(read('src/components/home/HomeNewsletter.tsx'), /id="newsletter"/);
});

test('the form needs consent and reports a lead only after the API confirms the signup', async () => {
    const { readFileSync } = await import('node:fs');
    const form = readFileSync(new URL('../src/components/home/NewsletterForm.tsx', import.meta.url), 'utf8');
    assert.match(form, /type="checkbox"[\s\S]*?required/);
    assert.match(form, /fetch\('\/api\/newsletter'/);
    const confirmed = form.indexOf('if (!response.ok || !data.success)');
    const tracked = form.indexOf("trackFormLead('newsletter', 'newsletter_mini_audit')");
    assert.ok(confirmed > -1 && tracked > confirmed);
});

test('the section copy promises the 3-problem mini-audit in both languages', async () => {
    const { newsletterCopy } = await import('../src/components/home/newsletter-copy.ts');
    for (const locale of ['pl', 'en']) {
        const t = newsletterCopy[locale];
        assert.equal(t.report.items.length, 3, locale);
        assert.equal(t.title[1], '3 problem' + (locale === 'pl' ? 'y' : 's'));
        assert.match(t.form.sentBody, /\{shop\}/, locale);
        // Copy crosses the server/client boundary: plain data only.
        assert.ok(Object.values(t.form).every((v) => typeof v !== 'function'), locale);
    }
    assert.equal(newsletterCopy.pl.form.policy.href, '/polityka-prywatnosci');
    assert.equal(newsletterCopy.en.form.policy.href, '/en/privacy-policy');
});

test('a failed send is described by its SMTP code, command and server reply', () => {
    const err = Object.assign(new Error('Invalid login: 535 Authentication failed'), { code: 'EAUTH', command: 'AUTH PLAIN', response: '535 5.7.8 Authentication failed' });
    assert.equal(describeEmailError(err), 'EAUTH · AUTH PLAIN · 535 5.7.8 Authentication failed');
    assert.equal(describeEmailError(Object.assign(new Error('connect ECONNREFUSED 1.2.3.4:587'), { code: 'ESOCKET' })), 'ESOCKET · connect ECONNREFUSED 1.2.3.4:587');
    assert.equal(describeEmailError(new Error('x'.repeat(900))).length, 500);
    assert.equal(describeEmailError(undefined), 'Nieznany błąd');
});

test('missing SMTP variables are named, set ones are not', () => {
    assert.equal(smtpConfigProblem({ EMAIL_SERVER: 'smtp.x.pl', EMAIL_USER: 'u', EMAIL_PASSWORD: 'p' }), null);
    assert.equal(smtpConfigProblem({ EMAIL_SERVER: '', EMAIL_USER: 'u' }), 'Brak konfiguracji SMTP na serwerze: EMAIL_SERVER, EMAIL_PASSWORD');
});

test('the CMS shows e-mail delivery fields with a migration', async () => {
    const { readFileSync } = await import('node:fs');
    const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    const collection = read('src/payload/collections/NewsletterSubscribers.ts');
    for (const field of ['teamEmailSentAt', 'confirmationSentAt', 'emailError']) assert.match(collection, new RegExp(`name: '${field}'`));
    const name = read('src/migrations/index.ts').match(/name: '(\d+_\d+_newsletter_email_status)'/)?.[1];
    assert.ok(name);
    assert.match(read(`src/migrations/${name}.ts`), /ADD COLUMN "email_error" varchar/);
});

test('an SMTP verify failure keeps the original error', async () => {
    const { readFileSync } = await import('node:fs');
    const email = readFileSync(new URL('../src/lib/email.ts', import.meta.url), 'utf8');
    assert.doesNotMatch(email, /Nie można nawiązać połączenia z serwerem SMTP/);
    assert.match(email, /throw error;/);
});
