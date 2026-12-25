import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/email';
import { validateAntispam, verifyTurnstile, getClientIP, checkEmailRateLimit, containsLink } from '@/lib/antispam';

// Replies follow the page the form was sent from; e-mails to the team stay Polish.
const REPLIES = {
    pl: {
        spam: null,
        required: 'Wymagane pola są puste',
        email: 'Niepoprawny format adresu e-mail',
        failed: 'Wystąpił błąd podczas wysyłania wiadomości. Spróbuj ponownie później.',
        sent: 'Wiadomość została wysłana. Dziękujemy za kontakt!',
        confirmationSubject: 'Potwierdzenie otrzymania wiadomości - CreativeTrust',
        confirmation: (name: string, message: string) => `Witaj ${name},

Dziękujemy za kontakt z CreativeTrust. Otrzymaliśmy Twoją wiadomość i odpowiemy na nią najszybciej jak to możliwe.

Twoja wiadomość:
${message}

Pozdrawiamy,
Zespół CreativeTrust
`,
    },
    en: {
        spam: 'We could not process the form. Please try again later.',
        required: 'Required fields are empty',
        email: 'Invalid e-mail address',
        failed: 'Something went wrong while sending your message. Please try again later.',
        sent: 'Your message has been sent. Thank you for getting in touch!',
        confirmationSubject: 'We have received your message - CreativeTrust',
        confirmation: (name: string, message: string) => `Hi ${name},

Thank you for contacting CreativeTrust. We have received your message and will reply as soon as possible.

Your message:
${message}

Best regards,
The CreativeTrust team
`,
    },
};

export async function POST(request: Request) {
    try {
        // Logowanie informacji o żądaniu dla debugowania
        console.log('Otrzymano żądanie do API kontaktowego');

        // Pobieranie danych z żądania
        const data = await request.json();
        const { formTimestamp } = data ?? {};
        const asText = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
        // Single-line fields lose CR/LF so they cannot inject mail headers or fake lines.
        const name = asText(data?.name, 100).replace(/[\r\n]+/g, ' ');
        const email = asText(data?.email, 254);
        const subject = asText(data?.subject, 200).replace(/[\r\n]+/g, ' ');
        const message = asText(data?.message, 5000);
        const locale = data?.locale === 'en' ? 'en' : 'pl';
        const reply = REPLIES[locale];
        
        // Antyspam validation
        const antispamResult = validateAntispam(request, { ...data, name, email, message }, formTimestamp);
        if (!antispamResult.valid) {
            console.log('Antyspam validation failed:', antispamResult.error);
            return NextResponse.json(
                { success: false, message: reply.spam ?? antispamResult.error ?? 'Wystąpił błąd podczas przetwarzania formularza.' },
                { status: 429 }
            );
        }

        // Captcha (enforced once TURNSTILE_SECRET_KEY is configured)
        if (!(await verifyTurnstile(data?.turnstileToken, getClientIP(request)))) {
            console.log('Turnstile verification failed');
            return NextResponse.json(
                { success: false, message: reply.spam ?? 'Nie udało się zweryfikować formularza. Odśwież stronę i spróbuj ponownie.' },
                { status: 400 }
            );
        }

        // Walidacja danych
        if (!name || !email || !message) {
            console.log('Brak wymaganych pól w formularzu');
            return NextResponse.json(
                { success: false, message: reply.required },
                { status: 400 }
            );
        }

        // Bardzo podstawowa walidacja e-mail
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            console.log('Nieprawidłowy format email:', email);
            return NextResponse.json(
                { success: false, message: reply.email },
                { status: 400 }
            );
        }

        console.log('Formularz przeszedł walidację');

        const recipient = process.env.EMAIL_CONTACT || 'office@creativetrust.pl';

        // Czytelne etykiety tematów z formularza kontaktowego
        const subjectLabels: Record<string, string> = {
            general: 'Zapytanie ogólne',
            cooperation: 'Współpraca',
            project: 'Wycena projektu',
            support: 'Wsparcie techniczne',
            other: 'Inny',
        };

        // Przygotuj temat e-maila
        const emailSubject = (locale === 'en' ? '[EN] ' : '') + `[Formularz kontaktowy] ${subjectLabels[subject] || subject || 'Nowa wiadomość'}`;

        console.log('Przygotowanie do wysłania email do:', recipient);
        console.log('Temat:', emailSubject);

        // Wysyłamy e-mail za pomocą modułu e-mail
        try {
            // Logowanie konfiguracji email
            console.log('Konfiguracja email:', {
                server: process.env.EMAIL_SERVER,
                port: process.env.EMAIL_PORT,
                secure: process.env.EMAIL_SECURE,
                user: process.env.EMAIL_USER ? '(skonfigurowany)' : '(brak)',
                from: process.env.EMAIL_FROM
            });

            await sendEmail({
                to: recipient,
                subject: emailSubject,
                text: `Od: ${name} (${email})
        
${message}

---
Ta wiadomość została wysłana za pomocą formularza kontaktowego na stronie creativetrust.pl.`,
            });

            console.log('Email główny wysłany pomyślnie');
        } catch (emailError) {
            console.error('Błąd podczas wysyłania e-maila:', emailError);
            // Nawet jeśli wysyłanie e-maila nie powiedzie się, zapisujemy dane formularza w logach
            console.log('Dane formularza (nie wysłane):', data);

            // Zwracamy błąd tylko w środowisku deweloperskim, na produkcji udajemy sukces
            if (process.env.NODE_ENV === 'development') {
                return NextResponse.json(
                    { success: false, message: reply.failed },
                    { status: 500 }
                );
            }
        }

        // Potwierdzenie idzie na adres wpisany przez nadawcę - bez linków w treści i max 2 na adres/dobę,
        // żeby formularz nie służył do wysyłki cudzego spamu z naszej domeny.
        if (containsLink(message) || !checkEmailRateLimit(email)) {
            console.log('Pominięto potwierdzenie dla nadawcy (linki lub limit adresu)');
            return NextResponse.json({ success: true, message: reply.sent });
        }
        try {
            await sendEmail({
                to: email,
                subject: reply.confirmationSubject,
                text: reply.confirmation(name, message),
            });
            console.log('Email z potwierdzeniem wysłany pomyślnie');
        } catch (confirmationError) {
            console.error('Błąd podczas wysyłania potwierdzenia:', confirmationError);
            // Nie musimy informować użytkownika o błędzie wysyłki potwierdzenia
        }

        // Zwracamy sukces
        console.log('Pomyślnie zakończono obsługę formularza');
        return NextResponse.json({
            success: true,
            message: reply.sent
        });

    } catch (error) {
        console.error('Nieoczekiwany błąd podczas przetwarzania formularza kontaktowego:', error);

        return NextResponse.json(
            { success: false, message: 'Wystąpił błąd podczas wysyłania wiadomości. Spróbuj ponownie później.' },
            { status: 500 }
        );
    }
}