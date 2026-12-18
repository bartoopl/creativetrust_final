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

const PATH = '/uslugi/audyt-google-merchant';
/** Real date of the last content change: Service `dateModified` and the visible "Zaktualizowano" line. */
const UPDATED = '2026-12-12';

const canonicalUrl = `${SITE_URL}${PATH}`;

/**
 * SERP title, single source of truth for metadata/OpenGraph/Twitter: 57 chars.
 * "Audyt Google Merchant Center" first, then the error phrase people search for.
 * The brief's "…: odrzucone produkty | CreativeTrust" was 64 chars, over the
 * 60-char limit; rejected products stay in the H1 and the description.
 */
const PAGE_TITLE = 'Audyt Google Merchant Center: błędy feedu | CreativeTrust';
const PAGE_DESCRIPTION = 'Audyt Google Merchant Center: dlaczego produkty są odrzucane, błędy feedu, uprawnienia i weryfikacja witryny. Lista poprawek w 5–7 dni roboczych.';

const SERVICE_NAME = 'Audyt Google Merchant Center';
/** Same fee and delivery time as the e-commerce audit the Merchant Center review is part of (see /uslugi/audyt-e-commerce). */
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
    { label: 'Zakres', value: 'feed, odrzucenia, uprawnienia, witryna' },
    { label: 'Cena', value: AUDIT_PRICE },
    { label: 'Czas realizacji', value: '5-7 dni roboczych' },
    { label: 'Dostęp', value: 'read-only, bez zmian w koncie' },
];

const reasons = [
    'cena albo dostępność w feedzie nie zgadza się z tym, co widać na stronie produktu',
    'strona produktu nie działa dla Google: błąd, przekierowanie, wymóg logowania albo blokada w robots.txt',
    'brakuje identyfikatorów produktu (GTIN, marka, MPN) albo są niepoprawne',
    'zdjęcie ma nakładki, znak wodny, ramkę albo jest zastępczą grafiką',
    'brakuje informacji o kosztach wysyłki lub zasadach zwrotów',
    'witryna nie jest zweryfikowana albo przypisana do konta, które wysyła produkty',
];

/** The errors we see most often, what each means and where we look for the cause. */
const errors = [
    { error: 'Niezgodna cena', meaning: 'cena w feedzie różni się od ceny na stronie, np. po promocji', where: 'feed, kod strony produktu, harmonogram aktualizacji' },
    { error: 'Niezgodna dostępność', meaning: 'produkt jest w feedzie dostępny, a na stronie wyprzedany albo odwrotnie', where: 'integracja ze stanami magazynowymi' },
    { error: 'Brak identyfikatorów', meaning: 'brak GTIN, marki albo MPN tam, gdzie produkt je ma', where: 'dane produktu w panelu sklepu, ERP' },
    { error: 'Strona docelowa niedostępna', meaning: 'Google nie może otworzyć strony produktu', where: 'serwer, przekierowania, robots.txt' },
    { error: 'Zdjęcie odrzucone', meaning: 'nakładki promocyjne, znak wodny, grafika zastępcza', where: 'biblioteka zdjęć, szablon feedu' },
    { error: 'Naruszenie zasad', meaning: 'konto albo produkty zawieszone za brak informacji, której oczekuje Google', where: 'strony zasad sklepu, dane firmy, wysyłka i zwroty' },
];

const fixes = [
    {
        title: 'Źródło feedu',
        text: 'Sprawdzamy, skąd biorą się dane: wtyczka platformy, plik generowany przez sklep czy zewnętrzne narzędzie. Wiele błędów to nie problem produktu, tylko mapowania pól.',
    },
    {
        title: 'Zgodność strony i feedu',
        text: 'Porównujemy cenę, dostępność i dane strukturalne na stronach produktów z tym, co trafia do Merchant Center, i sprawdzamy, jak często feed się odświeża.',
    },
    {
        title: 'Konto i uprawnienia',
        text: 'Kto jest administratorem, czy witryna jest zweryfikowana i przypisana, czy konto jest połączone z Google Ads i czy firma ma komplet danych wymaganych przez Google.',
    },
    {
        title: 'Lista poprawek P1-P3',
        text: 'Każdy błąd dostaje priorytet, przyczynę i proponowane rozwiązanie. P1 to rzeczy, które zatrzymują produkty albo całe konto.',
    },
];

const related = [
    {
        href: AUDIT_HREF,
        title: 'Audyt e-commerce',
        description: 'Pełny audyt sklepu: sprzedaż, marża, technologia i dane oraz czas zespołu. Feed produktowy to część danych sklepu.',
    },
    {
        href: '/uslugi/audyt-seo-sklepu',
        title: 'Audyt SEO sklepu internetowego',
        description: 'Indeksacja, duplikaty, kategorie i dane strukturalne, które Merchant Center porównuje z feedem.',
    },
    {
        href: '/uslugi/audyt-ux-sklepu',
        title: 'Audyt UX sklepu internetowego',
        description: 'Gdy produkty się wyświetlają, a klienci z reklam nie kończą zamówienia.',
    },
    {
        href: '/uslugi/audyt-google-ads',
        title: 'Audyt kampanii Google Ads',
        description: 'Gdy produkty są zatwierdzone, ale kampania produktowa nie zarabia: pomiar, struktura i budżet.',
    },
];

const faqs = [
    {
        question: 'Dlaczego Google Merchant Center odrzuca produkty?',
        answer:
            'Najczęściej przez rozbieżność między feedem a stroną produktu (cena, dostępność), brakujące identyfikatory, niedostępną stronę docelową, zdjęcia niezgodne z zasadami albo brak informacji o wysyłce i zwrotach. Audyt wskazuje przyczynę dla każdej grupy odrzuconych produktów.',
    },
    {
        question: 'Ile kosztuje audyt Google Merchant Center?',
        answer:
            'Audyt Merchant Center robimy w ramach audytu e-commerce, który kosztuje 3 000 zł netto. Cena jest stała i podana z góry, odliczana w pierwszym miesiącu stałej współpracy.',
    },
    {
        question: 'Ile trwa audyt Merchant Center?',
        answer:
            'Raport dostajesz w 5-7 dni roboczych od nadania dostępów. Potrzebujemy dostępu do Merchant Center bez uprawnień administratora, dostępu read-only do panelu sklepu na 3 dni i 2 godzin wywiadu.',
    },
    {
        question: 'Czy zmieniacie coś w koncie Merchant Center w trakcie audytu?',
        answer:
            'Nie. W trakcie audytu nie zmieniamy ustawień konta ani feedu. Poprawki opisujemy w raporcie, a wdraża je Twój zespół albo my, w ramach stałej współpracy.',
    },
    {
        question: 'Co zrobić, gdy konto Merchant Center jest zawieszone?',
        answer:
            'Najpierw ustalić przyczynę z komunikatu w koncie i sprawdzić, czego brakuje na stronie sklepu: danych firmy, zasad zwrotów, kosztów wysyłki. Prośbę o ponowne sprawdzenie warto wysłać dopiero po poprawkach. Nie obiecujemy przywrócenia konta — decyzję podejmuje Google.',
    },
];

export default function MerchantAuditPage() {
    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Strona główna', url: SITE_URL },
        { name: 'Usługi', url: `${SITE_URL}/uslugi` },
        { name: SERVICE_NAME, url: canonicalUrl },
    ]);
    const serviceSchema = buildServiceSchema({
        name: SERVICE_NAME,
        description:
            'Audyt Google Merchant Center: przyczyny odrzucenia produktów, błędy feedu, zgodność strony i feedu, uprawnienia i weryfikacja witryny. Lista poprawek P1-P3 w 5-7 dni roboczych, w ramach audytu e-commerce.',
        url: canonicalUrl,
        serviceType: 'Audyt Google Merchant Center',
        dateModified: UPDATED,
    });
    const faqSchema = buildFaqSchema(faqs);

    return (
        <main style={{ minHeight: '100vh' }}>
            <SchemaScript schema={breadcrumbSchema} />
            <SchemaScript schema={serviceSchema} />
            <SchemaScript schema={faqSchema} />

            <PageHero
                eyebrow="Audyt Google Merchant Center"
                title={<>Audyt Google Merchant Center: dlaczego produkty są <span style={{ color: 'var(--accent)' }}>odrzucane</span></>}
                description="Audyt Google Merchant Center ustala, dlaczego produkty są odrzucane albo konto jest zawieszone: sprawdzamy feed, zgodność ceny i dostępności ze stroną, identyfikatory, zdjęcia, uprawnienia i weryfikację witryny. Wynik to lista poprawek z priorytetami w 5-7 dni roboczych."
                cta={{ label: 'Pierwsza rozmowa 15 minut', href: '/kontakt' }}
                ctaSecondary={{ label: 'Najczęstsze błędy', href: '#bledy' }}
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
                        Audyt Merchant Center robimy jako część{' '}
                        <Link href={AUDIT_HREF} style={linkStyle}>audytu e-commerce</Link>: {AUDIT_PRICE}, stała cena podana z góry. Feed produktowy to dane sklepu, więc błędy w Merchant Center zwykle mają przyczynę w integracjach, magazynie albo szablonie strony, a nie w samym koncie Google.
                    </p>
                </div>
            </Section>

            <Section tint>
                <SplitLayout eyebrow="Przyczyny" title="Dlaczego produkty w Google Merchant Center są odrzucane?">
                    <p className="ct-body" style={{ marginBottom: 20 }}>
                        Google zatwierdza produkt, gdy dane w feedzie są kompletne, zgodne z zasadami i zgodne z tym, co klient zobaczy po kliknięciu. Odrzucenie prawie zawsze wynika z jednej z tych sytuacji:
                    </p>
                    <BulletColumns items={reasons} />
                </SplitLayout>
            </Section>

            <Section id="bledy" title="Jakie są najczęstsze błędy w Google Merchant Center?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Sześć grup błędów, od których zaczynamy. Komunikat w koncie mówi, co jest nie tak; audyt ustala, dlaczego tak się dzieje i co trzeba zmienić w sklepie, żeby błąd nie wracał po każdej aktualizacji feedu.
                    </p>
                </div>
                <div className="ct-table-wrap" role="region" tabIndex={0} aria-label="Najczęstsze błędy w Google Merchant Center">
                    <table className="ct-table">
                        <thead>
                            <tr>
                                <th scope="col">Błąd</th>
                                <th scope="col">Co oznacza</th>
                                <th scope="col">Gdzie szukamy przyczyny</th>
                            </tr>
                        </thead>
                        <tbody>
                            {errors.map((row, index) => (
                                <tr key={row.error}>
                                    <td>{index + 1}. {row.error}</td>
                                    <td>{row.meaning}</td>
                                    <td>{row.where}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Section>

            <Section tint title="Jak uprawnienia i feed wpływają na Merchant Center?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Część problemów nie dotyczy produktów, tylko konta. Witryna musi być zweryfikowana i przypisana do konta, które wysyła produkty. Gdy administratorem jest była agencja albo osoba, która odeszła z firmy, każda zmiana trwa tygodniami. Gdy feed wysyłają jednocześnie wtyczka sklepu i zewnętrzne narzędzie, te same produkty pojawiają się dwa razy, z różnymi cenami.
                    </p>
                    <p className="ct-body">
                        Sprawdzamy, kto ma dostęp i z jakimi uprawnieniami, skąd pochodzi feed, jak często się odświeża i czy konto jest połączone z Google Ads. Jeśli produkty są zatwierdzone, ale kampania produktowa nie zarabia, kolejnym krokiem jest{' '}
                        <Link href="/uslugi/audyt-google-ads" style={linkStyle}>audyt kampanii Google Ads</Link>.
                    </p>
                </div>
            </Section>

            <Section id="poprawki" eyebrow="Co poprawiamy" title="Co poprawiamy po audycie Merchant Center?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Cztery obszary, w których leży przyczyna większości odrzuceń. Dane strukturalne na stronach produktów sprawdzamy razem z{' '}
                        <Link href="/uslugi/audyt-seo-sklepu" style={linkStyle}>audytem SEO sklepu</Link>, bo Google porównuje je z feedem.
                    </p>
                </div>
                <div className="mt-10">
                    <NumberedGrid cols={4} items={fixes} />
                </div>
                <div className="mt-10">
                    <p className="ct-body" style={proseStyle}>
                        Audyt nie gwarantuje zatwierdzenia produktów ani przywrócenia konta — decyzję podejmuje Google. Pokazuje przyczyny i kolejność poprawek. Jeśli błędy w feedzie są objawem szerszego problemu z danymi sklepu, zamów pełny{' '}
                        <Link href={AUDIT_HREF} style={linkStyle}>audyt sklepu internetowego</Link>.
                    </p>
                </div>
            </Section>

            <Section tint eyebrow="Po audycie" title="Kto wdroży poprawki w feedzie?">
                <InlineCTA
                    title="Feed, który nie psuje się po każdej promocji"
                    text="Raport jest pisany tak, żeby Twój zespół mógł z nim pracować sam. Jeśli wolisz oddać to na zewnątrz, prowadzimy e-commerce w stałej współpracy, a koszt audytu odliczamy w pierwszym miesiącu."
                    cta={{ label: 'Zarządzanie e-commerce', href: MANAGEMENT_HREF }}
                />
                <RelatedLinks links={related} eyebrow="Powiązane" heading="Inne audyty sklepu" ariaLabel="Powiązane audyty" />
            </Section>

            <Section eyebrow="FAQ" title="Pytania o audyt Google Merchant Center" maxWidth={1100}>
                <FAQAccordion items={faqs} />
            </Section>

            <CTASection
                title="Sprawdź, dlaczego Google odrzuca Twoje produkty"
                description="Na 15-minutowej rozmowie ustalamy, czy audyt e-commerce z Merchant Center w centrum ma w Twoim przypadku sens."
                cta={{ label: 'Zamów audyt e-commerce', href: AUDIT_HREF }}
            />
        </main>
    );
}
