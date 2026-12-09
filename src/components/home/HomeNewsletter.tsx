import type { Locale } from '@/lib/i18n';
import NewsletterForm from './NewsletterForm';
import { newsletterCopy } from './newsletter-copy';

/**
 * Newsletter signup with a free mini-audit as the welcome gift: an example 3-problem report
 * on the left shows what arrives, the signup form sits beside it, the newsletter topics below.
 */
export default function HomeNewsletter({ locale }: { locale: Locale }) {
    const t = newsletterCopy[locale];
    return (
        <section id="newsletter" className="ct-section" style={{ scrollMarginTop: 80 }} aria-labelledby="newsletter-title">
            <div className="mx-auto flex max-w-[1180px] flex-col items-center gap-12">
                <div className="flex flex-col items-center gap-3 text-center">
                    <span className="ct-eyebrow">{t.eyebrow}</span>
                    <h2 id="newsletter-title" className="ct-h2 ct-statement">{t.title[0]}<span className="ct-electric">{t.title[1]}</span>{t.title[2]}</h2>
                    <p className="ct-lead" style={{ maxWidth: '60ch', margin: '8px auto 0', color: 'var(--muted)' }}>{t.lead}</p>
                </div>

                <div className="grid w-full grid-cols-1 gap-1 lg:grid-cols-2">
                    <figure className="ct-frame flex flex-col" style={{ margin: 0 }} aria-label={t.report.label}>
                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1" style={{ padding: '14px 20px', borderBottom: '1px solid var(--line)', background: 'var(--bg)' }}>
                            <span className="ct-mono" style={{ fontSize: 13, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{t.report.title}</span>
                            <span className="ct-mono" style={{ fontSize: 12, color: 'var(--accent)', whiteSpace: 'nowrap' }}>● {t.report.badge}</span>
                        </div>
                        <ol className="flex flex-col" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                            {t.report.items.map((item) => (
                                <li key={item.num} className="grid gap-x-4 gap-y-1" style={{ gridTemplateColumns: 'auto 1fr', padding: '20px', borderBottom: '1px solid var(--line)' }}>
                                    <span className="ct-mono" style={{ fontSize: 13, color: 'var(--accent)', paddingTop: 2 }}>{item.num}</span>
                                    <div className="flex flex-col gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 500 }}>{item.area}</h3>
                                            <span className="ct-mono" style={{ fontSize: 11, color: 'var(--muted)', border: '1px solid var(--line-strong)', borderRadius: 999, padding: '2px 8px' }}>{item.tag}</span>
                                        </div>
                                        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--muted)' }}>{item.problem}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                        <figcaption style={{ marginTop: 'auto', padding: '16px 20px', fontSize: 13, lineHeight: 1.5, color: 'var(--muted-2)' }}>
                            {t.report.label} — {t.report.footer}
                        </figcaption>
                    </figure>

                    <NewsletterForm locale={locale} t={t.form} />
                </div>

                <div className="flex w-full flex-col gap-6">
                    <h3 className="text-center" style={{ margin: 0, fontSize: 17, fontWeight: 500, color: 'var(--muted)' }}>{t.topicsTitle}</h3>
                    <ul className="grid w-full grid-cols-1 gap-1 md:grid-cols-3" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                        {t.topics.map((topic, i) => (
                            <li key={topic.title} className="ct-tile flex flex-col gap-3" style={{ padding: 'clamp(20px, 2.4vw, 28px)' }}>
                                <span className="ct-mono" style={{ fontSize: 13, color: 'var(--muted-2)' }}>{String(i + 1).padStart(2, '0')}</span>
                                <h4 style={{ margin: 0, fontSize: 19, fontWeight: 500, letterSpacing: '-0.01em' }}>{topic.title}</h4>
                                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: 'var(--muted)' }}>{topic.text}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
