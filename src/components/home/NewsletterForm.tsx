"use client";

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { HONEYPOT_FIELD_NAME } from '@/lib/antispam';
import { trackFormLead } from '@/lib/analytics';
import type { Locale } from '@/lib/i18n';
import type { NewsletterFormCopy } from './newsletter-copy';

type Field = 'email' | 'shopUrl' | 'consent';

/** Newsletter signup with the mini-audit request; posts to /api/newsletter. */
export default function NewsletterForm({ locale, t }: { locale: Locale; t: NewsletterFormCopy }) {
    const formStartTime = useRef<number>(0);
    const [email, setEmail] = useState('');
    const [shopUrl, setShopUrl] = useState('');
    const [consent, setConsent] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [sentShop, setSentShop] = useState<string | null>(null);
    const [error, setError] = useState<{ field?: Field; message: string } | null>(null);

    useEffect(() => {
        formStartTime.current = Date.now();
    }, []);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            const honeypot = (event.currentTarget.elements.namedItem(HONEYPOT_FIELD_NAME) as HTMLInputElement | null)?.value ?? '';
            const response = await fetch('/api/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    shopUrl,
                    consent,
                    locale,
                    sourcePage: window.location.pathname,
                    [HONEYPOT_FIELD_NAME]: honeypot,
                    formTimestamp: formStartTime.current,
                }),
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok || !data.success) {
                setError({ field: data.field, message: data.message || t.failed });
                return;
            }
            trackFormLead('newsletter', 'newsletter_mini_audit');
            setSentShop(shopUrl.trim());
            setEmail('');
            setShopUrl('');
            setConsent(false);
        } catch {
            setError({ message: t.failed });
        } finally {
            setSubmitting(false);
        }
    };

    if (sentShop) {
        return (
            <div className="ct-panel flex h-full flex-col justify-center gap-3 p-6 md:p-10" role="status">
                <span className="ct-eyebrow">{t.sentEyebrow}</span>
                <h3 style={{ margin: 0, fontSize: 'clamp(22px, 2.2vw, 26px)', fontWeight: 500, letterSpacing: '-0.02em' }}>{t.sentTitle}</h3>
                <p className="ct-body" style={{ margin: 0, fontSize: 15, maxWidth: '46ch' }}>{t.sentBody.replace('{shop}', sentShop)}</p>
                <div className="pt-2">
                    <button type="button" className="ct-ghost" onClick={() => { formStartTime.current = Date.now(); setSentShop(null); }}>
                        {t.again}
                    </button>
                </div>
            </div>
        );
    }

    const invalid = (field: Field) => error?.field === field || undefined;

    return (
        <div className="ct-panel flex h-full flex-col p-6 md:p-10">
            <h3 style={{ margin: 0, fontSize: 'clamp(22px, 2.2vw, 26px)', fontWeight: 500, letterSpacing: '-0.02em' }}>{t.title}</h3>
            <p className="ct-body" style={{ fontSize: 15, margin: '10px 0 24px', maxWidth: '46ch' }}>{t.subtitle}</p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                    <label htmlFor="newsletter-email" className="ct-label">{t.email}</label>
                    <input
                        id="newsletter-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={254}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="ct-input"
                        placeholder={t.emailPlaceholder}
                        aria-invalid={invalid('email')}
                        aria-describedby={invalid('email') ? 'newsletter-error' : undefined}
                    />
                </div>
                <div>
                    <label htmlFor="newsletter-shop" className="ct-label">{t.shopUrl}</label>
                    <input
                        id="newsletter-shop"
                        name="shopUrl"
                        type="text"
                        inputMode="url"
                        autoComplete="url"
                        autoCapitalize="none"
                        spellCheck={false}
                        required
                        maxLength={300}
                        value={shopUrl}
                        onChange={(e) => setShopUrl(e.target.value)}
                        className="ct-input"
                        placeholder={t.shopUrlPlaceholder}
                        aria-invalid={invalid('shopUrl')}
                        aria-describedby={invalid('shopUrl') ? 'newsletter-error' : undefined}
                    />
                </div>

                <label className="flex items-start gap-3" style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--muted)', cursor: 'pointer' }}>
                    <input
                        type="checkbox"
                        name="consent"
                        required
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        style={{ marginTop: 3, width: 16, height: 16, flex: 'none', accentColor: 'var(--text)' }}
                        aria-invalid={invalid('consent')}
                    />
                    <span>
                        {t.consent}{' '}
                        <Link href={t.policy.href} className="underline">{t.policy.label}</Link>.
                    </span>
                </label>

                <input
                    type="text"
                    name={HONEYPOT_FIELD_NAME}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden', opacity: 0, pointerEvents: 'none' }}
                />

                {error && (
                    <p id="newsletter-error" role="alert" style={{ margin: 0, fontSize: 14, color: '#b91c1c' }}>{error.message}</p>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                    <button type="submit" disabled={submitting} className="ct-cta">
                        {submitting ? t.sending : t.submit}
                        <span className="ct-badge" aria-hidden="true">
                            <span className="ct-arrows"><span>→</span><span>→</span></span>
                        </span>
                    </button>
                    <span style={{ fontSize: 13, color: 'var(--muted-2)' }}>{t.note}</span>
                </div>
            </form>
        </div>
    );
}
