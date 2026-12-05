import type { Metadata } from 'next';
import Link from 'next/link';
import CTASection from '@/components/CTASection';
import FAQAccordion from '@/components/FAQAccordion';
import RelatedLinks from '@/components/RelatedLinks';
import SchemaScript from '@/components/SchemaScript';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import { BulletColumns, NumberedGrid, SplitLayout } from '@/components/LandingBlocks';
import { SITE_URL, buildBreadcrumbSchema, buildFaqSchema, buildServiceSchema } from '@/lib/schema';

const canonicalUrl = `${SITE_URL}/uslugi/ai-i-automatyzacja`;

/**
 * SERP title, single source of truth for metadata/OpenGraph/Twitter: 53 chars,
 * the service phrase first, brand last so Google keeps it.
 */
const PAGE_TITLE = 'Wdrożenie AI i automatyzacji w firmie | CreativeTrust';

/** Entry fee for the diagnosis; the implementation is quoted after it (variant B, decision 2026-12-05). */
const SERVICE_NAME = 'Wdrożenie AI i automatyzacji';
const DIAGNOSIS_PRICE = '3 000 zł netto';

/** Description, one source of truth for metadata/OpenGraph/Twitter and the content/ai twin: 154 chars. */
const PAGE_DESCRIPTION = 'Od procesu do wdrożenia. Diagnoza procesów za 3 000 zł netto, wdrożenie wyceniamy po diagnozie. Agenci AI, automatyzacje i integracje, efekt w złotówkach.';

export const metadata: Metadata = {
    title: { absolute: PAGE_TITLE },
    description: PAGE_DESCRIPTION,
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
    { label: 'Diagnoza procesów', value: DIAGNOSIS_PRICE },
    { label: 'Co dostajesz', value: 'wdrożony proces, nie prezentację' },
    { label: 'Kto pracuje', value: 'właściciel procesu i technolog' },
    { label: 'Pierwszy krok', value: '15 minut rozmowy' },
];

/** What the diagnosis costs today and after the change: the four numbers that make the ROI argument. */
const costParts = [
    'Czas: ile godzin miesięcznie zespół spędza na procesie i kto dokładnie go wykonuje. Godziny liczymy z wywiadu, nie z deklaracji „dużo”.',
    'Stawka: koszt godziny pracy osoby, która proces wykonuje, z narzutami. Bez tego liczba godzin nie znaczy nic.',
    'Wolumen: ile razy proces zachodzi w miesiącu i jak rośnie razem ze sprzedażą. Proces, który nie rośnie, rzadko jest wart automatyzacji.',
    'Błąd: ile kosztuje pomyłka w procesie — poprawka, zwrot, opóźniona faktura. Część oszczędności siedzi tu, nie w samych godzinach.',
];

const processSteps = [
    {
        title: 'Diagnoza procesów',
        text: 'Mapujemy procesy, które pochłaniają czas zespołu, i liczymy ich koszt: godziny × stawka × wolumen. Wynik: lista procesów z kosztem w złotówkach.',
    },
    {
        title: 'Wybór przypadków',
        text: 'Z listy wybieramy dwa albo trzy procesy o największym zwrocie. Reszta czeka w kolejce — wdrożenie wszystkiego naraz to najkrótsza droga do braku efektu.',
    },
    {
        title: 'Projekt rozwiązania',
        text: 'Ustalamy, co ma robić system, a co zostaje przy człowieku, gdzie są dane i kto odpowiada za wynik. Na tym etapie zapada decyzja o narzędziu, nie wcześniej.',
    },
    {
        title: 'Wdrożenie i integracja',
        text: 'Budujemy i wpinamy rozwiązanie w systemy, które już macie: ERP, CRM, sklep, pocztę, obieg dokumentów. Bez wymiany platformy, jeśli nie jest konieczna.',
    },
    {
        title: 'Adopcja i pomiar',
        text: 'Zespół dostaje dokumentację i szkolenie z obsługi, a Wy raport z tymi samymi liczbami, od których zaczęliśmy. Efekt jest zmierzony albo go nie ma.',
    },
];

/**
 * Where automation pays back fastest: process, who does it today, what changes after the rollout and how we
 * measure it. No client figures here: we publish only measured results, so the numbers stay out until a real
 * implementation gives us data (see the TODO in the section below).
 */
const useCases = [
    {
        title: 'Oferty i zapytania',
        process:
            'Zapytanie trafia na skrzynkę i trzeba je wycenić: zebrać dane od klienta, policzyć, przygotować ofertę, wysłać ją z kompletem załączników i przypilnować odpowiedzi.',
        today:
            'Wycena i wysyłka to praca handlowca wykonywana ręcznie, między innymi zadaniami. Czas na jedno zapytanie i liczbę zapytań w miesiącu ustalamy w diagnozie z Waszych danych.',
        after:
            'Dane z zapytania trafiają do jednego formularza, oferta powstaje z szablonu, a system pilnuje terminu odpowiedzi i podpowiada brakujące informacje.',
        measure:
            'Liczba zapytań obsłużonych w tym samym czasie pracy zespołu i odsetek zapytań z odpowiedzią w założonym terminie.',
    },
    {
        title: 'Obieg dokumentów',
        process:
            'Faktury, umowy i zamówienia przychodzą mailem i trzeba je przepisać do systemu, sprawdzić kompletność i dopilnować terminów płatności.',
        today:
            'Przepisywanie i kontrola to praca osoby od administracji, wykonywana dokument po dokumencie. Wolumen dokumentów w miesiącu i czas na jeden dokument bierzemy z diagnozy.',
        after:
            'Dokument jest odczytywany i wprowadzany automatycznie, brakujące pola wracają do nadawcy, a terminy trafiają do kalendarza z przypomnieniem.',
        measure:
            'Liczba dokumentów wprowadzonych bez ręcznej poprawki i czas od wpływu dokumentu do zaksięgowania.',
    },
    {
        title: 'Raportowanie sprzedaży',
        process:
            'Raport sprzedaży powstaje z arkuszy i eksportów z kilku systemów, składanych ręcznie w stałym cyklu.',
        today:
            'Raport przygotowuje jedna osoba, łącząc eksporty i sprawdzając, czy liczby się zgadzają. Ile godzin to zajmuje miesięcznie, pokaże diagnoza.',
        after:
            'Dane płyną z systemów do jednego raportu według stałej definicji, więc dyskusja idzie o decyzjach, a nie o tym, czy liczby są poprawne.',
        measure:
            'Czas od zamknięcia okresu do raportu i liczba poprawek po publikacji.',
    },
    {
        title: 'Obsługa e-commerce',
        process:
            'Katalog rośnie szybciej niż zespół: opisy produktów, kategoryzacja, odpowiedzi na powtarzalne pytania i obsługa zwrotów.',
        today:
            'Opisy i kategoryzację robi się ręcznie, a powtarzalne pytania odbierają czas zespołowi obsługi. Skalę katalogu i liczbę zwrotów bierzemy z Waszych danych.',
        after:
            'Opisy powstają z danych produktu według szablonu, kategoryzacja jest podpowiadana, a powtarzalne pytania obsługuje agent z eskalacją do człowieka.',
        measure:
            'Liczba produktów w katalogu na osobę i odsetek pytań obsłużonych bez udziału człowieka.',
    },
];

const limits = [
    'Nie sprzedajemy licencji. Narzędzie kupujecie na siebie, a nasza rola kończy się na tym, żeby działało i było Wasze.',
    'Nie wdrażamy AI bez zmierzonego problemu. Jeśli proces nie ma policzonego kosztu, nie ma czego automatyzować.',
    'Nie obiecujemy redukcji etatów bez pomiaru. Zwolniony czas bywa większym zyskiem niż cięcie, ale to decyzja po stronie firmy.',
    'Nie robimy „pilotażu”, który kończy się prezentacją. Wdrożenie kończy się działającym procesem albo raportem, że się nie opłaca.',
];

const security = [
    'RODO: dane osobowe w procesie są mapowane na starcie — jakie kategorie, gdzie leżą, kto ma dostęp. Automatyzacja nie omija podstaw prawnych przetwarzania.',
    'AI Act: obowiązki dostawcy modelu i obowiązki użytkownika to dwie różne rzeczy. Pokazujemy, które z nich spadają na Was i co trzeba udokumentować.',
    'Dane w UE: domyślnie rozwiązania trzymają dane w Unii. Jeśli proces tego nie wymaga, nie wysyłamy ich poza nią.',
    'Odpowiedzialność: za wynik procesu odpowiada człowiek, nie model. Ustalamy, kto zatwierdza wynik automatyzacji i co się dzieje, gdy wyjdzie błąd.',
];

const diagnosisFacts = [
    { label: 'Diagnoza procesów', value: DIAGNOSIS_PRICE },
    { label: 'Wdrożenie', value: 'wycena po diagnozie' },
    { label: 'Diagnoza przy wdrożeniu', value: 'odliczana od wyceny' },
    { label: 'Pierwszy krok', value: '15 minut rozmowy' },
];

const faqs = [
    {
        question: 'Ile kosztuje wdrożenie AI i automatyzacji?',
        answer:
            `Diagnoza procesów kosztuje ${DIAGNOSIS_PRICE} i jest odliczana od wdrożenia. Samo wdrożenie wyceniamy po diagnozie: znamy wtedy procesy, systemy i skalę, więc cena jest konkretna, a nie widełkami na wyczucie.`,
    },
    {
        question: 'Ile trwa wdrożenie?',
        answer:
            'Tempo zależy od liczby systemów i dostępności danych. Harmonogram dostajecie razem z wyceną po diagnozie, z datami, a nie z widełkami. Diagnoza jest etapem wejściowym i poprzedza każdą wycenę.',
    },
    {
        question: 'Czy musimy wymieniać systemy?',
        answer:
            'Zwykle nie. Większość automatyzacji da się wpiąć w to, co macie: ERP, CRM, sklep, arkusz, obieg dokumentów. Wymiana systemu to osobna decyzja i nie jest warunkiem startu.',
    },
    {
        question: 'Czy zespół musi umieć programować?',
        answer:
            'Nie. Wdrożenie prowadzimy my; zespół musi znać proces i powiedzieć, co dziś robi ręcznie. Po wdrożeniu dostajecie dokumentację i szkolenie z obsługi, żeby nie zależeć od nas przy każdej zmianie.',
    },
    {
        question: 'Jak zmierzymy, że się opłaciło?',
        answer:
            'Punktem odniesienia jest koszt procesu z diagnozy: godziny × stawka × wolumen. Po wdrożeniu mierzymy te same liczby w tym samym okresie i porównujemy. Jeśli oszczędność się nie pojawia, mówimy to wprost w raporcie — to też wynik.',
    },
];

const related = [
    {
        href: '/uslugi/marketing-automation',
        title: 'Marketing automation',
        description: 'Automatyzacja marketingu: lejki, segmentacja i scenariusze w SALESmanago.',
    },
    {
        href: '/uslugi/audyt-e-commerce',
        title: 'Audyt e-commerce',
        description: 'Gdy pytanie dotyczy sklepu: sprzedaż, marża, technologia i czas zespołu w jednym raporcie.',
    },
    {
        href: '/uslugi/zarzadzanie-e-commerce',
        title: 'Zarządzanie e-commerce',
        description: 'Stała współpraca: prowadzenie e-commerce z zewnątrz, wdrożenia i raportowanie.',
    },
    {
        href: '/baza-wiedzy/marketing-automation',
        title: 'Marketing automation: pojęcia',
        description: 'Podstawy pojęć, jeśli automatyzacja ma dotyczyć komunikacji i bazy klientów.',
    },
];

export default function AiIAutomatyzacjaPage() {
    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Strona główna', url: SITE_URL },
        { name: 'Usługi', url: `${SITE_URL}/uslugi` },
        { name: SERVICE_NAME, url: canonicalUrl },
    ]);
    const serviceSchema = {
        ...buildServiceSchema({
            name: SERVICE_NAME,
            description:
                'Wdrożenie AI i automatyzacji w firmach: od procesu i jego kosztu do działającego wdrożenia. Diagnoza procesów za stałą cenę, wdrożenie wyceniane po diagnozie.',
            url: canonicalUrl,
            serviceType: 'Wdrożenie AI i automatyzacji',
        }),
        // The one published number: the entry diagnosis. The implementation is quoted after it.
        offers: {
            '@type': 'Offer',
            name: 'Diagnoza procesów',
            price: '3000',
            priceCurrency: 'PLN',
            url: canonicalUrl,
        },
    };
    const faqSchema = buildFaqSchema(faqs);

    return (
        <main className="min-h-screen bg-white">
            <SchemaScript schema={breadcrumbSchema} />
            <SchemaScript schema={serviceSchema} />
            <SchemaScript schema={faqSchema} />

            <PageHero
                eyebrow="Wdrożenie AI i automatyzacji"
                title={<>Wdrożenie AI i automatyzacji: od procesu do <span style={{ color: 'var(--accent)' }}>narzędzia.</span></>}
                description="Zaczynamy od procesu i jego kosztu. Narzędzie wybieramy na końcu — i tylko wtedy, gdy zwraca się w mierzalnym czasie."
                cta={{ label: 'Pierwsza rozmowa 15 minut', href: '/kontakt' }}
                ctaSecondary={{ label: 'Ile to kosztuje', href: '#cena' }}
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

            <Section border={false}>
                <div className="flex flex-col gap-5" style={proseStyle}>
                    <p className="ct-body">
                        Wdrożenie AI i automatyzacji w firmie zaczyna się od diagnozy procesów, nie od wyboru modelu ani platformy. W diagnozie liczymy, ile firmę kosztuje dziś praca, którą da się skrócić — i dopiero na tej podstawie decydujemy, co wdrażać i w jakiej kolejności.
                    </p>
                    <p className="ct-body">
                        Diagnoza procesów kosztuje {DIAGNOSIS_PRICE} i jest odliczana od wdrożenia. Samo wdrożenie wyceniamy po diagnozie, kiedy znamy procesy, systemy i skalę. Na stronie nie ma widełek „od”, bo przy zmiennym zakresie byłyby liczbą bez znaczenia.
                    </p>
                </div>
            </Section>

            <Section eyebrow="Metoda" title="Jak liczymy zwrot z wdrożenia AI w firmie">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col gap-5" style={proseStyle}>
                        <p className="ct-body">
                            Koszt procesu to cztery liczby: czas, stawka, wolumen i koszt błędu. Dopiero z nich powstaje kwota, którą proces zjada co miesiąc — i punkt odniesienia dla pomiaru po wdrożeniu.
                        </p>
                        <p className="ct-body">
                            Ten sam rachunek decyduje, czego nie wdrażamy. Proces, który zachodzi raz na kwartał albo ma niepoliczalny koszt, zostaje w kolejce, nawet jeśli brzmi nowocześnie.
                        </p>
                    </div>
                    <BulletColumns items={costParts} />
                </div>
            </Section>

            <Section eyebrow="Krok po kroku" title="Pięć kroków od procesu do wdrożenia">
                <p className="ct-body" style={{ maxWidth: 860 }}>
                    Każdy krok kończy się ustaleniem, które można sprawdzić: listą procesów z kosztem, wyborem przypadków, projektem, działającym wdrożeniem i pomiarem.
                </p>
                <div className="mt-8">
                    <NumberedGrid cols={5} items={processSteps} />
                </div>
            </Section>

            <Section id="zakres" tint eyebrow="Gdzie się zwraca" title="Cztery procesy, od których najczęściej zaczynamy">
                <div className="ct-grid-lines grid-cols-1 md:grid-cols-2" style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                    {useCases.map((item, i) => (
                        <div key={item.title} className="flex flex-col gap-4" style={{ padding: 28 }}>
                            <span className="ct-mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--muted)' }}>
                                {String(i + 1).padStart(2, '0')}
                            </span>
                            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 500, lineHeight: 1.3 }}>{item.title}</h3>
                            {[
                                ['Proces', item.process],
                                ['Dziś', item.today],
                                ['Po wdrożeniu', item.after],
                                ['Jak mierzymy', item.measure],
                            ].map(([label, text]) => (
                                <div key={label} className="flex flex-col gap-1">
                                    <span className="ct-meta">{label}</span>
                                    <p className="ct-body" style={{ margin: 0 }}>{text}</p>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
                <div className="mt-8">
                    <p className="ct-body" style={{ maxWidth: 860 }}>
                        {/* TODO: liczby z realnych wdrożeń (czas dziś, wolumen, oszczędność w zł/mies.) — nie publikujemy liczb niezmierzonych; dane do uzupełnienia po pierwszym realnym wdrożeniu. */}
                        Kolejność wynika z kosztu procesu, nie z branży. Dlatego diagnoza jest wspólna dla firmy usługowej, producenta i sklepu — zmienia się tylko lista procesów.
                    </p>
                </div>
            </Section>

            <Section title="Czego nie robimy">
                <BulletColumns items={limits} />
            </Section>

            <Section title="Bezpieczeństwo i zgodność">
                <div className="flex flex-col gap-8">
                    <p className="ct-body" style={{ maxWidth: 860 }}>
                        Automatyzacja nie zwalnia z RODO ani z AI Act. Zanim proces ruszy, wiadomo, jakie dane przetwarza, gdzie leżą i kto odpowiada za wynik.
                    </p>
                    <BulletColumns items={security} />
                </div>
            </Section>

            <Section id="cena" eyebrow="Cennik" title="Ile kosztuje wdrożenie AI i automatyzacji?">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col gap-5" style={proseStyle}>
                        <p className="ct-body">
                            Diagnoza procesów kosztuje {DIAGNOSIS_PRICE}. To stała cena za etap, w którym powstaje lista procesów z kosztem i kolejność wdrożeń. Kwota diagnozy jest odliczana od wdrożenia.
                        </p>
                        <p className="ct-body">
                            Wdrożenie wyceniamy po diagnozie: znamy wtedy procesy, systemy i skalę, więc wycena ma zakres i daty. Nie sprzedajemy abonamentu na narzędzie i nie pobieramy opłat za licencje — licencje kupujecie na siebie.
                        </p>
                    </div>
                    <div className="ct-grid-lines grid-cols-2 md:grid-cols-4" style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                        {diagnosisFacts.map(({ label, value }) => (
                            <div key={label} className="flex flex-col gap-2" style={{ padding: '20px 22px' }}>
                                <span className="ct-meta">{label}</span>
                                <span style={{ fontSize: 17, fontWeight: 500, lineHeight: 1.4 }}>{value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </Section>

            <Section>
                <SplitLayout eyebrow="Czym się to różni od szkolenia" title="Szukacie efektu w procesie, nie kolejnej prezentacji o AI">
                    <p className="ct-body">
                        Szkolenie kończy się wiedzą, wdrożenie — działającym procesem i pomiarem. Jeśli w firmie nie ma jeszcze policzonego kosztu pracy, którą chcecie oddać systemowi, ta usługa zaczyna się od tego rachunku. Marketing automation, czyli automatyzacja komunikacji i lejków, prowadzimy osobno:{' '}
                        <Link href="/uslugi/marketing-automation" style={linkStyle}>marketing automation</Link>.
                    </p>
                </SplitLayout>
            </Section>

            <Section tint eyebrow="FAQ" title="Pytania o wdrożenie AI i automatyzacji" maxWidth={1100}>
                <FAQAccordion items={faqs} />
            </Section>

            <Section eyebrow="Powiązane usługi" title="Gdzie szukać dalej" maxWidth={1100}>
                <RelatedLinks links={related} eyebrow="Powiązane" heading="Zobacz, co jeszcze robimy w tym obszarze" ariaLabel="Powiązane usługi" />
            </Section>

            <CTASection
                title="Pierwsza rozmowa trwa 15 minut i jest bez zobowiązań"
                description="Ustalamy na niej, które procesy mają policzalny koszt i czy diagnoza jest w tym momencie potrzebna."
                cta={{ label: 'Pierwsza rozmowa 15 minut', href: '/kontakt' }}
            />
        </main>
    );
}
