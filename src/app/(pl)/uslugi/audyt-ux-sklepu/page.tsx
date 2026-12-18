import type { Metadata } from 'next';
import Link from 'next/link';
import CTASection from '@/components/CTASection';
import FAQAccordion from '@/components/FAQAccordion';
import RelatedLinks from '@/components/RelatedLinks';
import SchemaScript from '@/components/SchemaScript';
import PageHero from '@/components/ui/PageHero';
import UpdatedOn from '@/components/UpdatedOn';
import Section from '@/components/ui/Section';
import { BulletColumns, InlineCTA, NumberedGrid, SplitLayout } from '@/components/LandingBlocks';
import { AUDIT_HREF, MANAGEMENT_HREF } from '@/lib/experience';
import { SITE_URL, buildBreadcrumbSchema, buildFaqSchema, buildServiceSchema } from '@/lib/schema';

const PATH = '/uslugi/audyt-ux-sklepu';
/** Real date of the last content change: Service `dateModified` and the visible "Zaktualizowano" line. */
const UPDATED = '2026-12-12';

const canonicalUrl = `${SITE_URL}${PATH}`;

/**
 * SERP title, single source of truth for metadata/OpenGraph/Twitter: 55 chars.
 * The exact phrase "audyt UX sklepu internetowego" first, brand last. The brief's
 * "…: co blokuje zakup | CreativeTrust" was 63 chars, over the 60-char limit; the
 * "what blocks the purchase" hook moved to the H1 and the description.
 */
const PAGE_TITLE = 'Audyt UX sklepu internetowego i koszyka | CreativeTrust';
const PAGE_DESCRIPTION = 'Audyt UX sklepu internetowego: ścieżka zakupowa, koszyk, formularz zamówienia i mobile na danych z GA4. Raport z priorytetami w 5–7 dni roboczych.';

const SERVICE_NAME = 'Audyt UX sklepu internetowego';
/** Same fee and delivery time as the e-commerce audit the UX review is part of (see /uslugi/audyt-e-commerce). */
const AUDIT_PRICE = '3 000 zł netto';

export const metadata: Metadata = {
    title: { absolute: PAGE_TITLE },
    description: PAGE_DESCRIPTION,
    // Polish-only page (no English twin, so no hreflang pair): canonical only, like /uslugi/audyt-google-ads.
    alternates: { canonical: canonicalUrl },
    openGraph: {
        title: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        url: canonicalUrl,
        siteName: 'CreativeTrust',
        locale: 'pl_PL',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
    },
};

const proseStyle = { maxWidth: 860 };
const linkStyle = { color: 'var(--accent)', textDecoration: 'underline' };

const heroFacts = [
    { label: 'Zakres', value: 'ścieżka zakupowa, koszyk, formularz, mobile' },
    { label: 'Cena', value: AUDIT_PRICE },
    { label: 'Czas realizacji', value: '5-7 dni roboczych' },
    { label: 'Twój czas', value: '2 godziny wywiadu' },
];

const checks = [
    {
        title: 'Ścieżka zakupowa',
        text: 'Strona główna, kategoria, filtry, wyszukiwarka i karta produktu. Sprawdzamy, ile kroków dzieli klienta od dodania produktu do koszyka i gdzie odpada najwięcej sesji.',
    },
    {
        title: 'Koszyk',
        text: 'Koszt dostawy pokazany przed koszykiem albo dopiero w nim, kody rabatowe, edycja ilości, powrót do zakupów. Szukamy momentu, w którym klient dowiaduje się czegoś, czego się nie spodziewał.',
    },
    {
        title: 'Formularz zamówienia',
        text: 'Liczba pól, zakup bez rejestracji, walidacja błędów, kolejność kroków, metody płatności i dostawy. Każde zbędne pole to powód, żeby przerwać zamówienie.',
    },
    {
        title: 'Mobile',
        text: 'Ta sama ścieżka na telefonie: wielkość przycisków, klawiatura dopasowana do pola, przyklejony przycisk zakupu, czas ładowania karty produktu i koszyka.',
    },
];

/** Stages of the audit, with the only durations published on the site. */
const timeline = [
    { stage: 'Rozmowa wstępna', who: 'Ty i nasz główny architekt', time: '15 minut' },
    { stage: 'Dostępy read-only (GA4, Search Console, panel sklepu)', who: 'Twój zespół nadaje', time: '3 dni' },
    { stage: 'Wywiad o sprzedaży, zamówieniach i obsłudze klienta', who: 'Osoba znająca procesy', time: '2 godziny' },
    { stage: 'Analiza, raport i lista poprawek z priorytetem', who: 'CreativeTrust', time: '5-7 dni roboczych' },
];

const deliverables = [
    {
        title: 'Mapa ścieżki zakupowej',
        text: 'Kroki od wejścia do zamówienia z miejscami, w których klienci odpadają, na danych z GA4, a nie na wrażeniu z jednego przejścia po sklepie.',
    },
    {
        title: 'Lista poprawek P1-P3',
        text: 'Każda uwaga ma priorytet P1, P2 albo P3, szacowany wpływ na sprzedaż i szacunek pracochłonności. Najpierw to, co blokuje zakup, potem kosmetyka.',
    },
    {
        title: 'Omówienie z zespołem',
        text: 'Raport przechodzimy na spotkaniu z osobami, które będą wdrażać zmiany. Pytania po oddaniu raportu są częścią audytu.',
    },
];

const symptoms = [
    'ruch rośnie, a liczba zamówień stoi w miejscu',
    'klienci dodają produkty do koszyka i nie kończą zamówienia',
    'konwersja na telefonie jest wyraźnie niższa niż na komputerze',
    'obsługa klienta dostaje te same pytania o dostawę, zwroty i płatność',
    'po zmianie szablonu albo platformy spadła sprzedaż',
    'nikt w zespole nie wie, na którym kroku odpada najwięcej klientów',
];

const related = [
    {
        href: AUDIT_HREF,
        title: 'Audyt e-commerce',
        description: 'Pełny audyt sklepu: sprzedaż, marża, technologia i dane oraz czas zespołu. UX jest jednym z obszarów.',
    },
    {
        href: '/uslugi/audyt-seo-sklepu',
        title: 'Audyt SEO sklepu internetowego',
        description: 'Gdy problem zaczyna się wcześniej: indeksacja, duplikaty, struktura kategorii i dane strukturalne.',
    },
    {
        href: '/uslugi/audyt-google-merchant',
        title: 'Audyt Google Merchant Center',
        description: 'Odrzucone produkty, błędy feedu i uprawnienia w Merchant Center.',
    },
    {
        href: '/blog/audyt-ux-sklepu-internetowego-checklista',
        title: 'Audyt UX sklepu: checklista',
        description: '14 elementów ścieżki zakupowej, od kategorii po potwierdzenie zamówienia. Przejdź je sam.',
    },
];

const faqs = [
    {
        question: 'Czym jest audyt UX sklepu internetowego?',
        answer:
            'To przegląd ścieżki zakupowej sklepu: od kategorii i karty produktu, przez koszyk, po formularz zamówienia i wersję mobilną. Celem jest lista miejsc, w których klienci rezygnują z zakupu, ułożona według priorytetu naprawy.',
    },
    {
        question: 'Ile kosztuje audyt UX sklepu?',
        answer:
            'Audyt UX robimy w ramach audytu e-commerce, który kosztuje 3 000 zł netto. Cena jest stała i podana z góry, odliczana w pierwszym miesiącu stałej współpracy.',
    },
    {
        question: 'Ile trwa audyt UX?',
        answer:
            'Raport dostajesz w 5-7 dni roboczych od nadania dostępów. Po Twojej stronie to 2 godziny wywiadu i dostęp read-only do GA4, Search Console i panelu sklepu na 3 dni.',
    },
    {
        question: 'Czy audyt UX obejmuje wersję mobilną?',
        answer:
            'Tak. Ścieżkę zakupową sprawdzamy osobno na telefonie i na komputerze, bo przyczyny porzuceń na obu urządzeniach są zwykle inne.',
    },
    {
        question: 'Czy wdrażacie poprawki po audycie UX?',
        answer:
            'Audyt zostawia raport i listę poprawek, z którą Twój zespół może pracować bez nas. Jeśli chcesz, wdrożenia prowadzimy osobno, w ramach stałej współpracy.',
    },
    {
        question: 'Czy po audycie UX sprzedaż na pewno wzrośnie?',
        answer:
            'Nie obiecujemy konkretnego wyniku. Audyt pokazuje, co blokuje zakup i co naprawić najpierw. Efekt zależy od tego, które poprawki i jak szybko zostaną wdrożone.',
    },
];

export default function UxAuditPage() {
    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Strona główna', url: SITE_URL },
        { name: 'Usługi', url: `${SITE_URL}/uslugi` },
        { name: SERVICE_NAME, url: canonicalUrl },
    ]);
    const serviceSchema = buildServiceSchema({
        name: SERVICE_NAME,
        description:
            'Audyt UX sklepu internetowego: ścieżka zakupowa, koszyk, formularz zamówienia i wersja mobilna. Raport z listą poprawek P1-P3 w 5-7 dni roboczych, w ramach audytu e-commerce.',
        url: canonicalUrl,
        serviceType: 'Audyt UX',
        dateModified: UPDATED,
    });
    const faqSchema = buildFaqSchema(faqs);

    return (
        <main style={{ minHeight: '100vh' }}>
            <SchemaScript schema={breadcrumbSchema} />
            <SchemaScript schema={serviceSchema} />
            <SchemaScript schema={faqSchema} />

            <PageHero
                eyebrow="Audyt UX sklepu"
                title={<>Audyt UX sklepu internetowego — dlaczego klienci wchodzą <span style={{ color: 'var(--accent)' }}>i nie kupują</span></>}
                description="Audyt UX sklepu internetowego pokazuje, na którym kroku ścieżki zakupowej klienci rezygnują: w kategorii, na karcie produktu, w koszyku, w formularzu zamówienia czy na telefonie. Dostajesz raport z listą poprawek w kolejności wpływu na sprzedaż w 5-7 dni roboczych."
                cta={{ label: 'Pierwsza rozmowa 15 minut', href: '/kontakt' }}
                ctaSecondary={{ label: 'Co sprawdzamy', href: '#zakres' }}
                right={
                    <div className="ct-grid-lines grid-cols-2" style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                        {heroFacts.map(({ label, value }) => (
                            <div key={label} className="flex flex-col gap-2" style={{ padding: '20px 22px' }}>
                                <span className="ct-meta">{label}</span>
                                <span style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.5 }}>{value}</span>
                            </div>
                        ))}
                    </div>
                }
            />


            <UpdatedOn date={UPDATED} />
            <Section border={false}>
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Audyt UX robimy jako część{' '}
                        <Link href={AUDIT_HREF} style={linkStyle}>audytu e-commerce</Link>: {AUDIT_PRICE}, stała cena podana z góry. Gdy na rozmowie wstępnej okazuje się, że największy problem leży w ścieżce zakupowej, to UX dostaje najwięcej miejsca w raporcie, a sprzedaż, marża i technologia są tłem, które tłumaczy, skąd biorą się porzucenia.
                    </p>
                </div>
            </Section>

            <Section id="zakres" title="Co sprawdza audyt UX sklepu internetowego?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Cztery obszary, w których najczęściej gubi się zamówienie. Każdy oglądamy dwa razy: w danych z Google Analytics 4, żeby zobaczyć, gdzie odpadają sesje, i w samym sklepie, żeby zrozumieć dlaczego. Liczby bez przejścia ścieżki dają diagnozę bez przyczyny, a przejście bez liczb daje listę opinii.
                    </p>
                </div>
                <div className="mt-10">
                    <NumberedGrid cols={4} items={checks} />
                </div>
            </Section>

            <Section tint>
                <SplitLayout eyebrow="Kiedy warto" title="Kiedy zamówić audyt UX sklepu?">
                    <BulletColumns items={symptoms} />
                </SplitLayout>
            </Section>

            <Section id="etapy" title="Jak wygląda audyt UX sklepu krok po kroku?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Audyt ma cztery etapy. Termin liczymy od nadania dostępów, nie od podpisania umowy. Pracujemy wyłącznie na dostępach read-only, bez zmian w sklepie w trakcie audytu.
                    </p>
                </div>
                <div className="ct-table-wrap" role="region" tabIndex={0} aria-label="Etapy audytu UX sklepu">
                    <table className="ct-table">
                        <thead>
                            <tr>
                                <th scope="col">Etap</th>
                                <th scope="col">Kto</th>
                                <th scope="col">Ile trwa</th>
                            </tr>
                        </thead>
                        <tbody>
                            {timeline.map((row) => (
                                <tr key={row.stage}>
                                    <td>{row.stage}</td>
                                    <td>{row.who}</td>
                                    <td>{row.time}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Section>

            <Section id="wynik" tint eyebrow="Co dostajesz" title="Co dostajesz po audycie UX?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Raport, z którym zespół może pracować od następnego dnia. Nie sto zrzutów ekranu z uwagami, tylko lista poprawek w kolejności: najpierw to, co blokuje zamówienie, potem to, co je utrudnia, na końcu to, co tylko ładniej wygląda.
                    </p>
                </div>
                <div className="mt-10">
                    <NumberedGrid cols={3} items={deliverables} />
                </div>
            </Section>

            <Section title="Ile trwa audyt UX sklepu?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        5-7 dni roboczych od nadania dostępów. Po Twojej stronie zostają dwie godziny wywiadu z osobą, która zna sprzedaż, obsługę zamówień i najczęstsze pytania klientów, oraz dostęp read-only do GA4, Search Console i panelu sklepu na 3 dni.
                    </p>
                    <p className="ct-body">
                        Jeśli dostępy są gotowe w dniu startu, raport dostajesz w ciągu jednego tygodnia roboczego. Bez danych z analityki audyt byłby opinią o wyglądzie sklepu, a nie analizą ścieżki zakupowej, dlatego dostęp do GA4 jest warunkiem startu.
                    </p>
                </div>
            </Section>

            <Section tint title="UX czy SEO: od czego zacząć?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Audyt UX ma sens, gdy ruch już jest, a zamówień brakuje. Gdy brakuje samego ruchu z Google, problem zaczyna się wcześniej i właściwym krokiem jest{' '}
                        <Link href="/uslugi/audyt-seo-sklepu" style={linkStyle}>audyt SEO sklepu internetowego</Link>. Jeśli nie wiesz, który z tych problemów jest większy, zacznij od pełnego{' '}
                        <Link href={AUDIT_HREF} style={linkStyle}>audytu sklepu internetowego</Link> — on ustawia kolejność za Ciebie.
                    </p>
                    <p className="ct-body">
                        Sam audyt nie gwarantuje wzrostu sprzedaży o konkretny procent. Pokazuje, co blokuje zakup i co naprawić najpierw. Wynik zależy od tego, jak szybko poprawki trafią do sklepu.
                    </p>
                </div>
            </Section>

            <Section eyebrow="Po audycie" title="Kto wdroży poprawki z audytu UX?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Raport jest pisany tak, żeby Twój zespół albo agencja mogli wdrażać poprawki bez nas. Jeśli wolisz oddać to na zewnątrz, wdrożenia z raportu prowadzimy w stałej współpracy, a koszt audytu odliczamy w pierwszym miesiącu.
                    </p>
                </div>
                <div className="mt-10">
                    <InlineCTA
                        title="Poprawki UX to początek, nie koniec"
                        text="W stałej współpracy prowadzimy e-commerce z zewnątrz: wdrażamy poprawki z raportu, mierzymy ich efekt i układamy kolejne kroki."
                        cta={{ label: 'Zarządzanie e-commerce', href: MANAGEMENT_HREF }}
                    />
                </div>
                <RelatedLinks links={related} eyebrow="Powiązane" heading="Audyty sklepu i checklista UX" ariaLabel="Powiązane audyty" />
            </Section>

            <Section tint eyebrow="FAQ" title="Pytania o audyt UX sklepu" maxWidth={1100}>
                <FAQAccordion items={faqs} />
            </Section>

            <CTASection
                title="Sprawdź, dlaczego klienci nie kończą zamówienia"
                description="Na 15-minutowej rozmowie ustalamy, czy audyt e-commerce ze ścieżką zakupową w centrum ma w Twoim przypadku sens."
                cta={{ label: 'Zamów audyt e-commerce', href: AUDIT_HREF }}
            />
        </main>
    );
}
