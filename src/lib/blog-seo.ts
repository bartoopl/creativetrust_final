/**
 * The audit-price comparison on `/blog/ile-kosztuje-audyt-e-commerce`, and the
 * `ItemList` JSON-LD built from it. One source for both: the table the reader sees
 * and the schema a crawler reads cannot drift apart.
 *
 * Every row is a provider's own published entry price (net), read from its pricing
 * page on {@link PRICE_CHECK_DATE} for the SEO brief of 2026-12-09. Nothing here is
 * estimated; a price without a source does not belong in the list.
 */
export type AuditPriceRow = {
    /** Provider name as printed in the table. */
    provider: string;
    /** What the provider's own page says the offer covers. */
    scope: string;
    /** The price exactly as the provider publishes it, "od" (from) kept. */
    price: string;
    /** A single published price; absent for "from" and range offers. */
    amount?: number;
    /** The lowest published price of a "from" or range offer. */
    lowPrice?: number;
    /** The provider page the price was read from. */
    url: string;
};

/** ISO date every price below was checked on. */
export const PRICE_CHECK_DATE = '2026-12-09';

/** The same date as the table header and the article print it. */
export const PRICE_CHECK_LABEL = '9 grudnia 2026';

/** Sorted by entry price, so the table reads as the range the lead describes. */
export const AUDIT_PRICE_ROWS: readonly AuditPriceRow[] = [
    {
        provider: 'E2G',
        scope: 'Audyt e-commerce i marketplace: ekspresowy, standard, kompleksowy',
        price: 'od 800 zł (ekspresowy), od 1 800 zł (standard), od 3 500 zł (kompleksowy)',
        lowPrice: 800,
        url: 'https://e2g.pl/audyty-e-commerce-i-marketplace-analiza-i-rekomendacje',
    },
    {
        provider: 'Synapsite',
        scope: 'Audyt UX i konwersji sklepu (koszyk, checkout, powroty); audyt SEO osobno 790 zł',
        price: '1 290 zł',
        amount: 1290,
        url: 'https://synapsite.pl/uslugi/audyt-sklepu-ecommerce',
    },
    {
        provider: 'Endora',
        scope: 'SEO, UX i ścieżka zakupowa, technologia, procesy, bezpieczeństwo',
        price: 'od 2 000 zł',
        lowPrice: 2000,
        url: 'https://endora.pl/uslugi/audyt-e-commerce',
    },
    {
        provider: 'CreativeTrust',
        scope: 'Sprzedaż i oferta, marża, technologia i dane, operacje; raport i roadmapa w 5–7 dni',
        price: '3 000 zł',
        amount: 3000,
        url: 'https://www.creativetrust.pl/uslugi/audyt-e-commerce',
    },
    {
        provider: 'JustIdea',
        scope: 'Audyt UX sklepu, ok. 10 dni roboczych',
        price: '3 500 zł',
        amount: 3500,
        url: 'https://justidea.agency/pl/uslugi/sklepy-internetowe/audyt-ux-sklepu-internetowego',
    },
    {
        provider: 'Podrez',
        scope: 'Audyt SEO: standard, z konsultacją, rozszerzony — od 3 900 zł do 16 900 zł',
        price: 'od 3 900 zł',
        lowPrice: 3900,
        url: 'https://podrez.pl/audyt-seo',
    },
    {
        provider: 'Webmetric',
        scope: 'Audyt e-commerce',
        price: '3 960 zł',
        amount: 3960,
        url: 'https://webmetric.com/cennik',
    },
    {
        provider: 'Strategic Mind',
        scope: 'Audyt sprzedaży online: lejek, marketing, UX, koszyk, retencja',
        price: '5 720–14 400 zł',
        lowPrice: 5720,
        url: 'https://strategicmind.pl/audyt-ecommerce',
    },
    {
        provider: 'Psychologia w Marketingu',
        scope: 'Analiza sklepu do 10 produktów',
        price: 'od 8 900 zł',
        lowPrice: 8900,
        url: 'https://psychologiawmarketingu.pl/audyt-e-commerce',
    },
    {
        provider: 'Psychologia w Marketingu',
        scope: 'Analiza sklepu powyżej 10 produktów',
        price: 'od 14 900 zł',
        lowPrice: 14900,
        url: 'https://psychologiawmarketingu.pl/audyt-e-commerce',
    },
];

/** The published fee the comparison is written around. */
export const OWN_AUDIT_PRICE = 3000;

export type AuditPriceStats = {
    /** One entry price per provider, ascending. */
    starting: number[];
    median: number;
    /** Lowest and highest entry price in the table, across all rows. */
    lowest: number;
    highest: number;
    /** CreativeTrust's published fee. */
    ours: number;
    /** Negative when the fee sits below the median. */
    belowMedian: number;
    /** Rounded percentage of the fee against the median, e.g. -14. */
    belowMedianPercent: number;
};

/**
 * Entry prices, one per provider (the "from" price when the offer has a range), so a
 * provider with two rows counts once — exactly as the median printed in the article.
 */
export function auditPriceStats(rows: readonly AuditPriceRow[] = AUDIT_PRICE_ROWS): AuditPriceStats {
    const perProvider = new Map<string, number>();
    for (const row of rows) {
        const value = row.amount ?? row.lowPrice;
        if (value === undefined) continue;
        const current = perProvider.get(row.provider);
        if (current === undefined || value < current) perProvider.set(row.provider, value);
    }

    const starting = [...perProvider.values()].sort((a, b) => a - b);
    const middle = Math.floor(starting.length / 2);
    const median =
        starting.length % 2 === 0 ? Math.round((starting[middle - 1] + starting[middle]) / 2) : starting[middle];
    const entries = rows.map((row) => row.amount ?? row.lowPrice).filter((value): value is number => value !== undefined);

    return {
        starting,
        median,
        lowest: Math.min(...entries),
        highest: Math.max(...entries),
        ours: perProvider.get('CreativeTrust') ?? OWN_AUDIT_PRICE,
        belowMedian: (perProvider.get('CreativeTrust') ?? OWN_AUDIT_PRICE) - median,
        belowMedianPercent: Math.round((((perProvider.get('CreativeTrust') ?? OWN_AUDIT_PRICE) - median) / median) * 100),
    };
}

/** The `ItemList` emitted next to the article's `BlogPosting`. */
export const auditPriceItemList: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Ceny audytu e-commerce w Polsce — ceny wejściowe, netto, sprawdzone ${PRICE_CHECK_LABEL}`,
    numberOfItems: AUDIT_PRICE_ROWS.length,
    itemListElement: AUDIT_PRICE_ROWS.map((row, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
            '@type': 'Offer',
            name: `${row.provider}: ${row.scope}`,
            url: row.url,
            ...(row.amount !== undefined
                ? { price: row.amount, priceCurrency: 'PLN' }
                : {
                      priceSpecification: {
                          '@type': 'PriceSpecification',
                          priceCurrency: 'PLN',
                          lowPrice: row.lowPrice,
                      },
                  }),
        },
    })),
};

export type SeoLink = {
    href: string;
    title: string;
    description: string;
};

type HeadingFix = {
    /** Heading text as stored in Sanity. Once an editor changes it, the fix stops applying. */
    from: string;
    to: string;
    style?: 'h2' | 'h3' | 'h4';
};

/** Text with optional links: `['Zobacz ', { text: 'cennik', href: '/cennik' }, '.']`. */
type RichText = string | Array<string | { text: string; href: string }>;

/** Content authored in code, turned into Portable Text by `toPortableText`. */
type AuthoredTable = { head: RichText[]; rows: RichText[][] };
type AuthoredBlock =
    | { h2: string }
    | { h3: string }
    | { p: RichText }
    | { bullet: RichText }
    | { number: RichText }
    | { table: AuthoredTable };

type SectionFix = {
    /** Replaces this Sanity heading and everything up to the next heading of the same or higher rank. */
    replace?: string;
    /** Inserts the blocks right before the heading with this Sanity text. */
    beforeHeading?: string;
    blocks: AuthoredBlock[];
};

type ParagraphFix = {
    /** Paragraph text as stored in Sanity. Once an editor changes it, the fix stops applying. */
    from: string;
    /** The replacement paragraph; a rich value can carry a link (`['… ', { text: 'anchor', href: '…' }]`). */
    to: RichText;
};

export type FaqItem = {
    question: string;
    answer: string;
};

type FaqSection = {
    heading: string;
    /** The section goes right before the heading with this Sanity text, or at the end when it is gone. */
    beforeHeading?: string;
    items: FaqItem[];
};

type BlogSeoConfig = {
    /** Rendered as is, without the site-wide `| CreativeTrust` suffix. */
    title?: string;
    description?: string;
    links: SeoLink[];
    /** H1, when it differs from the Sanity title. */
    heading?: string;
    headings?: HeadingFix[];
    /**
     * Applied to the Sanity content, matched on its current heading text: once an editor
     * renames the heading, the fix stops applying. An insert whose link already exists
     * in Sanity is skipped, so it never doubles.
     */
    sections?: SectionFix[];
    /** Replaces the whole Sanity body; `headings`, `sections`, `paragraphs` and `faq` are then ignored. */
    body?: AuthoredBlock[];
    paragraphs?: ParagraphFix[];
    /** Rendered as H2 + H3 questions and emitted as FAQPage JSON-LD. */
    faq?: FaqSection;
    /**
     * ISO date of this overlay's change. Without it the header date and the
     * `dateModified` in JSON-LD come from the CMS `_updatedAt`, which does not
     * move when only the overlay changes the page.
     */
    dateModified?: string;
    /** Extra JSON-LD emitted with the post, e.g. the audit-price `ItemList`. */
    extraSchemas?: Array<Record<string, unknown>>;
};

type PortableBlock = {
    _type: string;
    _key?: string;
    style?: string;
    children?: Array<{ _key?: string; text?: string; [key: string]: unknown }>;
    markDefs?: Array<{ href?: string; [key: string]: unknown }>;
    [key: string]: unknown;
};

type BlogPostFields = {
    title?: string;
    seoTitle?: string | null;
    seoDescription?: string | null;
    content?: PortableBlock[] | null;
};

/**
 * The audit-price table on `/blog/ile-kosztuje-audyt-e-commerce`. Rows, numbers and
 * the schema come from `audit-prices.ts`, so the prose cannot quote a median the
 * table does not show.
 */
/** 3500 → "3 500": Polish grouping with a plain space, independent of the ICU build. */
const pl = (value: number): string => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** -14 → "−14%": the typographic minus the article uses, not a hyphen. */
const signedPercent = (value: number): string => `${value < 0 ? '−' : ''}${Math.abs(value)}%`;

const auditPriceSection = (): AuthoredBlock[] => {
    const stats = auditPriceStats();
    const source = (url: string) => [{ text: url.replace(/^https?:\/\/(www\.)?/, ''), href: url }];

    return [
        { h2: 'Ile kosztuje audyt e-commerce w 2026 roku?' },
        {
            p: 'Widełki na rynku są szerokie, bo „audyt e-commerce” oznacza dziś trzy różne usługi: przegląd techniczny sklepu, audyt SEO katalogu i audyt biznesowy obejmujący marżę oraz operacje. Cena zależy od tego, którą z nich kupujesz.',
        },
        { p: `Ceny sprawdzone ${PRICE_CHECK_LABEL}, netto (wariant wejściowy u każdego dostawcy):` },
        {
            table: {
                head: ['Wykonawca', 'Zakres według opisu dostawcy', 'Cena netto (wejściowa)', 'Źródło'],
                rows: AUDIT_PRICE_ROWS.map((row) => [row.provider, row.scope, row.price, source(row.url)]),
            },
        },
        {
            p: 'To nie jest ranking. To punkty odniesienia, żebyś wiedział, gdzie w widełkach stoi oferta, którą dostałeś. Kwoty dotyczą różnych zakresów, więc porównywanie ich wprost jest błędem, do którego wrócę niżej.',
        },
        {
            p: `Mediana cen wejściowych to ${pl(stats.median)} zł. Nasze ${pl(stats.ours)} zł leży ${pl(Math.abs(stats.belowMedian))} zł poniżej mediany (${signedPercent(stats.belowMedianPercent)}). Rozstęp: od ${pl(stats.lowest)} zł do ${pl(stats.highest)} zł wejściowo, a pełne widełki rynkowe sięgają 16 900 zł.`,
        },
        {
            p: 'Nasza cena to 3 000 zł netto za audyt czterech obszarów: sprzedaży i oferty, marży, technologii i danych oraz operacji. Bez dopłat za liczbę pytań i bez rozliczania godzin. Kwota jest odliczana w pierwszym miesiącu stałej współpracy, jeśli ją podejmiesz.',
        },
    ];
};

/** First paragraph of the SEO checklist post as stored in Payload (12.12.2026). */
const SEO_CHECKLIST_INTRO =
    'Audyt SEO sklepu internetowego obejmuje indeksację katalogu, jakość adresów z filtrów i sortowania, dane strukturalne produktów, linkowanie wewnętrzne i wydajność szablonów. Nie da się go zrobić z perspektywy jednej strony, bo sklep to tysiące adresów generowanych przez system.';

/** First paragraph of the UX checklist post as stored in Payload (12.12.2026). */
const UX_CHECKLIST_INTRO =
    'Audyt UX sklepu internetowego sprawdza, czy klient przechodzi drogę od wejścia do potwierdzenia zamówienia bez zgadywania i bez cofania. Obejmuje wyszukiwanie, kategorie, kartę produktu, koszyk, checkout, formularze i komunikaty błędów.';

const blogSeoConfig: Record<string, BlogSeoConfig> = {
    'audyt-konta-google-ads-checklista': {
        // Keep the number in sync with the bullets of the checklist section (enforced by a test).
        title: 'Audyt Google Ads: checklista 30 punktów krok po kroku (2026) | CreativeTrust',
        description:
            'Darmowa checklista audytu konta Google Ads: konwersje i tracking, struktura kampanii, wyszukiwane hasła, budżet i landing page. Sprawdź, gdzie ucieka budżet.',
        links: [
            {
                href: '/uslugi/audyt-google-ads',
                title: 'Audyt Google Ads',
                description: 'Sprawdzamy konto i kampanie: konwersje, strukturę, budżet i landing page. Raport z priorytetami w 5-7 dni.',
            },
        ],
        heading: 'Audyt Google Ads: checklista, która pokazuje, gdzie ucieka budżet',
        sections: [
            {
                replace: 'Jak podejść do tematu krok po kroku?',
                blocks: [
                    { h2: 'Checklista audytu Google Ads: 30 punktów w 5 obszarach' },
                    {
                        p: 'Przejdź obszary w tej kolejności: najpierw dane, potem struktura, a dopiero na końcu skalowanie. Jeśli tracking jest błędny, każda kolejna rekomendacja opiera się na złych liczbach. Przy każdym punkcie zanotuj stan – OK, do poprawy albo krytyczne – żeby na końcu ułożyć priorytety według wpływu na wynik.',
                    },
                    { h3: 'Audyt konwersji i trackingu' },
                    {
                        p: 'To fundament audytu: sprawdzasz, czy algorytm Google Ads uczy się na zdarzeniach, które mają wartość dla biznesu.',
                    },
                    { bullet: 'konwersje primary to tylko zdarzenia biznesowe (lead, zakup), a mikrokonwersje są ustawione jako secondary' },
                    { bullet: 'żadna konwersja nie jest liczona podwójnie, np. przez tag Google Ads i import z GA4 tego samego zdarzenia' },
                    { bullet: 'tag działa na wszystkich formularzach i stronach podziękowania, także po ostatnich zmianach w GTM' },
                    { bullet: 'Consent Mode v2 jest wdrożony, a konwersje rozszerzone są włączone' },
                    { bullet: 'wartości konwersji odpowiadają realnej wartości zamówienia lub leada' },
                    { bullet: 'liczba konwersji w Google Ads, GA4 i CRM różni się w zakresie, który umiesz wyjaśnić' },
                    { h3: 'Struktura konta i kampanii' },
                    { p: 'Struktura powinna odzwierciedlać intencje klientów i marże, a nie historię konta.' },
                    { bullet: 'kampanie są podzielone według intencji: brand, produkty lub usługi, konkurencja, remarketing' },
                    { bullet: 'ruch brandowy jest oddzielony od pozyskiwania nowych klientów, także w Performance Max' },
                    { bullet: 'grupy reklam mają spójne tematycznie słowa kluczowe zamiast kilkudziesięciu luźnych fraz' },
                    { bullet: 'kierowanie na lokalizację obejmuje osoby przebywające w danym obszarze, a nie tylko nim zainteresowane' },
                    { bullet: 'kampanie w sieci wyszukiwania nie mają włączonej sieci reklamowej bez świadomej decyzji' },
                    { bullet: 'kampanie nie konkurują ze sobą o te same zapytania' },
                    { h3: 'Słowa kluczowe i wyszukiwane hasła' },
                    {
                        p: 'Raport wyszukiwanych haseł pokazuje, za co naprawdę płacisz. Często są to zupełnie inne zapytania niż słowa kluczowe na koncie.',
                    },
                    { bullet: 'wyszukiwane hasła z ostatnich 30–90 dni są przejrzane pod kątem przypadkowych zapytań' },
                    { bullet: 'listy wykluczających słów kluczowych są aktualne i przypisane do właściwych kampanii' },
                    { bullet: 'dopasowanie przybliżone działa tylko tam, gdzie są inteligentne stawki i poprawne konwersje' },
                    { bullet: 'frazy informacyjne, rekrutacyjne i „za darmo” nie zabierają budżetu frazom zakupowym' },
                    { bullet: 'słowa bez wyświetleń lub z niskim wynikiem jakości mają decyzję: poprawić, przenieść albo usunąć' },
                    { bullet: 'zapytania, które konwertują, mają własne słowa kluczowe i dopasowaną reklamę' },
                    { h3: 'Budżet i stawki' },
                    {
                        p: 'W tym obszarze widać, gdzie ucieka budżet: które kampanie są ograniczone, a które wydają pieniądze bez wyniku.',
                    },
                    { bullet: 'budżet jest rozłożony według rentowności kampanii, a nie po równo' },
                    { bullet: 'kampanie z dobrym wynikiem nie tracą wyświetleń z powodu budżetu' },
                    { bullet: 'strategia ustalania stawek pasuje do liczby konwersji – docelowy CPA lub ROAS potrzebuje stabilnych danych' },
                    { bullet: 'cele CPA i ROAS wynikają z marży i wartości klienta, a nie są ustawione „na oko”' },
                    { bullet: 'harmonogram reklam i wykluczenia urządzeń wynikają z danych o konwersjach, a nie z przyzwyczajeń' },
                    { bullet: 'duże zmiany budżetów i celów nie przerywają co kilka dni okresu nauki strategii' },
                    { h3: 'Reklamy i landing page' },
                    { p: 'Nawet dobrze kierowany ruch nie skonwertuje, jeśli reklama obiecuje co innego niż strona docelowa.' },
                    { bullet: 'każda grupa reklam ma elastyczną reklamę w wyszukiwarce ze skutecznością co najmniej „Dobra”' },
                    { bullet: 'nagłówki zawierają frazę z zapytania i konkretną korzyść zamiast ogólników' },
                    { bullet: 'komponenty – linki do podstron, objaśnienia, rozszerzenia informacji – są uzupełnione i aktualne' },
                    { bullet: 'landing page odpowiada obietnicy reklamy i intencji zapytania' },
                    { bullet: 'strona szybko ładuje się na telefonie i przechodzi Core Web Vitals' },
                    { bullet: 'formularz działa na telefonie, nie ma zbędnych pól, a jego wysłanie rejestruje konwersję' },
                ],
            },
            {
                beforeHeading: 'Polecane kolejne kroki',
                blocks: [
                    { h2: 'Ile trwa i ile kosztuje audyt Google Ads?' },
                    {
                        p: 'Czas i cena audytu zależą od wielkości konta: liczby kampanii, typów konwersji i tego, czy w grę wchodzą Performance Max, Merchant Center i remarketing. Przegląd kilku kampanii w sieci wyszukiwania to inna praca niż audyt rozbudowanego e-commerce, dlatego wycena powinna wynikać z zakresu, a nie ze stałego cennika. Najwięcej czasu zajmuje zwykle weryfikacja trackingu, bo wymaga porównania danych z Google Ads, GA4 i CRM.',
                    },
                    {
                        p: [
                            'Co wpływa na cenę i kiedy audyt się zwraca, opisujemy w artykule ',
                            { text: 'ile kosztuje audyt Google Ads', href: '/blog/ile-kosztuje-audyt-google-ads' },
                            '.',
                        ],
                    },
                ],
            },
            // Core link (2026-11-16): the audit checklist brings traffic from ad-cost
            // queries, so it passes value to the e-commerce audit inside the content.
            {
                beforeHeading: 'Polecane kolejne kroki',
                blocks: [
                    {
                        p: [
                            'Jeśli kampanie działają, a sprzedaż stoi, problem często leży po stronie sklepu: ',
                            { text: 'audyt e-commerce', href: '/uslugi/audyt-e-commerce' },
                            ' pokazuje, na którym kroku klienci odpadają i co naprawić najpierw.',
                        ],
                    },
                ],
            },
        ],
    },
    'ile-kosztuje-audyt-google-ads': {
        links: [],
        sections: [
            {
                beforeHeading: 'Ile może kosztować audyt',
                blocks: [
                    {
                        p: [
                            'Wszystkie te obszary punkt po punkcie rozpisuje nasza ',
                            { text: 'checklista audytu Google Ads', href: '/blog/audyt-konta-google-ads-checklista' },
                            ': 30 rzeczy do sprawdzenia, zanim zlecisz audyt albo zrobisz go samodzielnie.',
                        ],
                    },
                ],
            },
        ],
    },
    // WEW-18: the page for „co to jest ssl”. /baza-wiedzy/ssl is the short glossary entry and links here.
    'ssl-co-to-jest-i-czy-jest-potrzebne-4-powody-dla-ktorych-powinienes-go-wlaczyc': {
        title: 'Co to jest SSL? Jak działa certyfikat SSL i czy jest potrzebny | CreativeTrust',
        description:
            'SSL to certyfikat szyfrujący połączenie ze stroną (kłódka i https). Wyjaśniamy prosto, jak działa, jakie są rodzaje SSL i jak wpływa na SEO.',
        links: [],
        dateModified: '2026-12-12',
        // The article is the answer to „co to jest ssl”, so it also carries the term (AEO).
        extraSchemas: [
            {
                '@context': 'https://schema.org',
                '@type': 'DefinedTerm',
                name: 'SSL (Secure Sockets Layer)',
                description:
                    'SSL to protokół i certyfikat szyfrujący połączenie między przeglądarką a serwerem; dziś jego rolę pełni następca, TLS, a strona z certyfikatem ma adres https://.',
                url: 'https://www.creativetrust.pl/blog/ssl-co-to-jest-i-czy-jest-potrzebne-4-powody-dla-ktorych-powinienes-go-wlaczyc',
                inDefinedTermSet: 'https://www.creativetrust.pl/baza-wiedzy',
                sameAs: ['https://pl.wikipedia.org/wiki/Transport_Layer_Security'],
            },
        ],
        heading: 'Co to jest SSL i czy jest potrzebny? 4 powody, by go włączyć',
        body: [
            {
                p: 'SSL to certyfikat szyfrujący połączenie między przeglądarką a stroną internetową – dzięki niemu adres zaczyna się od https, a w pasku przeglądarki widać kłódkę. Szyfrowanie chroni hasła, dane z formularzy i płatności przed przechwyceniem. Certyfikat potwierdza też, że łączysz się z prawdziwą stroną, a nie z podróbką.',
            },
            {
                p: [
                    'Poniżej wyjaśniamy prosto, jak działa SSL, jakie są rodzaje certyfikatów, jak SSL wpływa na SEO i dlaczego warto go włączyć. Krótką definicję znajdziesz też w słowniku: ',
                    { text: 'SSL w bazie wiedzy', href: '/baza-wiedzy/ssl' },
                    '.',
                ],
            },

            { h2: 'Co to jest SSL?' },
            {
                p: 'SSL (Secure Sockets Layer) to protokół kryptograficzny, który zabezpiecza transmisję danych między serwerem a klientem, na przykład przeglądarką internetową. Odpowiada za trzy rzeczy: poufność (nikt postronny nie odczyta danych), integralność (nikt nie zmieni ich po drodze) i autentyczność (łączysz się z właściwym serwerem).',
            },
            {
                p: [
                    'Pierwotny protokół SSL od lat zastępuje jego następca, TLS (Transport Layer Security), a wszystkie wersje SSL są dziś uznane za niebezpieczne i wyłączone w przeglądarkach. Aktualną wersję, TLS 1.3, opisuje specyfikacja ',
                    { text: 'RFC 8446', href: 'https://datatracker.ietf.org/doc/html/rfc8446' },
                    '. Nazwa jednak została: „certyfikat SSL” to w praktyce certyfikat używany przez TLS. Na stronie widać go jako https:// na początku adresu.',
                ],
            },

            { h2: 'Jak działa SSL?' },
            {
                p: 'Gdy otwierasz stronę przez HTTPS, przeglądarka i serwer najpierw uzgadniają bezpieczne połączenie (tzw. SSL/TLS handshake):',
            },
            { number: 'Przeglądarka łączy się z serwerem i podaje, jakie metody szyfrowania obsługuje.' },
            { number: 'Serwer odsyła swój certyfikat SSL z kluczem publicznym.' },
            {
                number: 'Przeglądarka sprawdza, czy certyfikat jest ważny, wystawiony dla tej domeny i podpisany przez zaufany urząd certyfikacji (CA).',
            },
            { number: 'Obie strony ustalają wspólny klucz sesji, którym szyfrują dalszą komunikację.' },
            {
                p: 'Przy uzgadnianiu połączenia używana jest kryptografia asymetryczna, czyli para kluczy: publiczny, dostępny dla każdego, i prywatny, który nigdy nie opuszcza serwera. Same dane szyfrowane są już szybszym szyfrowaniem symetrycznym, kluczem sesji. Nawet jeśli ktoś przechwyci taki ruch, na przykład w publicznej sieci Wi-Fi, zobaczy tylko nieczytelny ciąg znaków.',
            },

            { h2: 'Rodzaje certyfikatów SSL (DV, OV, EV)' },
            {
                p: 'Certyfikaty wydają urzędy certyfikacji (Certificate Authority, CA). Każdy rodzaj szyfruje tak samo – różnią się tym, co CA sprawdza przed wydaniem certyfikatu:',
            },
            {
                bullet: 'DV (Domain Validation) – potwierdza tylko, że kontrolujesz domenę. Wydawany automatycznie w kilka minut, często za darmo (np. Let’s Encrypt). Wystarcza większości stron firmowych i blogów.',
            },
            {
                bullet: 'OV (Organization Validation) – urząd certyfikacji sprawdza też, że firma istnieje, a jej dane trafiają do certyfikatu. Dobry wybór, gdy chcesz pokazać, kto stoi za stroną.',
            },
            {
                bullet: 'EV (Extended Validation) – najdokładniejsza weryfikacja firmy. Przeglądarki już go nie wyróżniają w pasku adresu, więc jego przewaga nad OV jest dziś głównie formalna.',
            },
            {
                p: 'Niezależnie od poziomu weryfikacji certyfikat może obejmować jedną domenę, domenę ze wszystkimi subdomenami (wildcard, np. *.firma.pl) albo kilka różnych domen (multi-domain). Każdy ma ograniczony czas ważności i trzeba go odnawiać – najlepiej automatycznie.',
            },

            {
                p: 'Najważniejsze różnice między rodzajami certyfikatów zebraliśmy w tabeli:',
            },
            {
                table: {
                    head: ['Cecha', 'DV (Domain Validation)', 'OV (Organization Validation)', 'EV (Extended Validation)'],
                    rows: [
                        ['Co sprawdza urząd certyfikacji', 'Kontrolę nad domeną', 'Domenę i istnienie firmy', 'Domenę oraz szczegółowo dane i status firmy'],
                        ['Czas wydania', 'Zwykle kilka minut, automatycznie', 'Dłużej – wymaga weryfikacji firmy', 'Najdłużej – wymaga dokumentów i szczegółowej weryfikacji'],
                        ['Dane firmy w certyfikacie', 'Nie', 'Tak', 'Tak'],
                        ['Poziom szyfrowania', 'Taki sam jak OV i EV', 'Taki sam jak DV i EV', 'Taki sam jak DV i OV'],
                        ['Koszt', 'Często bezpłatny', 'Płatny', 'Płatny'],
                        ['Dla kogo', 'Blogi, strony firmowe, większość sklepów', 'Firmy, które chcą pokazać, kto stoi za stroną', 'Organizacje z wymogami formalnymi, np. finansowe'],
                    ],
                },
            },
            {
                p: [
                    'Certyfikat zawsze wystawia się dla konkretnej ',
                    { text: 'domeny', href: '/baza-wiedzy/domena' },
                    ', dlatego przy zmianie adresu strony albo dodaniu subdomeny (np. sklep.firma.pl) trzeba sprawdzić, czy obecny certyfikat ją obejmuje.',
                ],
            },

            { h2: 'Darmowy czy płatny certyfikat SSL?' },
            {
                p: 'Dla większości stron wystarczy darmowy certyfikat DV. Szyfruje połączenie dokładnie tak samo jak płatny, przeglądarki ufają mu w ten sam sposób, a hosting zwykle odnawia go automatycznie. Różnica między darmowym a płatnym certyfikatem nie dotyczy bezpieczeństwa transmisji, tylko zakresu weryfikacji, wsparcia i dodatkowych usług dostawcy.',
            },
            { p: 'Po płatny certyfikat warto sięgnąć, gdy:' },
            { bullet: 'chcesz, żeby w szczegółach certyfikatu widniała nazwa firmy (OV lub EV),' },
            { bullet: 'wymaga tego regulamin partnera, operatora płatności albo wewnętrzna polityka bezpieczeństwa,' },
            { bullet: 'hosting nie obsługuje darmowych certyfikatów lub ich automatycznego odnawiania,' },
            { bullet: 'potrzebujesz wsparcia dostawcy przy instalacji na kilku serwerach albo nietypowej konfiguracji.' },

            { h2: 'Czy SSL jest potrzebny? 4 powody, by go włączyć' },
            { p: 'Tak. SSL to dziś standard, a nie dodatek – także na stronach, które niczego nie sprzedają. Oto 4 powody:' },
            { h3: '1. Bezpieczeństwo danych' },
            {
                p: 'SSL szyfruje wszystko, co użytkownik wysyła na stronę: hasła, dane z formularza kontaktowego, dane do płatności. Bez niego te informacje płyną otwartym tekstem i można je podejrzeć albo podmienić po drodze.',
            },
            { h3: '2. Zaufanie użytkowników' },
            {
                p: 'HTTPS w adresie to sygnał, że dbasz o prywatność odwiedzających. Brak SSL działa odwrotnie: przeglądarki oznaczają takie strony jako „Niezabezpieczona”, a przy formularzach pokazują dodatkowe ostrzeżenia. Wielu użytkowników zamyka wtedy kartę.',
            },
            { h3: '3. Lepsza widoczność w Google' },
            { p: 'Od 2014 roku Google traktuje HTTPS jako jeden z sygnałów rankingowych. Szczegóły opisujemy niżej, w części „SSL a SEO”.' },
            { h3: '4. Zgodność z przepisami' },
            {
                p: 'Jeśli strona zbiera dane osobowe, choćby przez formularz kontaktowy, RODO wymaga ich odpowiedniego zabezpieczenia, a szyfrowanie transmisji jest tu podstawowym środkiem. Sklepy, które przyjmują płatności kartą, muszą dodatkowo spełnić wymagania standardu PCI DSS.',
            },
            {
                p: 'Pamiętaj jednak, że SSL chroni dane w drodze, a nie całą stronę. Aktualizacje, bezpieczny serwer, kopie zapasowe i ochrona przed atakami DDoS to osobne zadania.',
            },

            { h2: 'SSL a SEO' },
            {
                p: 'Google ogłosił HTTPS sygnałem rankingowym w 2014 roku. To sygnał lekki: sam certyfikat nie wypchnie strony na pierwsze miejsce, ale strona bez SSL traci na tle konkurencji, która go ma. Ważniejsze są skutki pośrednie:',
            },
            { bullet: 'ostrzeżenie „Niezabezpieczona” zwiększa liczbę porzuconych wizyt i obniża konwersję,' },
            {
                bullet: 'przeglądarki obsługują szybsze protokoły HTTP/2 i HTTP/3 tylko przez szyfrowane połączenie, a szybkość strony wpływa na Core Web Vitals,',
            },
            {
                bullet: 'przejście z HTTP na HTTPS wymaga przekierowań 301 i poprawy linków wewnętrznych – zrobione niestarannie obniża ruch z Google.',
            },
            {
                p: [
                    'Zmiana adresów z http na https to dla Google przeprowadzka strony, więc obowiązują te same zasady co przy innych migracjach – opisujemy je w artykule ',
                    { text: 'migracja sklepu bez utraty SEO', href: '/blog/migracja-sklepu-bez-utraty-seo' },
                    '. O tym, jak szybkość strony przekłada się na wyniki, piszemy w tekście o ',
                    { text: 'Core Web Vitals w e-commerce', href: '/blog/core-web-vitals-w-ecommerce' },
                    '.',
                ],
            },
            {
                p: [
                    'Bezpieczeństwo, szybkość i SEO planujemy razem już na etapie projektu – zobacz, jak wygląda nasze ',
                    { text: 'tworzenie stron www', href: '/uslugi/strony-www' },
                    '.',
                ],
            },

            { h2: 'Jak włączyć SSL na stronie?' },
            {
                number: 'Sprawdź panel hostingu – większość firm hostingowych oferuje darmowy certyfikat Let’s Encrypt, który włącza się jednym kliknięciem i odnawia automatycznie.',
            },
            { number: 'Jeśli potrzebujesz certyfikatu OV lub EV, kup go u dostawcy i zainstaluj na serwerze.' },
            { number: 'Ustaw przekierowanie 301 z http:// na https://, żeby każda wersja adresu prowadziła do bezpiecznej strony.' },
            {
                number: 'Popraw zasoby wczytywane przez http (obrazy, skrypty), żeby uniknąć ostrzeżeń o treści mieszanej (mixed content).',
            },
            { number: 'Zaktualizuj adres strony w Google Search Console, Google Analytics i mapie witryny.' },

            { h2: 'Jak sprawdzić certyfikat SSL strony?' },
            {
                p: 'Podstawową weryfikację zrobisz w przeglądarce, bez dodatkowych narzędzi:',
            },
            { number: 'Otwórz stronę i kliknij ikonę obok adresu w pasku przeglądarki.' },
            { number: 'Wybierz informację o połączeniu, a następnie szczegóły certyfikatu.' },
            { number: 'Sprawdź, dla jakich domen wystawiono certyfikat – powinna się tam znaleźć zarówno wersja z www, jak i bez.' },
            { number: 'Zobacz, kto go wystawił (urząd certyfikacji) i do kiedy jest ważny.' },
            {
                p: 'Przy okazji wpisz adres strony z http:// na początku i bez www – w każdym wariancie przeglądarka powinna trafić na tę samą stronę z https. Dokładniejszy obraz konfiguracji, np. obsługiwanych wersji TLS i kompletności łańcucha certyfikatów, dają zewnętrzne testery serwerów SSL.',
            },

            { h2: 'Najczęstsze błędy przy wdrożeniu SSL' },
            {
                p: 'Sam certyfikat to dopiero początek. Najwięcej problemów pojawia się po jego włączeniu, gdy strona działa już na https, ale nie wszystko zostało dokończone:',
            },
            {
                bullet: 'Treść mieszana (mixed content) – strona ładuje się przez https, ale obrazy, skrypty albo czcionki wciąż przez http. Przeglądarka blokuje część zasobów albo usuwa kłódkę.',
            },
            {
                bullet: 'Brak przekierowań 301 – wersje http i https (oraz z www i bez www) działają równolegle, a Google widzi kilka kopii tej samej strony.',
            },
            {
                bullet: 'Przekierowania łańcuchowe – adres przechodzi przez kilka przekierowań po kolei, co spowalnia stronę i utrudnia indeksowanie.',
            },
            {
                bullet: 'Niepełny łańcuch certyfikatów – na komputerze strona działa, ale część urządzeń zgłasza błąd, bo serwer nie przesyła certyfikatu pośredniego.',
            },
            {
                bullet: 'Certyfikat nie obejmuje wszystkich adresów – działa dla firma.pl, ale nie dla www.firma.pl albo subdomeny sklepu.',
            },
            {
                bullet: 'Wygaśnięcie certyfikatu – automatyczne odnawianie przestało działać po zmianie serwera lub DNS i nikt tego nie zauważył.',
            },
            {
                p: 'Każdy z tych błędów da się wykryć w kilka minut: wystarczy przejrzeć konsolę przeglądarki, sprawdzić, dokąd prowadzą wersje adresu z http i bez www, oraz ustawić przypomnienie o dacie ważności certyfikatu.',
            },

            { h2: 'SSL w audycie strony i sklepu' },
            {
                p: [
                    'Konfigurację SSL, przekierowania i szybkość strony sprawdza CreativeTrust (agencja e-commerce, creativetrust.pl) w audycie sklepu – obok sprzedaży, UX, SEO i analityki. Zamów ',
                    { text: 'audyt sklepu internetowego za 3 000 zł netto', href: '/uslugi/audyt-e-commerce' },
                    ' (cena z 2026 roku). Raport z roadmapą poprawek dostajesz w 5–7 dni roboczych, a po Twojej stronie są 2 godziny wywiadu. Jeśli prowadzisz stronę firmową, a nie sklep, zobacz, co obejmuje ',
                    { text: 'audyt strony internetowej', href: '/uslugi/audyt-strony-internetowej' },
                    '.',
                ],
            },

            { h2: 'FAQ' },
            { h3: 'Co oznacza skrót SSL?' },
            {
                p: 'SSL to skrót od Secure Sockets Layer, czyli warstwy bezpiecznych gniazd. To protokół, który szyfruje połączenie między przeglądarką a serwerem. Dziś jego rolę pełni następca, TLS, ale nazwa SSL przyjęła się na dobre i wciąż mówi się o certyfikatach SSL, także w panelach firm hostingowych.',
            },
            { h3: 'Czy certyfikat SSL jest darmowy?' },
            {
                p: 'Może być darmowy. Certyfikaty DV wydaje bezpłatnie m.in. Let’s Encrypt, a większość firm hostingowych instaluje je i odnawia automatycznie z poziomu panelu. Płatne są zwykle certyfikaty OV i EV, które wymagają weryfikacji firmy, ale szyfrują połączenie dokładnie tak samo jak darmowe.',
            },
            { h3: 'Jak sprawdzić, czy strona ma SSL?' },
            {
                p: 'Spójrz na pasek adresu: adres strony z SSL zaczyna się od https://, a obok widać kłódkę lub ikonę ustawień połączenia. Po jej kliknięciu zobaczysz, dla jakiej domeny i przez kogo wystawiono certyfikat oraz do kiedy jest ważny. Przy okazji wpisz adres z http:// i sprawdź, czy przekierowuje na https.',
            },
            { h3: 'Co się stanie, gdy certyfikat SSL wygaśnie?' },
            {
                p: 'Przeglądarka wyświetli pełnoekranowe ostrzeżenie, że połączenie nie jest prywatne, i większość odwiedzających nie wejdzie na stronę. Formularze i płatności przestaną budzić zaufanie. Dlatego warto włączyć automatyczne odnawianie certyfikatu i pilnować daty jego ważności, zwłaszcza po zmianie serwera, domeny lub firmy hostingowej.',
            },
            { h3: 'Czym różni się SSL od TLS?' },
            {
                p: 'TLS to nowsza i bezpieczniejsza wersja protokołu SSL. Wszystkie wersje SSL są dziś wyłączone w przeglądarkach, a bezpieczne połączenia HTTPS korzystają z TLS 1.2 lub TLS 1.3. Potocznie wciąż mówi się jednak „certyfikat SSL”, choć w praktyce chodzi o certyfikat używany przez TLS.',
            },
            { h3: 'Czy SSL jest potrzebny na stronie bez formularzy i sklepu?' },
            {
                p: 'Tak, SSL jest potrzebny także na stronie wizytówce. Bez certyfikatu przeglądarki oznaczają ją jako „Niezabezpieczona”, co zniechęca odwiedzających. Szyfrowanie chroni też przed podmianą treści po drodze, na przykład wstrzyknięciem reklam w publicznej sieci Wi-Fi. Certyfikat jest też podstawą szybszych protokołów HTTP/2 i HTTP/3.',
            },
            { h3: 'Czy subdomena potrzebuje osobnego certyfikatu SSL?' },
            {
                p: 'To zależy od rodzaju certyfikatu. Zwykły certyfikat obejmuje tylko adresy wpisane do niego przy wystawieniu, więc subdomenę trzeba dodać albo wystawić dla niej osobny certyfikat. Certyfikat wildcard (*.firma.pl) obejmuje wszystkie subdomeny pierwszego poziomu jednej domeny, np. sklep.firma.pl i blog.firma.pl, ale już nie adresy kolejnego poziomu.',
            },
            { h3: 'Ile trwa włączenie certyfikatu SSL?' },
            {
                p: 'Darmowy certyfikat DV z panelu hostingu zwykle działa po kilku minutach od włączenia. Certyfikaty OV i EV wymagają weryfikacji firmy, więc ich wydanie trwa dłużej. Do samego certyfikatu dochodzi jeszcze czas na ustawienie przekierowań i poprawę zasobów wczytywanych przez http.',
            },
            { h3: 'Co zrobić w Google Search Console po przejściu na HTTPS?' },
            {
                p: 'Dodaj wersję strony z https jako nową usługę albo usługę domeny, która obejmuje wszystkie warianty adresu. Następnie prześlij aktualną mapę witryny i obserwuj raport indeksowania, aż Google przeniesie adresy z wersji http na wersję https. Sprawdź też, czy linki wewnętrzne i dane strukturalne używają już adresów z https.',
            },
            { h3: 'Czy SSL spowalnia stronę?' },
            {
                p: 'W praktyce SSL nie spowalnia strony. Uzgodnienie szyfrowanego połączenia trwa ułamek sekundy, a HTTPS pozwala korzystać z szybszych protokołów HTTP/2 i HTTP/3. Znacznie częściej stronę spowalniają błędy wdrożenia, na przykład łańcuchy kilku przekierowań z rzędu albo niepotrzebne skrypty ładowane na każdej podstronie serwisu.',
            },

            { h2: 'Podsumowanie' },
            {
                p: 'SSL szyfruje połączenie ze stroną, potwierdza jej tożsamość i jest dziś standardem: chroni dane, buduje zaufanie, pomaga w SEO i ułatwia spełnienie wymogów RODO. Większości stron wystarczy darmowy certyfikat DV z automatycznym odnawianiem. To jednak tylko jeden z elementów bezpieczeństwa – obok aktualizacji, bezpiecznego serwera i kopii zapasowych.',
            },
            {
                p: 'Po włączeniu certyfikatu sprawdź jeszcze przekierowania, treść mieszaną i datę ważności, a przy każdej zmianie serwera, domeny lub hostingu wróć do tej listy. Dzięki temu kłódka w pasku adresu zostanie na stałe, a odwiedzający nie zobaczą ostrzeżeń, które zniechęcają ich do wejścia na stronę.',
            },
        ],
    },
    'google-ads-dla-b2b-jak-zbierac-leady': {
        title: 'Google Ads dla B2B: jak pozyskać leady sprzedażowe? Poradnik 2026 | CreativeTrust',
        description:
            'Kampanie Google Ads dla firm B2B krok po kroku: dobór słów kluczowych, formularze, CRM i kwalifikacja leadów. Sprawdź, jak obniżyć koszt pozyskania klienta.',
        links: [
            {
                href: '/uslugi/audyt-google-ads',
                title: 'Audyt Google Ads',
                description: 'Gdzie ucieka budżet: konwersje, struktura kampanii i landing page w jednym raporcie.',
            },
        ],
        // WEW-15: link back to the checklist.
        sections: [
            {
                beforeHeading: 'Jak mierzyć efekt?',
                blocks: [
                    {
                        p: [
                            'Gdy kampania B2B już działa, ale leady nie przechodzą do sprzedaży, nie zwiększaj budżetu na ślepo. Najpierw zrób ',
                            { text: 'audyt konta Google Ads', href: '/blog/audyt-konta-google-ads-checklista' },
                            ': sprawdź konwersje, wyszukiwane hasła i wykluczenia.',
                        ],
                    },
                ],
            },
            // Core link (2026-11-16): leads close on the website, so the post points at it.
            {
                beforeHeading: 'Polecane kolejne kroki',
                blocks: [
                    {
                        p: [
                            'Sam pomiar nie wystarczy, jeśli ruch ląduje na stronie bez argumentów: ',
                            { text: 'strona firmowa, która sprzedaje', href: '/uslugi/strony-www' },
                            ' prowadzi decydenta od obiekcji do formularza.',
                        ],
                    },
                ],
            },
        ],
        paragraphs: [
            {
                from: 'Google Ads dla B2B działa najlepiej, gdy kampanie są budowane wokół intencji zakupowej, a nie samego wolumenu wyszukiwań. Najważniejsze są dobrze rozdzielone słowa kluczowe, precyzyjne wykluczenia, landing page odpowiadający na obiekcje decydenta oraz pomiar jakości leadów w CRM. Bez informacji, które zapytania stają się realnymi rozmowami sprzedażowymi, kampania będzie optymalizować się pod ilość formularzy, a nie pod przychód.',
                to: 'Google Ads dla usług B2B działa najlepiej, gdy kampanie są budowane wokół intencji zakupowej, a nie samego wolumenu wyszukiwań. Dotyczy to także kampanii, które wiele firm wciąż nazywa AdWords B2B: zmieniła się nazwa narzędzia, nie zasady. Najważniejsze są dobrze rozdzielone słowa kluczowe, precyzyjne wykluczenia, landing page odpowiadający na obiekcje decydenta oraz pomiar jakości leadów w CRM. Bez informacji, które zapytania stają się realnymi rozmowami sprzedażowymi, kampania będzie optymalizować się pod ilość formularzy, a nie pod przychód.',
            },
        ],
        faq: {
            heading: 'FAQ: Google Ads w B2B',
            beforeHeading: 'Polecane kolejne kroki',
            items: [
                {
                    question: 'Ile kosztuje Google Ads dla B2B?',
                    answer: 'Na koszt składają się budżet mediowy, czyli opłaty za kliknięcia, oraz obsługa kampanii. Stawki za kliknięcie w B2B bywają wyższe niż w e-commerce, bo fraz zakupowych jest mniej, a klient jest wart więcej. Dlatego budżet warto planować od kosztu kwalifikowanej rozmowy handlowej i wartości klienta, a nie od ceny kliknięcia.',
                },
                {
                    question: 'Czy Google Ads działa w B2B?',
                    answer: 'Tak, jeśli Twoi klienci szukają rozwiązania w Google. Kampania w B2B musi jednak celować w frazy zakupowe, wykluczać zapytania edukacyjne i rekrutacyjne, kierować ruch na dedykowany landing page i oceniać wynik po jakości leadów w CRM, a nie po liczbie formularzy.',
                },
                {
                    question: 'Czym Google Ads różni się od AdWords?',
                    answer: 'To ta sama usługa: w 2018 roku Google AdWords zmieniło nazwę na Google Ads. Porady o AdWords B2B nadal dotyczą tych samych kampanii w wyszukiwarce, choć panel i automatyczne strategie stawek od tego czasu mocno się zmieniły.',
                },
                {
                    question: 'Jak mierzyć skuteczność Google Ads w B2B?',
                    answer: 'Liczba leadów to za mało. Mierz koszt kwalifikowanego leada, odsetek leadów, które przechodzą w spotkanie, i pipeline przypisany do kampanii. Oznaczaj jakość leadów w CRM i importuj wartościowe konwersje z powrotem do Google Ads, żeby kampania uczyła się na sprzedaży, a nie na formularzach.',
                },
            ],
        },
    },
    // WEW-21 (2026-11-29): the article sat at position 24.6 with a stale "2025"
    // title and duplicated cost sections. Refresh metadata, lead with a short
    // answer table, merge the duplicate headings and answer budget questions.
    'ile-kosztuje-reklama-na-facebooku-przewodnik-po-kosztach': {
        links: [],
        title: 'Ile kosztuje reklama na Facebooku w 2026? Cennik i przykładowe budżety | CreativeTrust',
        description:
            'Ile kosztuje reklama na Facebooku i Instagramie w 2026? Realne stawki CPC i CPM, przykładowe budżety dla małej firmy i e-commerce oraz koszt prowadzenia kampanii.',
        heading: 'Ile kosztuje reklama na Facebooku w 2026? Cennik, stawki i budżety',
        headings: [
            { from: 'Od czego zależy koszt reklamy na Facebooku?', to: 'Co wpływa na koszt reklamy na Facebooku?' },
            { from: 'Co wpływa na koszt reklamy na Facebooku?', to: 'Najważniejsze czynniki kosztu w skrócie' },
            { from: 'CPC, CPM i CPL – co oznaczają i kiedy je stosować?', to: 'CPC, CPM i CPL – definicje i wzory' },
            { from: 'CPC, CPM, CPL – co oznaczają i kiedy się je stosuje', to: 'Kiedy stosować CPC, CPM i CPL' },
        ],
        paragraphs: [
            {
                from: 'Reklama na Facebooku to jedno z najskuteczniejszych narzędzi marketingu internetowego. Dlaczego? Ponieważ umożliwia dotarcie do precyzyjnie określonej grupy odbiorców — z niemal chirurgiczną dokładnością. W 2025 roku Facebook Ads nadal stanowi fundament działań promocyjnych, zarówno dla lokalnych firm, jak i globalnych marek.',
                to: 'Reklama na Facebooku to jedno z najskuteczniejszych narzędzi marketingu internetowego. Dlaczego? Ponieważ umożliwia dotarcie do precyzyjnie określonej grupy odbiorców — z niemal chirurgiczną dokładnością. W 2026 roku Facebook Ads nadal stanowi fundament działań promocyjnych, zarówno dla lokalnych firm, jak i globalnych marek.',
            },
        ],
        sections: [
            {
                beforeHeading: 'Co wpływa na koszt reklamy na Facebooku?',
                blocks: [
                    { h2: 'Krótka odpowiedź' },
                    {
                        p: 'W 2026 roku reklama na Facebooku kosztuje zwykle od kilkudziesięciu złotych dziennie w małej firmie do kilku tysięcy złotych miesięcznie w e-commerce. Na ostateczną stawkę składają się cel kampanii, grupa docelowa, konkurencja w branży i jakość kreacji.',
                    },
                    {
                        table: {
                            head: ['Profil', 'Budżet dzienny', 'Budżet miesięczny', 'CPC (orientacyjnie)'],
                            rows: [
                                ['Mała firma / firma lokalna', '20–50 zł', '600–1 500 zł', '0,40–1,50 zł'],
                                ['E-commerce', '100–300 zł', '3 000–9 000 zł', '0,80–2,50 zł'],
                                ['B2B / kampanie na leady', '50–150 zł', '1 500–4 500 zł', '1,50–4,00 zł'],
                            ],
                        },
                    },
                    {
                        p: 'Widełki są orientacyjne i wynikają ze stawek opisanych w dalszej części artykułu. Dokładny budżet ustalamy indywidualnie na podstawie celów, marży i historii kampanii.',
                    },
                ],
            },
            {
                beforeHeading: 'Czy reklama na Facebooku się opłaca?',
                blocks: [
                    { h2: 'Ile kosztuje prowadzenie i audyt kampanii Facebook Ads?' },
                    {
                        p: [
                            'Koszt kliknięcia to tylko część rachunku. Do tego dochodzi praca przy kampanii oraz strona, na którą trafia ruch. Zanim zwiększysz budżet, ',
                            { text: 'audyt strony internetowej', href: '/uslugi/audyt-strony-internetowej' },
                            ' pokazuje, czy strona zamienia wizyty w zapytania, a ',
                            { text: 'social media', href: '/uslugi/social-media' },
                            ' obejmują prowadzenie kampanii i audyt konta reklamowego.',
                        ],
                    },
                ],
            },
            {
                replace: 'Najczęstsze pytania o koszty reklamy na Facebooku (FAQ)',
                blocks: [
                    { h2: 'Najczęstsze pytania o koszty reklamy na Facebooku (FAQ)' },
                    { h3: 'Ile kosztuje reklama na Facebooku dla małej firmy?' },
                    {
                        p: 'Mała firma może wystartować już od kilkudziesięciu złotych dziennie. Budżet testowy 20–50 zł pozwala sprawdzić kilka grup odbiorców i kreacji, a po wyłonieniu najlepszej reklamy zwiększa się wydatek na skalowanie.',
                    },
                    { h3: 'Jaki jest minimalny budżet na reklamę na Facebooku?' },
                    {
                        p: 'Facebook pozwala ustawić budżet już od około 1 dolara dziennie, ale przy tak niskiej kwocie kampania zbiera zbyt mało danych, by się nauczyć. Realny minimalny budżet testowy to 20–50 zł dziennie.',
                    },
                    { h3: 'Ile kosztuje 1000 wyświetleń reklamy (CPM)?' },
                    {
                        p: 'CPM zależy od grupy docelowej, konkurencji i jakości kreacji. W 2026 roku stawki wahają się od kilku do kilkudziesięciu złotych za 1000 wyświetleń, a w wąskich, kosztownych branżach bywają wyższe.',
                    },
                    { h3: 'Jak monitorować wyniki i efektywność reklamy?' },
                    {
                        p: 'Używaj Menedżera reklam i analityki do śledzenia CTR, CPM, CPC, kosztu konwersji i zwrotu z reklam. Regularne raporty pozwalają przesuwać budżet do najlepiej działających grup docelowych i kreacji.',
                    },
                ],
            },
        ],
    },
    'ile-kosztuje-strona-internetowa-dla-firmy': {
        // The body links the pricing page twice already; the card list adds only the
        // service page, so the post does not carry three links to one URL.
        links: [
            {
                href: '/uslugi/strony-www',
                title: 'Tworzenie stron WWW',
                description: 'Zobacz, jak łączymy strategię, treści, design i wdrożenie strony firmowej.',
            },
        ],
    },
    'wdrozenie-marketing-automation-krok-po-kroku': {
        links: [
            {
                href: '/uslugi/marketing-automation',
                title: 'Marketing automation dla firm',
                description: 'Zobacz zakres: dane, integracje CRM, lead nurturing i pomiar wyniku.',
            },
            {
                href: '/uslugi/wdrozenie-salesmanago',
                title: 'Wdrożenie SALESmanago',
                description: 'Przejdź od scenariusza do działających segmentów i automatyzacji.',
            },
        ],
    },
    'migracja-sklepu-bez-utraty-seo': {
        links: [
            {
                href: '/uslugi/migracja-woocommerce-do-headless',
                title: 'Migracja WooCommerce do headless',
                description: 'Zaplanuj zmianę architektury z zachowaniem sprzedaży, SEO i danych.',
            },
            {
                href: '/uslugi/e-commerce',
                title: 'E-commerce i rozwój sklepu',
                description: 'Poznaj możliwości rozwoju sklepu poza samą migracją platformy.',
            },
        ],
    },
    // WEW-19: contextual links from the e-commerce posts to the three core service pages.
    // One link per post, placed in the section that actually talks about it; `applySection`
    // skips a post that already links the same page, so nothing doubles.
    'dlaczego-klienci-porzucaja-koszyki-i-jak-temu-zapobiec': {
        links: [],
        sections: [
            {
                beforeHeading: 'Co mierzyć i w jakiej kolejności naprawiać',
                blocks: [
                    {
                        p: [
                            'Jeśli koszyk wciąż się rozsypuje, a nie wiesz, na którym kroku, sprawdź to na danych: ',
                            { text: 'audyt e-commerce', href: '/uslugi/audyt-e-commerce' },
                            ' pokazuje miejsca, w których klienci odpadają, w 5-7 dni roboczych.',
                        ],
                    },
                ],
            },
        ],
    },
    'co-zrobic-kiedy-twoj-sklep-internetowy-nie-sprzedaje-6-praktycznych-porad-od-creative-trust': {
        links: [],
        sections: [
            {
                beforeHeading: '2. Poprawa jakości zdjęć produktów',
                blocks: [
                    {
                        p: [
                            'Jeśli po tych sprawdzeniach nadal nie wiesz, gdzie sklep traci zamówienia, ',
                            { text: 'audyt e-commerce', href: '/uslugi/audyt-e-commerce' },
                            ' odpowiada na to w 5-7 dni roboczych, za stałą kwotę znaną z góry.',
                        ],
                    },
                ],
            },
        ],
    },
    'google-ads-dla-sklepu-internetowego-od-czego-zaczac': {
        links: [],
        sections: [
            {
                beforeHeading: 'Podsumowanie',
                blocks: [
                    {
                        p: [
                            'Zanim zwiększysz budżet, sprawdź, czy sklep nie traci zamówień na ścieżce zakupowej: ',
                            { text: 'audyt e-commerce', href: '/uslugi/audyt-e-commerce' },
                            ' pokazuje to na danych, nie na wrażeniach.',
                        ],
                    },
                ],
            },
        ],
    },
    'e-commerce-na-wordpressie-dlaczego-warto-rozwazyc-woocommerce': {
        links: [],
        sections: [
            {
                beforeHeading: 'Dlaczego WooCommerce to tak dobry wybór?',
                blocks: [
                    {
                        p: [
                            'Gdy WooCommerce zaczyna ograniczać rozwój sklepu, prowadzimy ',
                            { text: 'wdrożenie i rozwój e-commerce', href: '/uslugi/e-commerce' },
                            ' na architekturze, która znosi te ograniczenia.',
                        ],
                    },
                ],
            },
        ],
    },
    'jak-stworzyc-skuteczny-sklep-internetowy-6-czynnikow-ktore-musisz-wziac-pod-uwage': {
        links: [
            {
                href: '/uslugi/e-commerce',
                title: 'E-commerce',
                description: 'Sześć czynników z artykułu w jednym wdrożeniu: platforma, płatności, dostawa, dane i analityka.',
            },
            {
                href: '/uslugi/strony-www',
                title: 'Strony internetowe',
                description: 'Zaplecze sklepu: strony marek, landing page pod kampanie i treści, które domykają sprzedaż.',
            },
        ],
        sections: [
            {
                beforeHeading: 'Podsumowanie',
                blocks: [
                    {
                        p: [
                            'Technologia i integracje z tej listy to nasza codzienna praca: zobacz, jak wygląda ',
                            { text: 'budowa i rozwój sklepu', href: '/uslugi/e-commerce' },
                            '.',
                        ],
                    },
                ],
            },
        ],
    },
    'wzrost-czy-marza-ecommerce': {
        links: [],
        sections: [
            {
                beforeHeading: 'Trzy pytania przed każdą decyzją o budżecie',
                blocks: [
                    {
                        p: [
                            'Jeśli brakuje osoby, która pilnuje tych liczb na bieżąco, ',
                            { text: 'zarządzanie e-commerce', href: '/uslugi/zarzadzanie-e-commerce' },
                            ' obejmuje marżę, kanały i decyzje budżetowe.',
                        ],
                    },
                ],
            },
        ],
    },
    '7-najwazniejszych-metryk-email-marketingowych-dla-e-commerce': {
        links: [],
        sections: [
            {
                beforeHeading: 'Podsumowanie',
                blocks: [
                    {
                        p: [
                            'Metryki e-maila nabierają sensu dopiero razem z marżą i kosztem pozyskania zamówienia; taki obraz sklepu prowadzimy w ramach ',
                            { text: 'zarządzania e-commerce', href: '/uslugi/zarzadzanie-e-commerce' },
                            '.',
                        ],
                    },
                ],
            },
        ],
    },
    // WEW-20: one contextual link per website-related post to /uslugi/strony-www.
    // Anchors differ per post, so the links do not repeat one phrase; the posts
    // consolidated away in 2026-11 have no config here any more.
    'strona-glowna-ktora-generuje-klikniecia-to-mozliwe-poznaj-7-praktycznych-rad': {
        links: [],
        sections: [
            {
                beforeHeading: '3. Wyróżniaj elementy strony.',
                blocks: [
                    {
                        p: [
                            'Stronę główną zawsze projektujemy razem z całą witryną, żeby nawigacja i treść trzymały jeden plan. Zobacz, jak wygląda ',
                            { text: 'strona internetowa dla firmy', href: '/uslugi/strony-www' },
                            ' w naszym wykonaniu.',
                        ],
                    },
                ],
            },
        ],
    },
    '10-najczesciej-popelnianych-bledow-podczas-tworzenia-strony-internetowej': {
        links: [],
        sections: [
            {
                beforeHeading: 'Ukryte ceny oraz opłaty.',
                blocks: [
                    {
                        p: [
                            'Większość z tych błędów wynika ze struktury i decyzji projektowych, a nie z technologii; tak budujemy ',
                            { text: 'strony internetowe dla firm', href: '/uslugi/strony-www' },
                            ', żeby ich nie powtarzać.',
                        ],
                    },
                ],
            },
        ],
    },
    'optymalne-strategie-pozycjonowania-stron-internetowych-jak-wyroznic-sie-w-sieci': {
        links: [],
        sections: [
            {
                beforeHeading: 'Wnioski: Dlaczego Pozycjonowanie Jest Kluczowe?',
                blocks: [
                    {
                        p: [
                            'Pozycjonowanie zaczyna się od strony technicznej: ',
                            { text: 'projekt strony internetowej dla firmy', href: '/uslugi/strony-www' },
                            ' powinien od początku uwzględniać strukturę, dane i szybkość.',
                        ],
                    },
                ],
            },
        ],
    },
    'dlaczego-oparcie-strony-internetowej-o-page-builder-to-nie-taki-zly-pomysl': {
        links: [],
        sections: [
            {
                beforeHeading: 'Koszty utworzenia',
                blocks: [
                    {
                        p: [
                            'Page builder nie zwalnia z myślenia o wydajności i strukturze: ',
                            { text: 'dobra strona firmowa', href: '/uslugi/strony-www' },
                            ' to taka, która ładuje się szybko i daje się łatwo edytować.',
                        ],
                    },
                ],
            },
        ],
    },
    'kiedy-mega-menu-jest-fajne-a-kiedy-nie': {
        links: [],
        sections: [
            {
                beforeHeading: 'Kiedy nie używać mega menu.',
                blocks: [
                    {
                        p: [
                            'Nawigację projektujemy razem z architekturą treści, więc mega menu nie żyje własnym życiem. Zobacz ',
                            { text: 'strony internetowe, które sprzedają', href: '/uslugi/strony-www' },
                            '.',
                        ],
                    },
                ],
            },
        ],
    },
    // Thrawn, GSC 16.11.2026: these posts carry the buying questions but no contextual
    // link to the service page they answer for, so the service pages got impressions and
    // no clicks. The links render server-side in the "Powiązane usługi" box above the
    // author; the anchor is the link title.
    'audyt-e-commerce-checklista': {
        // GSC 12.12.2026: the post took 201 of the 497 impressions for „audyt sklepu internetowego"
        // with the exact phrase in its title, while the service page took 231. The phrase moves to
        // the service page's title; this post keeps the checklist angle and counts the points it
        // actually has (the table has 16 rows: a header and 15 points). The body already links to
        // the service inline; the overlay only defines the phrase in the intro and adds the steps.
        title: 'Checklista audytu e-commerce: 15 punktów | CreativeTrust',
        description:
            'Sprawdź ofertę, marżę, technologię i pracę zespołu. Stała cena 3 000 zł netto, raport z roadmapą w 5–7 dni roboczych, bez zmian w sklepie w trakcie audytu.',
        links: [
            {
                href: '/uslugi/audyt-e-commerce',
                title: 'Audyt sklepu internetowego',
                description: 'Sprawdzamy ofertę, marżę, technologię i zespół. Stała cena 3 000 zł netto, raport z priorytetami w 5-7 dni.',
            },
            {
                href: '/uslugi/zarzadzanie-e-commerce',
                title: 'Zarządzanie e-commerce',
                description: 'Przejmujemy codzienne prowadzenie sklepu: asortyment, ceny, kampanie i zespół, z miesięcznym raportem.',
            },
        ],
        sections: [
            {
                // The definition lands right before the first content H2, so it opens the
                // article without touching the editor's lead paragraphs.
                beforeHeading: 'Co obejmuje audyt e-commerce',
                blocks: [
                    {
                        p: 'Audyt sklepu internetowego to przegląd sprzedaży, marży, technologii i pracy zespołu, zakończony listą poprawek w kolejności wpływu na wynik. Poniższa checklista pokazuje, co sprawdzamy w każdym z tych obszarów.',
                    },
                ],
            },
            {
                beforeHeading: 'Kto powinien zamówić audyt sklepu',
                blocks: [
                    { h2: 'Audyt sklepu internetowego krok po kroku' },
                    { p: 'Pięć kroków, które przechodzi każdy audyt. Każdy kończy się ustaleniem, które da się sprawdzić, a nie ogólnym wnioskiem.' },
                    { number: 'Dostępy i dane: read-only do GA4, Search Console, panelu sklepu i panelu reklam na 3 dni.' },
                    { number: 'Punkt startowy: pomiar sprzedaży, marży, konwersji i czasu obsługi zamówień.' },
                    { number: 'Analiza czterech obszarów: oferta i sprzedaż, marża, technologia i dane, operacje.' },
                    { number: 'Priorytety P1-P3: każdy wniosek z szacowanym wpływem na wynik i pracochłonnością.' },
                    { number: 'Przekazanie roadmapy: raport omawiamy na spotkaniu z zespołem.' },
                ],
            },
        ],
    },
    'ile-kosztuje-audyt-e-commerce': {
        // SEO brief 2026-12-09: the article is the page LLMs quote for "ile kosztuje
        // audyt e-commerce", so the table grew from 3 to 10 offers and every price
        // now carries its source and the date it was checked. The fee and the
        // "odliczane w pierwszym miesiącu" rule stay as they were.
        description:
            'Audyt e-commerce kosztuje w Polsce od 800 do 14 900 zł netto. Mediana 3 500 zł, nasz audyt 3 000 zł. Ceny 10 ofert sprawdzone 9.12.2026.',
        dateModified: PRICE_CHECK_DATE,
        extraSchemas: [auditPriceItemList],
        links: [
            {
                href: '/uslugi/audyt-e-commerce',
                title: 'Audyt e-commerce 3 000 zł',
                description: 'Wiesz już, ile kosztuje audyt i co obejmuje. Zobacz, jak wygląda nasz: zakres, cena i termin.',
            },
            {
                href: '/uslugi/zarzadzanie-e-commerce',
                title: 'Zarządzanie e-commerce',
                description: 'Gdy audyt pokaże, że problem jest stały, a nie jednorazowy: prowadzimy sklep za Ciebie.',
            },
        ],
        paragraphs: [
            {
                from: 'Audyt e-commerce kosztuje w Polsce od około 3 000 do 16 900 zł netto. Dolna granica to przegląd jednego sklepu z jednym magazynem i kilkoma integracjami, górna to katalog z dziesiątkami tysięcy adresów, wieloma rynkami i historią migracji.',
                to: `Audyt e-commerce kosztuje w Polsce od ${pl(auditPriceStats().lowest)} do ${pl(auditPriceStats().highest)} zł netto (${AUDIT_PRICE_ROWS.length} ofert, ${auditPriceStats().starting.length} dostawców, sprawdzone ${PRICE_CHECK_LABEL}). Mediana to ${pl(auditPriceStats().median)} zł, a nasz audyt 3 000 zł netto — ${Math.abs(auditPriceStats().belowMedian)} zł poniżej mediany. Dolna granica to przegląd jednego sklepu z jednym magazynem i kilkoma integracjami, górna to katalog z dziesiątkami tysięcy adresów, wieloma rynkami i historią migracji.`,
            },
        ],
        sections: [
            {
                replace: 'Ile kosztuje audyt e-commerce w 2026 roku?',
                blocks: auditPriceSection(),
            },
            {
                beforeHeading: 'Co podnosi cenę audytu e-commerce?',
                blocks: [
                    { h2: 'Jak sprawdziliśmy ceny' },
                    {
                        p: `Każdą cenę wzięliśmy z cennika na stronie dostawcy, w wariancie wejściowym, netto — ${PRICE_CHECK_LABEL}. Nie porównujemy zakresów jeden do jednego, bo jedna oferta to audyt UX, inna audyt SEO, a inna cały sklep. Kwoty pokazują punkt startowy każdej oferty, nie jej cenę końcową.`,
                    },
                ],
            },
        ],
    },

    'audyt-seo-sklepu-internetowego-checklista': {
        links: [
            {
                href: '/uslugi/audyt-e-commerce',
                title: 'Audyt e-commerce',
                description: 'SEO to jeden z czterech obszarów audytu. Całość: oferta, marża, technologia i zespół.',
            },
        ],
        // Brief SEO 12.12.2026: this post answers the informational half of the audit query, so it
        // passes the buying reader to the service page from the opening paragraph. The e-commerce
        // checklist and the price article already link it in their second paragraph; these two did
        // not link it until paragraph 19.
        paragraphs: [
            {
                from: SEO_CHECKLIST_INTRO,
                to: [
                    SEO_CHECKLIST_INTRO,
                    ' Jeśli wolisz, żeby zrobił to ktoś z zewnątrz, sprawdź nasz ',
                    { text: 'audyt sklepu internetowego', href: '/uslugi/audyt-e-commerce' },
                    ' — raport z priorytetami w 5–7 dni, 3 000 zł netto.',
                ],
            },
        ],
    },
    'audyt-ux-sklepu-internetowego-checklista': {
        links: [
            {
                href: '/uslugi/audyt-e-commerce',
                title: 'Audyt e-commerce',
                description: 'UX to jeden z czterech obszarów audytu. Sprawdzamy całą ścieżkę zakupową i podajemy priorytety.',
            },
        ],
        // Same brief: the UX checklist sends the reader who wants the whole picture, not just the
        // interface, to the service page from the first paragraph.
        paragraphs: [
            {
                from: UX_CHECKLIST_INTRO,
                to: [
                    UX_CHECKLIST_INTRO,
                    ' Jeśli wolisz, żeby ocenił to ktoś z zewnątrz, sprawdź nasz ',
                    { text: 'audyt sklepu internetowego', href: '/uslugi/audyt-e-commerce' },
                    ' — obejmuje całą ścieżkę zakupową, a raport z priorytetami dostajesz w 5–7 dni.',
                ],
            },
        ],
    },
    'audyt-strony-internetowej-checklista': {
        links: [
            {
                href: '/uslugi/audyt-strony-internetowej',
                title: 'Audyt strony internetowej',
                description: 'Ten sam zakres, który przechodzisz w checkliście, robimy z danymi: treść, technika, SEO i konwersja.',
            },
            {
                href: '/uslugi/strony-www',
                title: 'Strony internetowe',
                description: 'Gdy audyt pokaże, że taniej zbudować od nowa: strony firmowe z CMS-em i szybkim ładowaniem.',
            },
        ],
    },
    'ile-kosztuje-audyt-strony-internetowej': {
        links: [
            {
                href: '/uslugi/audyt-strony-internetowej',
                title: 'Audyt strony internetowej',
                description: 'Stała cena i konkretny zakres. Zobacz, co dostajesz w raporcie i w jakim terminie.',
            },
            {
                href: '/uslugi/strony-www',
                title: 'Strony internetowe',
                description: 'Jeśli strona wymaga przebudowy: projekt, wdrożenie i migracja treści z zachowaniem adresów.',
            },
        ],
    },
    'tworzenie-stron-internetowych-przewodnik-od-a-do-z-dla-kreatywnych-przedsiebiorcow': {
        links: [
            {
                href: '/uslugi/strony-www',
                title: 'Strony internetowe',
                description: 'Cały proces z przewodnika prowadzony przez nas: brief, projekt, wdrożenie, SEO i szkolenie z edycji.',
            },
            {
                href: '/uslugi/e-commerce',
                title: 'E-commerce',
                description: 'Gdy ze strony firmowej ma wyrosnąć sklep: platforma, integracje i migracja bez utraty pozycji.',
            },
        ],
    },
};

/**
 * Contextual links to the three pages of the Google test (2026-12-12): Clarity,
 * CPS and the SSL article. One sentence in the body of each source article, with
 * the anchor the brief names; merged into the article's `sections` below, so the
 * insert is skipped when the CMS already links the target and stops applying when
 * an editor renames the heading it sits before.
 */
const SSL_ARTICLE = '/blog/ssl-co-to-jest-i-czy-jest-potrzebne-4-powody-dla-ktorych-powinienes-go-wlaczyc';
const CONTEXT_LINKS: Record<string, SectionFix[]> = {
    'audyt-ux-sklepu-internetowego-checklista': [
        {
            beforeHeading: 'Ile trwa audyt UX sklepu',
            blocks: [
                {
                    p: [
                        'Tabelę warto zestawić z tym, co klienci robią naprawdę. Pomagają w tym ',
                        { text: 'narzędzia do analizy zachowań użytkowników (np. Microsoft Clarity)', href: '/baza-wiedzy/clarity' },
                        ': mapy cieplne i nagrania sesji pokazują, w którym z tych miejsc ludzie się zatrzymują albo wracają.',
                    ],
                },
            ],
        },
    ],
    'audyt-e-commerce-checklista': [
        {
            beforeHeading: 'Ile trwa audyt e-commerce',
            blocks: [
                {
                    p: [
                        'Liczby z analityki i panelu sklepu mówią, gdzie klienci odpadają, ale nie dlaczego. Tę lukę wypełniają ',
                        { text: 'mapy cieplne i nagrania sesji (Microsoft Clarity)', href: '/baza-wiedzy/clarity' },
                        ', które pokazują zachowanie na konkretnym kroku ścieżki zakupowej.',
                    ],
                },
            ],
        },
    ],
    'audyt-strony-internetowej-checklista': [
        {
            beforeHeading: 'Ile trwa audyt strony internetowej',
            blocks: [
                {
                    p: [
                        'W punkcie „Technika” sprawdź też, czy ',
                        { text: 'certyfikat SSL', href: SSL_ARTICLE },
                        ' obejmuje każdą wersję adresu i czy strona nie ładuje zasobów przez http. Przy „Ścieżce kontaktu” pomaga z kolei ',
                        { text: 'Microsoft Clarity', href: '/baza-wiedzy/clarity' },
                        ': nagrania sesji pokazują, gdzie użytkownicy rezygnują z formularza.',
                    ],
                },
            ],
        },
    ],
    'sprzedaz-rosnie-koszyk-stoi-co-naprawde-napedza-polski-e-commerce': [
        {
            beforeHeading: '2. Powroty i baza klientów',
            blocks: [
                {
                    p: [
                        'Żeby zobaczyć, na którym polu checkoutu klienci się zatrzymują, zamiast zgadywać, obejrzyj ',
                        { text: 'nagrania sesji użytkowników', href: '/baza-wiedzy/clarity' },
                        ' z tego etapu.',
                    ],
                },
            ],
        },
    ],
    'roas-cac-ltv-w-performance-marketingu': [
        {
            beforeHeading: 'Najczęstsze błędy',
            blocks: [
                {
                    p: [
                        'Przy kampaniach i partnerach rozliczanych od transakcji przydaje się jeszcze ',
                        { text: 'CPS (koszt za sprzedaż)', href: '/baza-wiedzy/cps' },
                        ' – pokazuje, ile kosztuje jedno zamówienie, ale tak jak ROAS nie uwzględnia marży.',
                    ],
                },
            ],
        },
    ],
    'google-ads-dla-b2b-jak-zbierac-leady': [
        {
            beforeHeading: 'Najczęstsze błędy',
            blocks: [
                {
                    p: [
                        'W B2B sprzedaż domyka się zwykle poza stroną, dlatego ',
                        { text: 'model rozliczenia za sprzedaż (CPS)', href: '/baza-wiedzy/cps' },
                        ' rzadko pasuje do kampanii leadowych. Praktyczniej jest liczyć koszt kwalifikowanego leada i przypisywać mu wartość z CRM.',
                    ],
                },
            ],
        },
    ],
    'optymalizacja-budzetu-google-ads': [
        {
            beforeHeading: 'Najczęstsze błędy',
            blocks: [
                {
                    p: [
                        'W sklepie porównuj kampanie po tym, ile wynosi ',
                        { text: 'koszt za sprzedaż', href: '/baza-wiedzy/cps' },
                        ' i jaką marżę zostawia zamówienie, a nie po samym koszcie kliknięcia.',
                    ],
                },
            ],
        },
    ],
    'audyt-konta-google-ads-checklista': [
        {
            beforeHeading: 'Struktura konta i kampanii',
            blocks: [
                {
                    p: [
                        'Jeśli porównujesz kampanie po koszcie transakcji, sprawdź, czy ',
                        { text: 'CPS w raportach', href: '/baza-wiedzy/cps' },
                        ' liczy się z tych samych zakupów, które widać w panelu sklepu.',
                    ],
                },
            ],
        },
    ],
    'core-web-vitals-w-ecommerce': [
        {
            beforeHeading: 'Jak mierzyć efekt',
            blocks: [
                {
                    p: [
                        'Warunkiem wstępnym są ',
                        { text: 'HTTPS i certyfikat SSL', href: SSL_ARTICLE },
                        ': przeglądarki używają szybszych protokołów HTTP/2 i HTTP/3 tylko przy szyfrowanym połączeniu.',
                    ],
                },
            ],
        },
    ],
    'migracja-sklepu-bez-utraty-seo': [
        {
            beforeHeading: 'Najczęstsze błędy',
            blocks: [
                {
                    p: [
                        'Przed przełączeniem domeny sprawdź też ',
                        { text: 'certyfikat SSL', href: SSL_ARTICLE },
                        ' na nowym serwerze – musi obejmować wersję z www i bez, żeby przekierowania nie kończyły się ostrzeżeniem przeglądarki.',
                    ],
                },
            ],
        },
    ],
    'ile-trwa-stworzenie-strony-internetowej': [
        {
            beforeHeading: 'Najczęstsze błędy',
            blocks: [
                {
                    p: [
                        'W czasie na testy przed startem uwzględnij domenę, przekierowania i ',
                        { text: 'SSL', href: SSL_ARTICLE },
                        ' – bez certyfikatu przeglądarka oznaczy nową stronę jako niezabezpieczoną.',
                    ],
                },
            ],
        },
    ],
};

for (const [slug, fixes] of Object.entries(CONTEXT_LINKS)) {
    const config = blogSeoConfig[slug] ?? { links: [] };
    blogSeoConfig[slug] = { ...config, sections: [...(config.sections ?? []), ...fixes] };
}

export function getBlogSeoConfig(slug: string): BlogSeoConfig | undefined {
    return blogSeoConfig[slug];
}

const blockText = (block: PortableBlock) => block.children?.map((child) => child.text ?? '').join('') ?? '';

const isHeading = (block: PortableBlock) => block._type === 'block' && /^h[1-6]$/.test(block.style ?? '');

function fixHeading(block: PortableBlock, fixes: HeadingFix[]): PortableBlock {
    const fix = isHeading(block) ? fixes.find(({ from }) => from === blockText(block)) : undefined;
    if (!fix) return block;

    const [first] = block.children ?? [];
    return { ...block, style: fix.style ?? block.style, children: [{ ...first, text: fix.to, marks: [] }] };
}

const headingRank = (block: PortableBlock) => Number(block.style?.slice(1));

type InlineCell = {
    spans: Array<{ _type: 'span'; _key: string; text: string; marks: string[] }>;
    markDefs: Array<{ _type: string; _key: string; href: string }>;
};

/** Inline spans plus their link mark definitions, shared by body blocks and table cells. */
function inlineCell(parts: RichText, key: string): InlineCell {
    const list = typeof parts === 'string' ? [parts] : parts;
    const markDefs: InlineCell['markDefs'] = [];
    const spans = list.map((part, index) => {
        const spanKey = `${key}-${index}`;
        if (typeof part === 'string') return { _type: 'span' as const, _key: spanKey, text: part, marks: [] };
        markDefs.push({ _type: 'link', _key: `${spanKey}-link`, href: part.href });
        return { _type: 'span' as const, _key: spanKey, text: part.text, marks: [`${spanKey}-link`] };
    });
    return { spans, markDefs };
}

function toPortableText(blocks: AuthoredBlock[], keyPrefix: string): PortableBlock[] {
    return blocks.map((authored, index) => {
        const key = `${keyPrefix}-${index}`;
        if ('table' in authored) {
            const { head, rows } = authored.table;
            return {
                _type: 'table',
                _key: key,
                head: head.map((cell, cellIndex) => inlineCell(cell, `${key}-h${cellIndex}`)),
                rows: rows.map((row, rowIndex) => row.map((cell, cellIndex) => inlineCell(cell, `${key}-r${rowIndex}c${cellIndex}`))),
            };
        }
        const [style, value] = Object.entries(authored)[0] as ['h2' | 'h3' | 'p' | 'bullet' | 'number', RichText];
        const { spans: children, markDefs } = inlineCell(value, key);
        const list = style === 'bullet' || style === 'number' ? { listItem: style, level: 1 } : {};

        return { _type: 'block', _key: key, style: style === 'h2' || style === 'h3' ? style : 'normal', ...list, markDefs, children };
    });
}

const linkedHrefs = (blocks: PortableBlock[]) =>
    new Set(
        blocks
            .flatMap((block) => block.markDefs?.map(({ href }) => href) ?? [])
            .filter((href): href is string => typeof href === 'string'),
    );

function applySection(
    content: PortableBlock[],
    fix: SectionFix,
    keyPrefix: string,
    cmsHrefs: ReadonlySet<string>,
): PortableBlock[] {
    const anchorText = fix.replace ?? fix.beforeHeading;
    const start = content.findIndex((block) => isHeading(block) && blockText(block) === anchorText);
    if (start < 0) return content;

    const blocks = toPortableText(fix.blocks, keyPrefix);
    if (fix.replace) {
        const rank = headingRank(content[start]);
        const next = content.findIndex((block, index) => index > start && isHeading(block) && headingRank(block) <= rank);
        return [...content.slice(0, start), ...blocks, ...content.slice(next < 0 ? content.length : next)];
    }

    // Only a link the editor already wrote suppresses the insert; two overlays may each
    // add their own link to the same page (both were requested, neither is a duplicate).
    if ([...linkedHrefs(blocks)].some((href) => cmsHrefs.has(href))) return content;
    return [...content.slice(0, start), ...blocks, ...content.slice(start)];
}

function fixParagraph(block: PortableBlock, fixes: ParagraphFix[]): PortableBlock {
    const plain = block._type === 'block' && !isHeading(block);
    const fix = plain ? fixes.find(({ from }) => from === blockText(block)) : undefined;
    if (!fix) return block;

    if (typeof fix.to !== 'string') {
        // A rich replacement replaces the paragraph's spans *and* its mark definitions, so the
        // link the overlay adds is the only one in it.
        const { spans, markDefs } = inlineCell(fix.to, `${block._key ?? 'paragraph'}-fix`);
        return { ...block, children: spans, markDefs };
    }

    const [first] = block.children ?? [];
    return { ...block, children: [{ ...first, text: fix.to, marks: [] }] };
}

function faqBlocks({ heading, items }: FaqSection): PortableBlock[] {
    const block = (key: string, style: string, text: string): PortableBlock => ({
        _type: 'block',
        _key: key,
        style,
        markDefs: [],
        children: [{ _type: 'span', _key: `${key}-span`, text, marks: [] }],
    });

    return [
        block('seo-faq', 'h2', heading),
        ...items.flatMap(({ question, answer }, index) => [
            block(`seo-faq-${index}-q`, 'h3', question),
            block(`seo-faq-${index}-a`, 'normal', answer),
        ]),
    ];
}

function insertFaq(content: PortableBlock[], faq: FaqSection): PortableBlock[] {
    if (content.some((block) => isHeading(block) && blockText(block) === faq.heading)) return content;

    const index = content.findIndex((block) => isHeading(block) && blockText(block) === faq.beforeHeading);
    const at = index < 0 ? content.length : index;
    return [...content.slice(0, at), ...faqBlocks(faq), ...content.slice(at)];
}

/** Overlays the `blog-seo.ts` fixes on a post fetched from Sanity. */
export function applyBlogPostFixes<T extends BlogPostFields>(slug: string, post: T): T {
    const config = blogSeoConfig[slug];
    if (!post || !config) return post;

    const { title, description, heading, headings = [], sections = [], paragraphs = [], faq, body } = config;
    const cmsHrefs = linkedHrefs(post.content ?? []);
    const fixed = post.content
        ? sections.reduce((content, fix, index) => applySection(content, fix, `seo-${index}`, cmsHrefs), post.content)
        : post.content;
    const withFaq = fixed && faq ? insertFaq(fixed, faq) : fixed;

    return {
        ...post,
        title: heading ?? post.title,
        seoTitle: title ?? post.seoTitle,
        seoDescription: description ?? post.seoDescription,
        content: body ? toPortableText(body, 'seo') : withFaq?.map((block) => fixParagraph(fixHeading(block, headings), paragraphs)),
    };
}
