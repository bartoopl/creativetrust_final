import type { Locale } from '@/lib/i18n';

/** Copy of the homepage newsletter section: e-commerce newsletter with a free 3-problem mini-audit as the welcome gift. */
export const newsletterCopy = {
    pl: {
        eyebrow: 'Newsletter e-commerce',
        title: ['Zapisz się, a my znajdziemy ', '3 problemy', ' w Twoim sklepie.'],
        lead: 'Newsletter dla ludzi, którzy prowadzą sprzedaż online: nowości z e-commerce, gospodarka z perspektywy koszyka i marży oraz wnioski ze sklepów, które prowadzimy. Na powitanie — darmowy mini-audyt Twojego sklepu.',
        report: {
            label: 'Tak wygląda mini-audyt (przykład)',
            title: 'twojsklep.pl / mini-audyt',
            badge: '3 z 3 problemów',
            items: [
                { num: '01', area: 'Karta produktu', problem: 'Czas dostawy widać dopiero w koszyku — klient wychodzi, zanim go zobaczy.', tag: 'konwersja' },
                { num: '02', area: 'Checkout', problem: 'Zakładanie konta wymagane przed płatnością zamiast opcji „kup jako gość”.', tag: 'porzucone koszyki' },
                { num: '03', area: 'Mobile', problem: 'Filtry kategorii zasłaniają pół ekranu i chowają produkty na telefonie.', tag: 'UX' },
            ],
            footer: 'Do każdego problemu krótka rekomendacja, co poprawić. W skrzynce w ciągu 5 dni roboczych.',
        },
        topicsTitle: 'Co dostajesz w newsletterze',
        topics: [
            { title: 'Nowości z e-commerce', text: 'Platformy, płatności, logistyka, marketplace’y i AI w sprzedaży — co się zmienia i co to oznacza dla Twojego sklepu.' },
            { title: 'Gospodarka bez żargonu', text: 'Konsumpcja, inflacja, kursy walut i nowe przepisy przełożone na koszyk, marżę i budżet reklamowy.' },
            { title: 'Wnioski z praktyki', text: 'Co zadziałało, a co nie w sklepach, które prowadzimy. Konkrety zamiast lania wody.' },
        ],
        form: {
            title: 'Odbierz darmowy mini-audyt',
            subtitle: 'Podaj e-mail i adres sklepu. Przejrzymy go ręcznie — bez automatycznego raportu z generatora.',
            email: 'Twój e-mail',
            emailPlaceholder: 'jan@twojsklep.pl',
            shopUrl: 'Adres sklepu',
            shopUrlPlaceholder: 'twojsklep.pl',
            consent: 'Chcę otrzymywać newsletter e-commerce CreativeTrust i mini-audyt mojego sklepu. Wypiszę się w każdej chwili. Szczegóły w',
            policy: { href: '/polityka-prywatnosci', label: 'polityce prywatności' },
            submit: 'Zapisz się i odbierz audyt',
            sending: 'Wysyłanie…',
            note: 'Bez spamu. Jeden mini-audyt na sklep.',
            failed: 'Coś poszło nie tak. Spróbuj ponownie później.',
            sentEyebrow: 'Jesteś na liście',
            sentTitle: 'Mini-audyt już w kolejce',
            // `{shop}` is filled in by the client form (functions cannot cross the server/client boundary).
            sentBody: 'Przejrzymy {shop} i w ciągu 5 dni roboczych wyślemy Ci 3 widoczne problemy z rekomendacjami. Potwierdzenie zapisu czeka w skrzynce.',
            again: 'Zapisz inny sklep',
        },
    },
    en: {
        eyebrow: 'E-commerce newsletter',
        title: ['Subscribe and we’ll find ', '3 problems', ' in your store.'],
        lead: 'A newsletter for people who run online sales: e-commerce news, the economy seen through the basket and the margin, and lessons from the stores we run. As a welcome gift — a free mini-audit of your store.',
        report: {
            label: 'What a mini-audit looks like (example)',
            title: 'yourstore.com / mini-audit',
            badge: '3 of 3 problems',
            items: [
                { num: '01', area: 'Product page', problem: 'Delivery time only shows up in the basket — shoppers leave before they see it.', tag: 'conversion' },
                { num: '02', area: 'Checkout', problem: 'An account is required before payment instead of a guest checkout option.', tag: 'abandoned carts' },
                { num: '03', area: 'Mobile', problem: 'Category filters cover half the screen and hide the products on phones.', tag: 'UX' },
            ],
            footer: 'Each problem comes with a short recommendation. In your inbox within 5 business days.',
        },
        topicsTitle: 'What you get in the newsletter',
        topics: [
            { title: 'E-commerce news', text: 'Platforms, payments, logistics, marketplaces and AI in sales — what is changing and what it means for your store.' },
            { title: 'The economy, minus the jargon', text: 'Consumer spending, inflation, exchange rates and new regulations translated into baskets, margins and ad budgets.' },
            { title: 'Lessons from practice', text: 'What worked and what did not in the stores we run. Specifics, not filler.' },
        ],
        form: {
            title: 'Get your free mini-audit',
            subtitle: 'Enter your e-mail and store address. We review it by hand — no auto-generated report.',
            email: 'Your e-mail',
            emailPlaceholder: 'jane@yourstore.com',
            shopUrl: 'Store address',
            shopUrlPlaceholder: 'yourstore.com',
            consent: 'I want to receive the CreativeTrust e-commerce newsletter and a mini-audit of my store. I can unsubscribe at any time. Details in the',
            policy: { href: '/en/privacy-policy', label: 'privacy policy' },
            submit: 'Subscribe and get the audit',
            sending: 'Sending…',
            note: 'No spam. One mini-audit per store.',
            failed: 'Something went wrong. Please try again later.',
            sentEyebrow: 'You’re on the list',
            sentTitle: 'Your mini-audit is queued',
            sentBody: 'We’ll review {shop} and within 5 business days send you 3 visible problems with recommendations. A confirmation is waiting in your inbox.',
            again: 'Add another store',
        },
    },
} satisfies Record<Locale, unknown>;

export type NewsletterFormCopy = (typeof newsletterCopy)['pl']['form'];
