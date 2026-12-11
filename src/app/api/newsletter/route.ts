import { NextResponse } from 'next/server';
import config from '@payload-config';
import { getPayload } from 'payload';
import { sendEmail } from '@/lib/email';
import { validateAntispam } from '@/lib/antispam';
import { NEWSLETTER_REPLIES, describeEmailError, smtpConfigProblem, subscriberConfirmation, teamNotification, validateNewsletterSignup, type NewsletterSignup } from '@/lib/newsletter';

/** Path of the page the form was sent from, never a full URL or query string. */
function sourcePath(value: unknown): string {
    if (typeof value !== 'string' || !value.startsWith('/')) return '';
    return value.split(/[?#]/)[0].slice(0, 200);
}

/**
 * Upserts the subscriber by e-mail. A new store address re-opens the mini-audit;
 * the same one keeps its status, so a double submit does not reset finished work.
 */
async function saveSubscriber(signup: NewsletterSignup, sourcePage: string): Promise<number> {
    const payload = await getPayload({ config });
    const consentAt = new Date().toISOString();
    const { docs } = await payload.find({
        collection: 'newsletter-subscribers',
        where: { email: { equals: signup.email } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
    });
    const existing = docs[0];
    if (existing) {
        await payload.update({
            collection: 'newsletter-subscribers',
            id: existing.id,
            data: {
                shopUrl: signup.shopUrl,
                locale: signup.locale,
                consentAt,
                sourcePage,
                ...(existing.shopUrl !== signup.shopUrl ? { auditStatus: 'new' as const } : {}),
            },
            overrideAccess: true,
        });
        return existing.id;
    }
    const created = await payload.create({
        collection: 'newsletter-subscribers',
        data: { email: signup.email, shopUrl: signup.shopUrl, locale: signup.locale, consentAt, sourcePage, auditStatus: 'new' },
        overrideAccess: true,
    });
    return created.id;
}

type Delivery = { teamEmailSentAt: string | null; confirmationSentAt: string | null; emailError: string | null };

/** Stores the outcome of this signup's e-mails next to the subscriber, so a broken SMTP setup shows up in the CMS. */
async function recordDelivery(id: number, delivery: Delivery): Promise<void> {
    const payload = await getPayload({ config });
    await payload.update({ collection: 'newsletter-subscribers', id, data: delivery, overrideAccess: true });
}

/** Sends one e-mail; on failure returns a short reason for the CMS instead of throwing. */
async function trySend(label: string, mail: Parameters<typeof sendEmail>[0]): Promise<string | null> {
    try {
        await sendEmail(mail);
        return null;
    } catch (error) {
        console.error(`Newsletter: nie udało się wysłać — ${label}`, error);
        return `${label}: ${describeEmailError(error)}`;
    }
}

export async function POST(request: Request) {
    let data: Record<string, unknown>;
    try {
        data = await request.json();
    } catch {
        return NextResponse.json({ success: false, message: NEWSLETTER_REPLIES.pl.failed }, { status: 400 });
    }
    const reply = NEWSLETTER_REPLIES[data?.locale === 'en' ? 'en' : 'pl'];

    const antispam = validateAntispam(request, data, typeof data.formTimestamp === 'number' ? data.formTimestamp : undefined);
    if (!antispam.valid) {
        return NextResponse.json({ success: false, message: reply.spam }, { status: 429 });
    }

    const result = validateNewsletterSignup(data);
    if (!result.ok) {
        return NextResponse.json({ success: false, field: result.error, message: reply[result.error] }, { status: 400 });
    }
    const { signup } = result;
    const sourcePage = sourcePath(data.sourcePage);

    // The list lives in the CMS; if the database is down the team e-mail still carries the signup.
    let subscriberId: number | null = null;
    try {
        subscriberId = await saveSubscriber(signup, sourcePage);
    } catch (error) {
        console.error('Newsletter: nie udało się zapisać subskrybenta w CMS', error);
    }

    const recipient = process.env.EMAIL_CONTACT || 'office@creativetrust.pl';
    const team = teamNotification(signup, sourcePage);
    const teamError = await trySend('powiadomienie do zespołu', {
        to: recipient,
        subject: team.subject,
        text: subscriberId !== null ? team.text : `${team.text}\n\nUWAGA: zapis NIE trafił do CMS (błąd bazy) — dodaj go ręcznie.`,
    });
    const teamEmailSentAt = teamError ? null : new Date().toISOString();

    // Neither the CMS nor the team inbox has the signup: tell the visitor instead of losing it.
    if (subscriberId === null && teamError) {
        return NextResponse.json({ success: false, message: reply.failed }, { status: 500 });
    }

    const confirmation = subscriberConfirmation(signup);
    const confirmationError = await trySend('potwierdzenie do subskrybenta', { to: signup.email, subject: confirmation.subject, text: confirmation.text });
    const confirmationSentAt = confirmationError ? null : new Date().toISOString();

    if (subscriberId !== null) {
        const errors = [teamError, confirmationError].filter(Boolean);
        const configProblem = errors.length ? smtpConfigProblem(process.env) : null;
        try {
            await recordDelivery(subscriberId, {
                teamEmailSentAt,
                confirmationSentAt,
                emailError: errors.length ? [configProblem, ...errors].filter(Boolean).join('\n') : null,
            });
        } catch (error) {
            console.error('Newsletter: nie udało się zapisać statusu wysyłki w CMS', error);
        }
    }

    // The signup is kept (CMS or team inbox), so the visitor sees success; delivery problems live in the CMS.
    return NextResponse.json({ success: true, message: reply.sent });
}
