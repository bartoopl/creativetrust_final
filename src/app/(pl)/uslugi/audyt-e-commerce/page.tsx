import type { Metadata } from 'next';
import Link from 'next/link';
import AuditSampleReport from '@/components/AuditSampleReport';
import CTASection from '@/components/CTASection';
import FAQAccordion from '@/components/FAQAccordion';
import RelatedLinks from '@/components/RelatedLinks';
import SchemaScript from '@/components/SchemaScript';
import PageHero from '@/components/ui/PageHero';
import UpdatedOn from '@/components/UpdatedOn';
import Section from '@/components/ui/Section';
import { ProseWithIllustration } from '@/components/ui/Illustration';
import { BulletColumns, InlineCTA, NumberedGrid, SplitLayout } from '@/components/LandingBlocks';
import { MANAGEMENT_HREF, experience } from '@/lib/experience';
import { SITE_URL, buildBreadcrumbSchema, buildFaqSchema, buildServiceSchema } from '@/lib/schema';
import { pageAlternates } from '@/lib/i18n';

/** Real date of the last content change: Service `dateModified` and the visible "Zaktualizowano" line. */
const UPDATED = '2026-12-19';

const canonicalUrl = `${SITE_URL}/uslugi/audyt-e-commerce`;

/**
 * SERP title, single source of truth for metadata/OpenGraph/Twitter: 59 chars (absolute,
 * no brand suffix), carries both phrases the page has to win: "audyt sklepu internetowego"
 * and "audyt e-commerce" (GSC 18.12.2026), plus the price and delivery time.
 */
const PAGE_TITLE = 'Audyt sklepu internetowego i e-commerce | 3 000 zł, 5–7 dni';

/** Published audit fee, kept in `publishedPrices` too (see site-services.ts and webmcp.test.mjs). */
/**
 * SERP description, single source of truth for metadata/OpenGraph/Twitter: 132 chars,
 * price and delivery time up front (competitors hide the price behind a form), the
 * benefit framed in the closing sentence.
 */
const PAGE_DESCRIPTION = 'Audyt sklepu internetowego i e-commerce: sprzedaż, marża, SEO, UX, dane. Cena 3 000 zł netto, raport z roadmapą w 5–7 dni roboczych.';

const AUDIT_NAME = 'Audyt e-commerce';
const AUDIT_PRICE = '3 000 zł netto';

export const metadata: Metadata = {
    title: { absolute: PAGE_TITLE },
    // Price and the delivery time up front: at position 10-20 the description decides the click,
    // and competitors keep their price behind a form.
    description: PAGE_DESCRIPTION,
    alternates: pageAlternates('/uslugi/audyt-e-commerce', 'pl', SITE_URL),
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
    { label: 'Wynik', value: 'raport i roadmapa z priorytetami' },
    { label: 'Cena', value: AUDIT_PRICE },
    { label: 'Czas realizacji', value: '5-7 dni roboczych' },
    { label: 'Twój czas', value: '2 godziny wywiadu' },
];

const areas = [
    {
        title: 'Sprzedaż i oferta',
        text: 'Lejek sprzedaży, struktura oferty, kanały pozyskania i ścieżka zakupowa. Szukamy dźwigni, które realnie podnoszą przychód, a nie kolejnych optymalizacji kosmetycznych.',
    },
    {
        title: 'Marża',
        text: 'Marżowość na poziomie produktu, kategorii i kanału. Sprawdzamy, czy jest liczona na bieżąco, czy w arkuszu raz w miesiącu, i czy wlicza koszt zwrotów oraz pozyskania klienta.',
    },
    {
        title: 'Technologia i dane',
        text: 'Platforma, integracje, ERP i analityka. Dług technologiczny, który spowalnia rozwój sklepu i obniża konwersję. Sprawdzamy też, czy dane z reklam zgadzają się ze stanem magazynu i zamówień.',
    },
    {
        title: 'Operacje i czas zespołu',
        text: 'Ręczna praca, raportowanie i procedury wdrażania zmian. Roboczogodziny, które da się odzyskać automatyzacją, oraz miejsca, w których każda zmiana to ryzyko dla sprzedaży.',
    },
];

const symptoms = [
    'sprzedaż rośnie, a marża stoi w miejscu albo spada',
    'marżowość raportujecie ręcznie, w arkuszach, z opóźnieniem',
    'zespół e-commerce traci godziny tygodniowo na powtarzalną pracę',
    'nie ma jednego dashboardu operacyjnego, każdy patrzy na inne liczby',
    'rozważacie zmianę platformy jako lekarstwo na wyniki',
    'każde wdrożenie zmian w sklepie to ryzyko dla sprzedaży',
];

const deliverables = [
    {
        title: 'Mapa uciekającego czasu',
        text: 'Miejsca, w których zespół traci roboczogodziny na ręczną pracę: brak automatyzacji, ręczne raportowanie marżowości, przeklejanie danych między systemami.',
    },
    {
        title: 'Audyt długu technologicznego',
        text: 'Wąskie gardła infrastruktury, integracji i analityki, które spowalniają rozwój sklepu i obniżają konwersję.',
    },
    {
        title: 'Roadmapa naprawcza',
        text: 'Dokument na 2-3 strony z obszarami krytycznymi w kolejności wpływu na zysk i czas zespołu oraz wyceną ich naprawy w stałej współpracy.',
    },
];

const auditFacts = [
    { label: 'Cena', value: AUDIT_PRICE },
    { label: 'Czas realizacji', value: '5-7 dni roboczych' },
    { label: 'Zaangażowanie zespołu', value: '2 godziny wywiadu' },
    { label: 'Dostępy', value: 'read-only do analityki i zaplecza na 3 dni' },
];

const preparation = [
    'Dostępy read-only: Google Analytics 4, Google Search Console, panel sklepu i panel reklam. Na 3 dni, bez prawa zapisu.',
    'Osoba do wywiadu: ktoś, kto zna procesy sprzedaży, obsługi zamówień i raportowania. Dwie godziny rozmowy.',
    'Lista systemów: ERP, magazyn, system zgłoszeń, narzędzia do maila i automatyzacji. Chodzi o mapę, nie o hasła.',
    'Jedno pytanie na start: co dziś najbardziej boli, sprzedaż, marża czy czas zespołu. Odpowiedź ustawia kolejność analizy.',
];

const steps = [
    {
        title: 'Rozmowa wstępna',
        text: '15 minut z naszym głównym architektem. Sprawdzamy, czy audyt ma w Waszym przypadku sens biznesowy. Bez zobowiązań.',
    },
    {
        title: 'Audyt',
        text: 'Wywiad, analiza danych i zaplecza, raport i roadmapa w 5-7 dni roboczych. Za stałą, znaną z góry kwotę.',
    },
    {
        title: 'Zarządzanie i wdrożenia',
        text: 'Realizujemy roadmapę i prowadzimy e-commerce z zewnątrz w miesięcznym abonamencie. Koszt audytu odliczamy w pierwszym miesiącu.',
    },
];

/** The five steps between the first call and the handover, in the order they happen. */
const processSteps = [
    {
        title: 'Dostępy i dane',
        text: 'Read-only do Google Analytics 4, Search Console, panelu sklepu i panelu reklam na 3 dni. Bez danych audyt byłby opinią, a nie analizą.',
    },
    {
        title: 'Punkt startowy',
        text: 'Mierzymy stan wyjściowy: sprzedaż, marżę, konwersję i czas obsługi zamówień. Ta liczba jest odniesieniem dla każdej późniejszej naprawy.',
    },
    {
        title: 'Analiza czterech obszarów',
        text: 'Sprzedaż i oferta, marża, technologia i dane, operacje. SEO i UX wchodzą do środka tam, gdzie blokują wynik.',
    },
    {
        title: 'Lista poprawek z priorytetem',
        text: 'Każdy wniosek dostaje priorytet P1, P2 albo P3, szacowany wpływ na przychód lub czas zespołu i szacunek pracochłonności.',
    },
    {
        title: 'Przekazanie i omówienie',
        text: 'Raport i roadmapę przechodzimy na spotkaniu z zespołem. Pytania po oddaniu dokumentów są częścią audytu, nie osobną usługą.',
    },
];

/** What the audit does not do: written down, because an audit that promises everything is worth nothing. */
const limits = [
    'Nie wdroży poprawek. Audyt zostawia plan i priorytety; wdrożenia prowadzimy osobno, jeśli zdecydujecie się nam je powierzyć.',
    'Nie gwarantuje pozycji w Google ani wzrostu sprzedaży o konkretny procent. Kto to obiecuje, ten nie ma na to dowodu.',
    'Nie zastąpi decyzji o asortymencie, cenie i marży. Te zostają po stronie właściciela sklepu.',
    'Bez dostępu do GA4 i Search Console wnioski będą niepełne. Audyt na wyczucie to nie audyt.',
];

/** The checklists published 17-18.11.2026: same four areas the audit covers, so the service page and the articles link to each other. */
const checklists = [
    {
        href: '/blog/audyt-e-commerce-checklista',
        title: 'Audyt e-commerce: checklista',
        description: '15 punktów w czterech obszarach: oferta, marża, technologia i zespół. Zobacz, co sprawdzamy w audycie.',
    },
    {
        href: '/blog/audyt-seo-sklepu-internetowego-checklista',
        title: 'Audyt SEO sklepu: checklista',
        description: '14 obszarów od indeksacji po dane strukturalne. Przejdź je sam, zanim zamówisz audyt.',
    },
    {
        href: '/blog/audyt-ux-sklepu-internetowego-checklista',
        title: 'Audyt UX sklepu: checklista',
        description: '14 elementów ścieżki zakupowej, od kategorii po potwierdzenie zamówienia.',
    },
    {
        href: '/blog/audyt-strony-internetowej-checklista',
        title: 'Audyt strony internetowej: checklista',
        description: 'Cztery obszary i 14 punktów, gdy pytanie dotyczy strony firmowej, a nie sklepu.',
    },
    {
        href: '/blog/audyt-konta-google-ads-checklista',
        title: 'Audyt konta Google Ads: checklista',
        description: '30 punktów: konwersje, struktura kampanii, wyszukiwane hasła i budżet.',
    },
];

/** The price guide next to the checklists: the article that carries the sourced price table. */
const relatedReading = [
    {
        href: '/blog/ile-kosztuje-audyt-e-commerce',
        title: 'Ile kosztuje audyt e-commerce',
        description: 'Ceny 10 ofert 9 dostawców z 9 grudnia 2026, mediana 3 500 zł i nasze 3 000 zł netto — każda kwota z linkiem do źródła.',
    },
];

/** The narrower audits of the cluster: one area of this audit each, linked both ways. */
const focusedAudits = [
    {
        href: '/uslugi/audyt-ux-sklepu',
        title: 'audyt UX sklepu',
        description: 'Ruch jest, zamówień brakuje: ścieżka zakupowa, koszyk, formularz zamówienia i mobile.',
    },
    {
        href: '/uslugi/audyt-seo-sklepu',
        title: 'audyt SEO sklepu',
        description: 'Brakuje ruchu z Google: indeksacja i duplikaty, kategorie, dane strukturalne, Core Web Vitals.',
    },
    {
        href: '/uslugi/audyt-google-merchant',
        title: 'audyt Google Merchant',
        description: 'Produkty odrzucone albo konto zawieszone: feed, zgodność ze stroną, uprawnienia i witryna.',
    },
];

const faqs = [    {
        question: 'Czym ten audyt różni się od audytu UX albo SEO?',
        answer:
            'Patrzymy na sklep z perspektywy zarządzania: sprzedaży, marży i czasu pracy zespołu. UX, SEO i technologia są w nim środkiem do wyniku, a nie osobną listą uwag. Dostajesz priorytety ułożone według wpływu na zysk.',
    },
    {
        question: 'Dlaczego audyt jest płatny?',
        answer:
            'To konkretna praca analityczna z konkretnym wynikiem: mapą straconego czasu, audytem długu technologicznego i roadmapą. Kwotę znasz z góry i nie ma dopłat za dodatkowe ustalenia.',
    },
    {
        question: 'Co się dzieje z kosztem audytu, jeśli zdecydujemy się na współpracę?',
        answer:
            'Odliczamy go w pierwszym miesiącu stałej współpracy. Jeśli zdecydujecie się wdrażać rekomendacje samodzielnie, roadmapa zostaje u Was i możecie z niej korzystać bez nas.',
    },
    {
        question: 'Ile czasu zajmie to naszemu zespołowi?',
        answer:
            'Około 2 godzin wywiadu oraz nadanie dostępu read-only do analityki i zaplecza sklepu na 3 dni. Resztę pracy wykonujemy po naszej stronie.',
    },
    {
        question: 'Dla jakich sklepów jest audyt e-commerce?',
        answer:
            'Dla marek, które sprzedają już na dużą skalę i czują, że procesy oraz infrastruktura nie nadążają za wzrostem, najczęściej z branży fashion, beauty, dom i ogród oraz retail.',
    },
    {
        question: 'Czy po audycie musimy zmieniać platformę sklepu?',
        answer:
            'Zwykle nie. Sama zmiana platformy rzadko ratuje marżę; częściej robi to dobra architektura danych, integracje i dashboardy. Jeśli migracja ma sens, audyt to pokaże.',
    },
    {
        question: 'Jakie dostępy są potrzebne do audytu e-commerce?',
        answer:
            'Read-only do analityki, zaplecza sklepu, panelu reklam i Google Search Console, na 3 dni. Nie potrzebujemy prawa zapisu ani haseł do systemów finansowych. Listę ustalamy przed startem.',
    },
    {
        question: 'Czy audyt e-commerce jest możliwy dla sklepu na platformie SaaS?',
        answer:
            'Tak. Większość sklepów działa na platformie SaaS i właśnie tam najczęściej widać dług technologiczny. Pracujemy na dostępach read-only, bez ingerencji w kod i bez zmian w sklepie w trakcie audytu.',
    },
    {
        question: 'Czy cena audytu jest stała?',
        answer:
            'Tak. Audyt kosztuje 3 000 zł netto — cena jest stała, podana z góry i odliczana w pierwszym miesiącu stałej współpracy. Nie rozliczamy godzin ani nie dopłacacie za dodatkowe ustalenia.',
    },
    {
        question: 'Co dostaję po audycie?',
        answer:
            'Trzy dokumenty: mapę uciekającego czasu, audyt długu technologicznego i roadmapę z priorytetami P1-P3, szacowanym wpływem na wynik i pracochłonnością. Do tego spotkanie, na którym przechodzimy je z zespołem.',
    },
    {
        question: 'Czy mogę zamówić sam audyt UX, SEO albo Google Merchant Center?',
        answer:
            'Każdy z nich robimy w ramach audytu e-commerce, w tej samej cenie i tym samym terminie. Gdy na rozmowie wstępnej okazuje się, że problem leży w ścieżce zakupowej, w Google albo w feedzie produktowym, ten obszar dostaje najwięcej miejsca w raporcie.',
    },
    {
        question: 'Co się stanie, jeśli nie wdrożymy rekomendacji od razu?',
        answer:
            'Roadmapa jest ułożona w kolejności wpływu na zysk, więc pierwsze punkty można wdrożyć samodzielnie. Dokument zostaje u klienta. Jeśli wdrożenia mają robić inni, roadmapa jest na tyle konkretna, żeby mogli z niej pracować.',
    },
];

export default function EcommerceAuditPage() {
    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Strona główna', url: SITE_URL },
        { name: 'Usługi', url: `${SITE_URL}/uslugi` },
        { name: AUDIT_NAME, url: canonicalUrl },
    ]);
    const serviceSchema = buildServiceSchema({
        name: AUDIT_NAME,
        description:
            'Audyt e-commerce: sprzedaż, marża, technologia i dane oraz operacje sklepu. Raport i roadmapa w 5-7 dni roboczych, za stałą kwotę znaną z góry.',
        url: canonicalUrl,
        serviceType: 'Audyt e-commerce',
        dateModified: UPDATED,
    });
    const faqSchema = buildFaqSchema(faqs);

    return (
        <main style={{ minHeight: '100vh' }}>
            <SchemaScript schema={breadcrumbSchema} />
            <SchemaScript schema={serviceSchema} />
            <SchemaScript schema={faqSchema} />

            <PageHero
                eyebrow="Audyt sklepu internetowego"
                title={<>Audyt sklepu internetowego i e-commerce: zobacz, gdzie tracisz sprzedaż, marżę i <span style={{ color: 'var(--accent)' }}>czas zespołu.</span></>}
                description="Audyt e-commerce to przegląd sklepu z perspektywy zarządzania: sprzedaży, marży, technologii i czasu pracy zespołu. Trwa 5-7 dni roboczych i kończy się raportem z roadmapą, czyli listą napraw w kolejności wpływu na zysk."
                cta={{ label: 'Pierwsza rozmowa 15 minut', href: '/kontakt' }}
                ctaSecondary={{ label: 'Co obejmuje audyt', href: '#zakres' }}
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
                        Audyt kosztuje {AUDIT_PRICE}. To stała cena podana z góry, odliczana w pierwszym miesiącu stałej współpracy. Klient nie musi zmieniać platformy ani wchodzić w abonament, żeby dostać plan.
                    </p>
                </div>
            </Section>

            <Section title="Czym jest audyt sklepu internetowego">
                <ProseWithIllustration id="audit-scan" gap={20} alt="Audyt sklepu internetowego jako inspekcja: katalog sklepu pod lupą, jedna komórka oznaczona na fioletowo jako najważniejsze ustalenie.">
                    <p className="ct-body">
                        Audyt sklepu internetowego (e-commerce) to analiza sklepu prowadzona z perspektywy osoby, która odpowiada za wynik, a nie za jeden kanał. Szukamy miejsc, w których sklep traci sprzedaż, marżę i czas zespołu, a potem układamy je w kolejności naprawy.
                    </p>
                    <p className="ct-body">
                        Audyt nie jest listą błędów UX ani przeglądem SEO. Te elementy wchodzą do środka, ale jako środek do wyniku. Decyzja o tym, co robić najpierw, zapada na podstawie wpływu na zysk i kosztu wdrożenia. Gdy zamiast sklepu pytanie dotyczy strony firmowej, właściwym krokiem jest{' '}
                        <Link href="/uslugi/audyt-strony-internetowej" style={linkStyle}>audyt strony internetowej</Link>.
                    </p>
                </ProseWithIllustration>
            </Section>

            <Section id="zakres" tint title="Co zawiera audyt e-commerce?">
                <ProseWithIllustration id="audit-report" gap={20} alt="Raport z audytu: stos kartek z roadmapą, na której pierwszy priorytet jest zaznaczony na fioletowo.">
                    <p className="ct-body">
                        Audyt obejmuje cztery obszary: sprzedaż i ofertę, marżę, technologię i dane oraz operacje i czas zespołu. Każdy kończy się wnioskiem, który da się wdrożyć, a nie listą uwag do przepisania.
                    </p>
                    <p className="ct-body">
                        Kolejność analizy wynika z jednego pytania: co dziś najbardziej boli, sprzedaż, marża czy czas zespołu. Odpowiedź decyduje, który obszar dostaje najwięcej miejsca w raporcie. Wszystkie cztery trafiają do jednego raportu i jednej roadmapy.
                    </p>
                </ProseWithIllustration>
                <div className="mt-10">
                    <NumberedGrid cols={4} items={areas} />
                </div>
            </Section>

            <Section title="Ile trwa audyt sklepu?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Audyt trwa 5-7 dni roboczych od momentu, w którym dostajemy dostępy. Po stronie klienta oznacza to dwie godziny wywiadu oraz nadanie dostępu read-only do analityki i zaplecza sklepu na 3 dni.
                    </p>
                    <p className="ct-body">
                        Termin liczymy od dostępu, nie od podpisania umowy. Jeśli dostępy są gotowe, audyt kończy się w jednym tygodniu roboczym.
                    </p>
                </div>
            </Section>

            <Section title="Czy audyt wymaga dostępu do GA4?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Tak. Bez danych o ruchu i konwersjach audyt byłby opinią, a nie analizą. Dostęp do Google Analytics 4 potrzebujemy w trybie read-only, na 3 dni, razem z Google Search Console, panelem sklepu i panelem reklam.
                    </p>
                    <p className="ct-body">
                        Nie prosimy o prawo zapisu ani o hasła do systemów finansowych. Po audycie dostępy można odebrać, a dane zostają u klienta. Po stronie zespołu zostaje jedna rzecz: dwie godziny wywiadu o sprzedaży, zamówieniach i raportowaniu.
                    </p>
                </div>
            </Section>

            <Section id="cena" tint title="Ile kosztuje audyt e-commerce?">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col gap-5" style={proseStyle}>
                        <p className="ct-body">
                            Audyt kosztuje {AUDIT_PRICE}. Cena jest stała i znana z góry, niezależnie od zakresu prac. Nie rozliczamy godzin ani nie dopłacacie za dodatkowe ustalenia.
                        </p>
                        <p className="ct-body">
                            Koszt audytu jest odliczany w pierwszym miesiącu stałej współpracy. Jeśli klient wdraża rekomendacje samodzielnie, roadmapa zostaje u niego i nie ma dalszych zobowiązań.
                        </p>
                        <p className="ct-body">
                            Jak ta cena wypada na tle innych ofert, pokazujemy w artykule{' '}
                            <Link href="/blog/ile-kosztuje-audyt-e-commerce" style={linkStyle}>ile kosztuje audyt e-commerce</Link>, z linkiem do źródła przy każdej kwocie. Jeśli najpierw chcesz sprawdzić sklep samodzielnie, zacznij od listy 15 punktów:{' '}
                            <Link href="/blog/audyt-e-commerce-checklista" style={linkStyle}>checklista audytu e-commerce</Link>.
                        </p>
                    </div>
                    <div className="ct-grid-lines grid-cols-2 md:grid-cols-4" style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                        {auditFacts.map(({ label, value }) => (
                            <div key={label} className="flex flex-col gap-2" style={{ padding: '20px 22px' }}>
                                <span className="ct-meta">{label}</span>
                                <span style={{ fontSize: 17, fontWeight: 500, lineHeight: 1.4 }}>{value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </Section>

            <Section id="audyty" title="Audyt UX, SEO czy Google Merchant Center?">
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Czasem wiadomo od razu, gdzie leży problem: klienci porzucają koszyk, sklep nie pojawia się w Google albo Merchant Center odrzuca produkty. Wtedy audyt dalej obejmuje cztery obszary, ale jeden z nich dostaje najwięcej miejsca w raporcie. Opisaliśmy osobno, co sprawdzamy w każdym z tych przypadków.
                    </p>
                </div>
                <RelatedLinks links={focusedAudits} eyebrow="Audyty sklepu" heading="Wybierz audyt, który odpowiada na Twój problem" ariaLabel="Audyty sklepu internetowego" />
            </Section>

            <Section eyebrow="Krok po kroku" title="Jak wygląda audyt sklepu internetowego krok po kroku">
                <p className="ct-body" style={{ maxWidth: 860 }}>
                    Pięć kroków od pierwszej rozmowy do przekazania roadmapy. Każdy kończy się ustaleniem, które można sprawdzić, a nie ogólnym wnioskiem.
                </p>
                <div className="mt-8">
                    <NumberedGrid cols={5} items={processSteps} />
                </div>
            </Section>

            <Section>
                <SplitLayout eyebrow="Kiedy warto zamówić audyt" title="Sklep rośnie, a zespół coraz więcej czasu spędza na gaszeniu pożarów">
                    <BulletColumns items={symptoms} />
                </SplitLayout>
            </Section>

            <Section
                id="wynik"
                tint
                eyebrow="Co dostajesz"
                title="Trzy dokumenty, z którymi można od razu pracować"
                description="Zamiast sprzedawać stałą obsługę w ciemno, najpierw udowadniamy wartość. Audyt mapuje problemy, które potem rozwiązujemy w ramach stałej współpracy albo Wy z naszą roadmapą."
            >
                <NumberedGrid cols={3} items={deliverables} />
                <div className="mt-10">
                    <p className="ct-body" style={{ maxWidth: 860 }}>
                        Wszystkie trzy dokumenty są pisane tak, żeby dało się z nimi pracować bez nas. To świadoma decyzja: audyt ma zostawić plan, nie uzależnienie. Wdrożenia z roadmapy, w tym migracje i rozwój sklepu, prowadzimy w ramach{' '}
                        <Link href="/uslugi/e-commerce" style={linkStyle}>e-commerce</Link>. Jeśli roadmapa wskazuje na ręczną pracę i obieg dokumentów, właściwym krokiem jest{' '}
                        <Link href="/uslugi/ai-i-automatyzacja" style={linkStyle}>wdrożenie AI i automatyzacji</Link>.
                    </p>
                </div>
            </Section>

            <Section
                id="przyklad"
                eyebrow="Przykładowy audyt"
                title="Jak wygląda raport z audytu e-commerce"
                description="Fragment raportu przygotowanego dla fikcyjnego sklepu fashion Modaviva.pl: 12 miesięcy danych, cztery obszary, jedna roadmapa ułożona według wpływu na zysk."
            >
                <AuditSampleReport />
            </Section>

            <Section title="Czego audyt nie zrobi">
                <BulletColumns items={limits} />
            </Section>

            <Section title="Jak się przygotować do audytu">
                <BulletColumns items={preparation} />
            </Section>

            <Section id="checklisty" eyebrow="Zanim zamówisz audyt" title="Przejdź checklistę sam i zobacz, gdzie szukać strat">
                <p className="ct-body" style={{ maxWidth: 860 }}>
                    Cztery checklisty pokrywają te same obszary, które analizujemy w audycie: ofertę i sprzedaż, marżę, SEO, UX oraz konto Google Ads. Możesz przejść je samodzielnie — a jeśli po drodze okaże się, że problemów jest więcej niż czasu, to jest właśnie moment na audyt.
                </p>
                <div className="mt-8">
                    <RelatedLinks links={checklists} eyebrow="Checklisty" heading="Wybierz obszar, który najbardziej boli" ariaLabel="Checklisty audytu" />
                </div>
            </Section>

            <Section border={false}>
                <RelatedLinks links={relatedReading} eyebrow="Zobacz też" heading="Ile kosztuje audyt na tle rynku" ariaLabel="Zobacz też" />
            </Section>

            <Section tint>
                <SplitLayout
                    eyebrow="Doświadczenie"
                    title="Audytujemy z doświadczeniem w zarządzaniu e-commerce"
                >
                    <p className="ct-body">
                        Zespół CreativeTrust ma doświadczenie w e-commerce marek z wielu branż: moda, automotive, kosmetologia, farmacja, telefony. Doświadczenie w zarządzaniu e-commerce 5.10.15 i Quiosque oraz w pracy przy rozwoju Grupy Kapitałowej Monnari.
                    </p>
                </SplitLayout>
                <div className="mt-10">
                    <NumberedGrid cols={3} numbered={false} items={experience.map((item) => ({ title: item.brand, text: item.text }))} />
                </div>
            </Section>

            <Section eyebrow="Model współpracy" title="Małe ryzyko na starcie, konkretny plan na dalej">
                <NumberedGrid cols={3} items={steps} />
                <div className="mt-10">
                    <InlineCTA
                        title="Po audycie możemy poprowadzić e-commerce z zewnątrz"
                        text="Roadmapa kończy się konkretną propozycją: które punkty naprawiamy, jakie dashboardy wdrażamy i jaki jest miesięczny abonament w stałej współpracy."
                        cta={{ label: 'Zarządzanie e-commerce', href: MANAGEMENT_HREF }}
                    />
                </div>
                <div className="mt-8">
                    <p className="ct-body" style={{ maxWidth: 860 }}>
                        Więcej o stałej współpracy: <Link href={MANAGEMENT_HREF} style={linkStyle}>outsourcing e-commerce</Link>.
                    </p>
                </div>
            </Section>

            <Section tint eyebrow="FAQ" title="Pytania o audyt e-commerce" maxWidth={1100}>
                <FAQAccordion items={faqs} />
            </Section>

            <CTASection
                title="Pierwsza rozmowa trwa 15 minut i jest bez zobowiązań"
                description="Ustalamy na niej, czy audyt jest w tym momencie potrzebny i co ma objąć."
                cta={{ label: 'Pierwsza rozmowa 15 minut', href: '/kontakt' }}
            />
        </main>
    );
}
