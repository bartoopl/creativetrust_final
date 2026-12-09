import { NextResponse } from 'next/server';
import config from '@payload-config';
import { getPayload } from 'payload';
import { sendEmail } from '@/lib/email';
import { validateAntispam } from '@/lib/antispam';
import { NEWSLETTER_REPLIES, subscriberConfirmation, teamNotification, validateNewsletterSignup, type NewsletterSignup } from '@/lib/newsletter';

/** Path of the page the form was sent from, never a full URL or query string. */
function sourcePath(value: unknown): string {
    if (typeof value !== 'string' || !value.startsWith('/')) return '';
    return value.split(/[?#]/)[0].slice(0, 200);
}

/**
 * Upserts the subscriber by e-mail. A new store address re-opens the mini-audit;
 * the same one keeps its status, so a double submit does not reset finished work.
 */
async function saveSubscriber(signup: NewsletterSignup, sourcePage: string): Promise<void> {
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
        return;
    }
    await payload.create({
        collection: 'newsletter-subscribers',
        data: { email: signup.email, shopUrl: signup.shopUrl, locale: signup.locale, consentAt, sourcePage, auditStatus: 'new' },
        overrideAccess: true,
    });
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
    let saved = true;
    try {
        await saveSubscriber(signup, sourcePage);
    } catch (error) {
        saved = false;
        console.error('Newsletter: nie udało się zapisać subskrybenta w CMS', error);
    }

    const recipient = process.env.EMAIL_CONTACT || 'office@creativetrust.pl';
    const team = teamNotification(signup, sourcePage);
    let notified = true;
    try {
        await sendEmail({
            to: recipient,
            subject: team.subject,
            text: saved ? team.text : `${team.text}\n\nUWAGA: zapis NIE trafił do CMS (błąd bazy) — dodaj go ręcznie.`,
        });
    } catch (error) {
        notified = false;
        console.error('Newsletter: nie udało się wysłać powiadomienia do zespołu', error);
    }

    // Neither the CMS nor the team inbox has the signup: tell the visitor instead of losing it.
    if (!saved && !notified) {
        return NextResponse.json({ success: false, message: reply.failed }, { status: 500 });
    }

    try {
        const confirmation = subscriberConfirmation(signup);
        await sendEmail({ to: signup.email, subject: confirmation.subject, text: confirmation.text });
    } catch (error) {
        console.error('Newsletter: nie udało się wysłać potwierdzenia do subskrybenta', error);
    }

    return NextResponse.json({ success: true, message: reply.sent });
}
