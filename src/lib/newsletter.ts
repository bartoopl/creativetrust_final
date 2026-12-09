/**
 * Newsletter signup with a free mini-audit of the subscriber's store.
 * Pure functions only (no Next/Payload imports) so `node --test` can load them.
 */

export type NewsletterLocale = 'pl' | 'en';

export type NewsletterSignup = {
    email: string;
    /** Normalised store address (https://…), the target of the mini-audit. */
    shopUrl: string;
    locale: NewsletterLocale;
};

export type NewsletterValidation =
    | { ok: true; signup: NewsletterSignup }
    | { ok: false; error: 'email' | 'shopUrl' | 'consent' };

// No markup characters: the address is echoed into the team e-mail, whose HTML part is built from plain text.
const EMAIL_RE = /^[^\s@<>"'`&]+@[^\s@<>"'`&]+\.[^\s@<>"'`&]+$/;
const MAX_EMAIL = 254;
const MAX_URL = 300;

/** `sklep.pl`, `www.sklep.pl/kategoria`, `https://sklep.pl` → `https://…`; anything that is not a public web host → null. */
export function normalizeShopUrl(raw: unknown): string | null {
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > MAX_URL || /\s/.test(trimmed)) return null;
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    let url: URL;
    try {
        url = new URL(withScheme);
    } catch {
        return null;
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (url.username || url.password) return null;
    const host = url.hostname.toLowerCase();
    // A real store has a dotted public hostname with a letter TLD: no localhost, no bare IPs.
    if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(host) && !/^([a-z0-9-]+\.)+xn--[a-z0-9-]+$/.test(host)) return null;
    url.hash = '';
    const path = url.pathname === '/' ? '' : url.pathname.replace(/\/$/, '');
    return `${url.protocol}//${host}${url.port ? `:${url.port}` : ''}${path}${url.search}`;
}

/** Validates the raw JSON body of POST /api/newsletter. */
export function validateNewsletterSignup(data: unknown): NewsletterValidation {
    const body = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
    const locale: NewsletterLocale = body.locale === 'en' ? 'en' : 'pl';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email || email.length > MAX_EMAIL || !EMAIL_RE.test(email)) return { ok: false, error: 'email' };
    const shopUrl = normalizeShopUrl(body.shopUrl);
    if (!shopUrl) return { ok: false, error: 'shopUrl' };
    if (body.consent !== true) return { ok: false, error: 'consent' };
    return { ok: true, signup: { email, shopUrl, locale } };
}

export const NEWSLETTER_REPLIES = {
    pl: {
        spam: 'Nie udało się przetworzyć formularza. Spróbuj ponownie za chwilę.',
        email: 'Podaj poprawny adres e-mail.',
        shopUrl: 'Podaj adres sklepu, np. twojsklep.pl.',
        consent: 'Zaznacz zgodę na otrzymywanie newslettera.',
        failed: 'Coś poszło nie tak. Spróbuj ponownie później albo napisz na office@creativetrust.pl.',
        sent: 'Gotowe! Sprawdź skrzynkę — mini-audyt wyślemy w ciągu 5 dni roboczych.',
    },
    en: {
        spam: 'We could not process the form. Please try again in a moment.',
        email: 'Enter a valid e-mail address.',
        shopUrl: 'Enter your store address, e.g. yourstore.com.',
        consent: 'Tick the box to agree to receive the newsletter.',
        failed: 'Something went wrong. Please try again later or write to office@creativetrust.pl.',
        sent: "Done! Check your inbox — we'll send your mini-audit within 5 business days.",
    },
} as const;

/** E-mail to the team: who signed up and which store to audit. Always Polish. */
export function teamNotification(signup: NewsletterSignup, sourcePage: string): { subject: string; text: string } {
    return {
        subject: `${signup.locale === 'en' ? '[EN] ' : ''}[Newsletter] Nowy zapis + mini-audyt: ${signup.shopUrl}`,
        text: `Nowy zapis do newslettera e-commerce.

E-mail: ${signup.email}
Sklep do mini-audytu: ${signup.shopUrl}
Język: ${signup.locale.toUpperCase()}
Strona zapisu: ${sourcePage || '—'}

Do zrobienia: mini-audyt — 3 widoczne problemy sklepu z krótką rekomendacją, wysyłka w ciągu 5 dni roboczych.
Status audytu ustawisz w CMS: Newsletter → Subskrybenci.`,
    };
}

/** Confirmation to the subscriber: what they get and when. */
export function subscriberConfirmation(signup: NewsletterSignup): { subject: string; text: string } {
    if (signup.locale === 'en') {
        return {
            subject: 'Welcome to the CreativeTrust e-commerce newsletter — your mini-audit is on its way',
            text: `Hi,

Thank you for subscribing to the CreativeTrust e-commerce newsletter.

What happens next:
1. Within 5 business days we'll look at ${signup.shopUrl} and send you a mini-audit: 3 visible problems that cost your store sales, each with a short recommendation.
2. Then you'll regularly get the newsletter: e-commerce news, the economy as it affects online sales, and practical tips from the stores we run.

You can unsubscribe at any time by replying to this e-mail.

Best regards,
The CreativeTrust team
`,
        };
    }
    return {
        subject: 'Witaj w newsletterze e-commerce CreativeTrust — mini-audyt już w drodze',
        text: `Cześć,

dziękujemy za zapis do newslettera e-commerce CreativeTrust.

Co dalej:
1. W ciągu 5 dni roboczych przejrzymy ${signup.shopUrl} i wyślemy Ci mini-audyt: 3 widoczne problemy, które kosztują Twój sklep sprzedaż, każdy z krótką rekomendacją, co poprawić.
2. Potem regularnie będziesz dostawać newsletter: nowości z e-commerce, gospodarkę z perspektywy sprzedaży online i praktyczne wnioski ze sklepów, które prowadzimy.

Z newslettera wypiszesz się w każdej chwili — wystarczy odpowiedzieć na tę wiadomość.

Pozdrawiamy,
Zespół CreativeTrust
`,
    };
}

const MAX_ERROR = 500;

/**
 * Short, CMS-safe description of a failed send: nodemailer's code, the SMTP command and the
 * server's reply (e.g. `EAUTH · AUTH PLAIN · 535 5.7.8 Authentication failed`). Never includes credentials.
 */
export function describeEmailError(error: unknown): string {
    if (!error || typeof error !== 'object') return String(error ?? 'Nieznany błąd').slice(0, MAX_ERROR);
    const e = error as { code?: unknown; command?: unknown; response?: unknown; message?: unknown };
    const parts = [e.code, e.command, e.response ?? e.message]
        .filter((part): part is string | number => (typeof part === 'string' && part.trim() !== '') || typeof part === 'number')
        .map((part) => String(part).trim());
    return (parts.length ? parts.join(' · ') : 'Nieznany błąd').slice(0, MAX_ERROR);
}

/** Names the missing SMTP variables, or null when the minimum (server, user, password) is set. */
export function smtpConfigProblem(env: Record<string, string | undefined>): string | null {
    const missing = ['EMAIL_SERVER', 'EMAIL_USER', 'EMAIL_PASSWORD'].filter((key) => !env[key]?.trim());
    return missing.length ? `Brak konfiguracji SMTP na serwerze: ${missing.join(', ')}` : null;
}
