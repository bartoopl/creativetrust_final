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

const PATH = '/uslugi/audyt-seo-sklepu';
/** Real date of the last content change: Service `dateModified` and the visible "Zaktualizowano" line. */
const UPDATED = '2026-12-12';

const canonicalUrl = `${SITE_URL}${PATH}`;

/**
 * SERP title, single source of truth for metadata/OpenGraph/Twitter: 58 chars.
 * The exact phrase "audyt SEO sklepu internetowego" first, brand last. The brief's
 * "…: co naprawić najpierw | CreativeTrust" was 68 chars, over the 60-char limit;
 * "priorytety" keeps the same promise in one word.
 */
const PAGE_TITLE = 'Audyt SEO sklepu internetowego: priorytety | CreativeTrust';
const PAGE_DESCRIPTION = 'Audyt SEO sklepu: indeksacja i duplikaty, kategorie, dane strukturalne, Core Web Vitals i treść. Lista poprawek P1–P3 w 5–7 dni roboczych.';

const SERVICE_NAME = 'Audyt SEO sklepu internetowego';
/** Same fee and delivery time as the e-commerce audit the SEO review is part of (see /uslugi/audyt-e-commerce). */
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
    { label: 'Wynik', value: 'lista poprawek P1-P3' },
    { label: 'Cena', value: AUDIT_PRICE },
    { label: 'Czas realizacji', value: '5-7 dni roboczych' },
    { label: 'Dane', value: 'Search Console i GA4, read-only' },
];

/** The five areas, in the order we check them, with where each one shows up. */
const areas = [
    { area: 'Indeksacja i duplikaty', what: 'strony poza indeksem, kanoniczne adresy, parametry filtrów i sortowania', source: 'Google Search Console, crawl sklepu' },
    { area: 'Struktura kategorii', what: 'drzewo kategorii, linkowanie wewnętrzne, głębokość kliknięć do produktu', source: 'crawl sklepu, panel sklepu' },
    { area: 'Dane strukturalne i Merchant', what: 'Product, Offer, BreadcrumbList, zgodność ceny i dostępności z feedem', source: 'kod stron, Merchant Center' },
    { area: 'Core Web Vitals', what: 'LCP, INP i CLS kategorii, karty produktu i koszyka, osobno dla mobile', source: 'raport Core Web Vitals w Search Console' },
    { area: 'Treść i intencja', what: 'czy kategoria odpowiada na to, czego szuka klient, kanibalizacja fraz', source: 'zapytania w Search Console, strony sklepu' },
];

const indexing = [
    'filtry i sortowanie tworzą tysiące adresów z tą samą listą produktów',
    'warianty produktu (kolor, rozmiar) mają osobne adresy bez wskazania wersji kanonicznej',
    'strony wyprzedanych produktów znikają albo zwracają błąd, zamiast zostać z informacją',
    'paginacja kategorii jest zablokowana albo kanonizowana do pierwszej strony',
    'Search Console pokazuje strony „wykryte, ale nie zindeksowane”, których nikt nie sprawdził',
    'te same produkty są dostępne pod kilkoma ścieżkami kategorii',
];

const deliverables = [
    {
        title: 'Lista poprawek P1-P3',
        text: 'Każda uwaga ma priorytet, szacowany wpływ i szacunek pracochłonności. P1 to rzeczy, które blokują indeksację albo psują dane produktów.',
    },
    {
        title: 'Konkretne adresy',
        text: 'Zamiast „popraw duplikaty” dostajesz listę adresów, typ problemu i proponowane rozwiązanie, które programista może wdrożyć bez tłumaczenia.',
    },
    {
        title: 'Omówienie z zespołem',
        text: 'Raport przechodzimy na spotkaniu z osobami, które będą wdrażać zmiany. Pytania po oddaniu raportu są częścią audytu.',
    },
];

const related = [
    {
        href: AUDIT_HREF,
        title: 'Audyt e-commerce',
        description: 'Pełny audyt sklepu: sprzedaż, marża, technologia i dane oraz czas zespołu. SEO jest jednym z obszarów.',
    },
    {
        href: '/uslugi/audyt-ux-sklepu',
        title: 'Audyt UX sklepu internetowego',
        description: 'Gdy ruch jest, a zamówień brakuje: ścieżka zakupowa, koszyk, formularz i mobile.',
    },
    {
        href: '/uslugi/audyt-google-merchant',
        title: 'Audyt Google Merchant Center',
        description: 'Odrzucone produkty, błędy feedu i uprawnienia w Merchant Center.',
    },
    {
        href: '/blog/audyt-seo-sklepu-internetowego-checklista',
        title: 'Audyt SEO sklepu: checklista',
        description: '14 obszarów od indeksacji po dane strukturalne. Przejdź je sam, zanim zamówisz audyt.',
    },
];

const faqs = [
    {
        question: 'Co obejmuje audyt SEO sklepu internetowego?',
        answer:
            'Pięć obszarów: indeksację i duplikaty, strukturę kategorii, dane strukturalne i zgodność z Merchant Center, Core Web Vitals oraz treść i intencję wyszukiwania. Wynikiem jest lista poprawek z priorytetami P1-P3.',
    },
    {
        question: 'Ile kosztuje audyt SEO sklepu?',
        answer:
            'Audyt SEO robimy w ramach audytu e-commerce, który kosztuje 3 000 zł netto. Cena jest stała i podana z góry, odliczana w pierwszym miesiącu stałej współpracy.',
    },
    {
        question: 'Ile trwa audyt SEO sklepu?',
        answer:
            'Raport dostajesz w 5-7 dni roboczych od nadania dostępów. Potrzebujemy dostępu read-only do Google Search Console, GA4 i panelu sklepu na 3 dni oraz 2 godzin wywiadu.',
    },
    {
        question: 'Czy po audycie SEO sklep będzie wyżej w Google?',
        answer:
            'Nie obiecujemy pozycji. Audyt pokazuje, co przeszkadza Google w indeksowaniu i rozumieniu sklepu oraz co naprawić najpierw. Efekt zależy od wdrożenia poprawek i od konkurencji w Twojej branży.',
    },
    {
        question: 'Czy audyt SEO jest możliwy na platformie SaaS?',
        answer:
            'Tak. Na platformach SaaS część ustawień jest zablokowana, dlatego przy każdej poprawce zaznaczamy, czy da się ją zrobić w panelu, czy wymaga zmiany szablonu albo wsparcia dostawcy platformy.',
    },
    {
        question: 'Czy wdrażacie poprawki SEO po audycie?',
        answer:
            'Raport jest pisany tak, żeby Twój zespół mógł wdrażać poprawki bez nas. Jeśli chcesz, wdrożenia prowadzimy osobno, w ramach stałej współpracy.',
    },
];

export default function SeoAuditPage() {
    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Strona główna', url: SITE_URL },
        { name: 'Usługi', url: `${SITE_URL}/uslugi` },
        { name: SERVICE_NAME, url: canonicalUrl },
    ]);
    const serviceSchema = buildServiceSchema({
        name: SERVICE_NAME,
        description:
            'Audyt SEO sklepu internetowego: indeksacja i duplikaty, struktura kategorii, dane strukturalne i Merchant Center, Core Web Vitals oraz treść. Lista poprawek P1-P3 w 5-7 dni roboczych, w ramach audytu e-commerce.',
        url: canonicalUrl,
        serviceType: 'Audyt SEO',
        dateModified: UPDATED,
    });
    const faqSchema = buildFaqSchema(faqs);

    return (
        <main style={{ minHeight: '100vh' }}>
            <SchemaScript schema={breadcrumbSchema} />
            <SchemaScript schema={serviceSchema} />
            <SchemaScript schema={faqSchema} />

            <PageHero
                eyebrow="Audyt SEO sklepu"
                title={<>Audyt SEO sklepu internetowego: co naprawić <span style={{ color: 'var(--accent)' }}>najpierw</span></>}
                description="Audyt SEO sklepu internetowego sprawdza pięć rzeczy: czy Google indeksuje właściwe strony, czy kategorie mają sensowną strukturę, czy dane produktów są poprawne, czy sklep jest szybki i czy treść odpowiada na zapytania klientów. Wynik to lista poprawek P1-P3 w 5-7 dni roboczych."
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
                        Audyt SEO robimy jako część{' '}
                        <Link href={AUDIT_HREF} style={linkStyle}>audytu e-commerce</Link>: {AUDIT_PRICE}, stała cena podana z góry. W sklepie SEO rzadko psuje się w jednym miejscu — zwykle to suma decyzji o filtrach, wariantach i szablonie, dlatego patrzymy na nie razem z technologią i danymi sklepu.
                    </p>
                </div>
            </Section>

            <Section id="zakres" title="Co sprawdza audyt SEO sklepu internetowego?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Pięć obszarów w kolejności, w jakiej je sprawdzamy. Kolejność nie jest przypadkowa: nie ma sensu poprawiać treści kategorii, której Google nie indeksuje, ani przyspieszać strony, która jest duplikatem.
                    </p>
                </div>
                <div className="ct-table-wrap" role="region" tabIndex={0} aria-label="Obszary audytu SEO sklepu">
                    <table className="ct-table">
                        <thead>
                            <tr>
                                <th scope="col">Obszar</th>
                                <th scope="col">Co sprawdzamy</th>
                                <th scope="col">Skąd dane</th>
                            </tr>
                        </thead>
                        <tbody>
                            {areas.map((row, index) => (
                                <tr key={row.area}>
                                    <td>{index + 1}. {row.area}</td>
                                    <td>{row.what}</td>
                                    <td>{row.source}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Section>

            <Section tint>
                <SplitLayout eyebrow="Indeksacja i duplikaty" title="Dlaczego Google nie indeksuje stron sklepu?">
                    <p className="ct-body" style={{ marginBottom: 20 }}>
                        Najczęściej dlatego, że sklep sam produkuje więcej adresów, niż Google chce odwiedzać. Sprawdzamy raport indeksowania w Search Console i porównujemy go z tym, co faktycznie generuje sklep:
                    </p>
                    <BulletColumns items={indexing} />
                </SplitLayout>
            </Section>

            <Section title="Jak powinna wyglądać struktura kategorii w sklepie?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Tak, żeby każda kategoria odpowiadała na jedno zapytanie, a produkt był osiągalny w kilku kliknięciach od strony głównej. Sprawdzamy, czy kategorie i podkategorie nie konkurują ze sobą o tę samą frazę, czy filtry, które mają popyt w wyszukiwarce, mają własne strony, a te bez popytu nie są indeksowane, i czy linkowanie wewnętrzne prowadzi do kategorii, które sprzedają.
                    </p>
                </div>
            </Section>

            <Section tint title="Czy dane strukturalne i Merchant Center wpływają na SEO sklepu?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Dane strukturalne Product i Offer pomagają Google zrozumieć cenę, dostępność i warianty produktu. Sprawdzamy, czy są na każdej karcie produktu, czy nie zawierają błędów i czy cena oraz dostępność w kodzie zgadzają się z tym, co sklep wysyła do Google Merchant Center. Rozjazd między stroną a feedem to jeden z powodów odrzucania produktów — szczegóły opisujemy przy{' '}
                        <Link href="/uslugi/audyt-google-merchant" style={linkStyle}>audycie Google Merchant Center</Link>.
                    </p>
                </div>
            </Section>

            <Section title="Jak Core Web Vitals wpływają na sklep internetowy?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Core Web Vitals mierzą trzy rzeczy: jak szybko ładuje się główna treść strony (LCP), jak szybko strona reaguje na kliknięcie (INP) i czy elementy nie przeskakują w trakcie ładowania (CLS). W sklepie liczą się przede wszystkim kategoria, karta produktu i koszyk na telefonie. Sprawdzamy dane z raportu w Search Console, a nie jeden pomiar z narzędzia, i wskazujemy, co je psuje: zdjęcia, skrypty zewnętrzne, czcionki czy szablon.
                    </p>
                    <p className="ct-body">
                        Wolna karta produktu to problem SEO i UX jednocześnie, dlatego wnioski z tego obszaru przekazujemy razem z{' '}
                        <Link href="/uslugi/audyt-ux-sklepu" style={linkStyle}>audytem UX sklepu internetowego</Link>, gdy ruch już jest, a zamówień brakuje.
                    </p>
                </div>
            </Section>

            <Section tint title="Czy treść kategorii odpowiada na intencję klienta?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Patrzymy na zapytania, na które sklep już się wyświetla w Search Console, i sprawdzamy, czy trafiają na właściwą stronę. Typowe problemy to kategoria bez żadnego tekstu, opis skopiowany od producenta na setkach kart produktu, wpis blogowy, który przejmuje frazę sprzedażową od kategorii, i dwie podstrony walczące o to samo zapytanie.
                    </p>
                </div>
            </Section>

            <Section id="wynik" eyebrow="Co dostajesz" title="Co dostajesz po audycie SEO sklepu?">
                <NumberedGrid cols={3} items={deliverables} />
                <div className="mt-10">
                    <p className="ct-body" style={{ maxWidth: 860 }}>
                        Audyt nie gwarantuje pozycji w Google. Pokazuje, co przeszkadza w indeksowaniu i rozumieniu sklepu oraz co naprawić najpierw. Jeśli chcesz zobaczyć, jak SEO wpisuje się w sprzedaż, marżę i technologię, zamów pełny{' '}
                        <Link href={AUDIT_HREF} style={linkStyle}>audyt sklepu internetowego</Link>.
                    </p>
                </div>
            </Section>

            <Section tint eyebrow="Po audycie" title="Kto wdroży poprawki SEO?">
                <InlineCTA
                    title="Wdrożenia z raportu w stałej współpracy"
                    text="Raport jest pisany tak, żeby Twój zespół mógł z nim pracować sam. Jeśli wolisz oddać wdrożenia na zewnątrz, prowadzimy e-commerce w stałej współpracy, a koszt audytu odliczamy w pierwszym miesiącu."
                    cta={{ label: 'Zarządzanie e-commerce', href: MANAGEMENT_HREF }}
                />
                <RelatedLinks links={related} eyebrow="Powiązane" heading="Audyty sklepu i checklista SEO" ariaLabel="Powiązane audyty" />
            </Section>

            <Section eyebrow="FAQ" title="Pytania o audyt SEO sklepu" maxWidth={1100}>
                <FAQAccordion items={faqs} />
            </Section>

            <CTASection
                title="Sprawdź, co blokuje Twój sklep w Google"
                description="Na 15-minutowej rozmowie ustalamy, czy audyt e-commerce z SEO w centrum ma w Twoim przypadku sens."
                cta={{ label: 'Zamów audyt e-commerce', href: AUDIT_HREF }}
            />
        </main>
    );
}
