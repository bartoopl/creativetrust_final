/**
 * Code-side SEO overrides for knowledge-base entries, the counterpart of
 * blog-seo.ts. While a slug is listed here its fields below win over Sanity,
 * so edits to them in the Studio do not reach the site; delete the slug to
 * hand the entry back to the CMS. `title` stays in Sanity on purpose: the A–Z
 * list, breadcrumbs and DefinedTerm keep the short name, `headline` is the H1.
 */

type Inline = string | { text: string; href?: string; strong?: boolean };

type Block = {
    _type: 'block';
    _key: string;
    style: string;
    listItem?: 'bullet' | 'number';
    level?: number;
    markDefs: Array<{ _key: string; _type: 'link'; href: string }>;
    children: Array<{ _type: 'span'; _key: string; text: string; marks: string[] }>;
};

type TableCell = { spans: Array<{ _type: 'span'; _key: string; text: string; marks: string[] }>; markDefs: Block['markDefs'] };

/** GFM-style table, rendered by PortableTextContent and the Markdown twin. */
type Table = { _type: 'table'; _key: string; head: TableCell[]; rows: TableCell[][] };

type Draft =
    | { style: string; listItem?: 'bullet' | 'number'; parts: Inline[] }
    | { table: { head: Inline[][]; rows: Inline[][][] } };

/** A contextual paragraph placed before an existing block (matched on its text). */
type LinkInsert = { beforeText: string; blocks: Draft[] };

type KnowledgeBaseOverride = {
    headline?: string;
    shortDescription?: string;
    seoTitle?: string;
    seoDescription?: string;
    /** Replaces the CMS body entirely. */
    content?: Array<Block | Table>;
    /**
     * Contextual paragraphs injected into the body (CMS or `content` above), matched
     * on the text of the block they precede. Used for a single core link per entry
     * without rewriting the CMS text; a paragraph whose link already exists is skipped.
     */
    inserts?: LinkInsert[];
};

const h2 = (text: string): Draft => ({ style: 'h2', parts: [text] });
const h3 = (text: string): Draft => ({ style: 'h3', parts: [text] });
const p = (...parts: Inline[]): Draft => ({ style: 'normal', parts });
const bullet = (...parts: Inline[]): Draft => ({ style: 'normal', listItem: 'bullet', parts });
const numbered = (...parts: Inline[]): Draft => ({ style: 'normal', listItem: 'number', parts });
/** One cell is a string or inline parts (links, bold). */
const table = (head: Array<Inline | Inline[]>, ...rows: Array<Array<Inline | Inline[]>>): Draft => {
    const cell = (value: Inline | Inline[]): Inline[] => (Array.isArray(value) ? value : [value]);
    return { table: { head: head.map(cell), rows: rows.map((row) => row.map(cell)) } };
};

/** Inline parts → spans + the link definitions they point at; `key` keeps both unique. */
function inline(parts: Inline[], key: string): TableCell {
    const markDefs: Block['markDefs'] = [];
    const spans = parts.map((part, spanIndex) => {
        const value = typeof part === 'string' ? { text: part } : part;
        const marks: string[] = value.strong ? ['strong'] : [];
        if (value.href) {
            const linkKey = `l${key}-${spanIndex}`;
            markDefs.push({ _key: linkKey, _type: 'link', href: value.href });
            marks.push(linkKey);
        }
        return { _type: 'span' as const, _key: `s${key}-${spanIndex}`, text: value.text, marks };
    });
    return { spans, markDefs };
}

/** Portable Text needs stable keys; position in the entry is enough for static content. */
function portableText(drafts: Draft[]): Array<Block | Table> {
    return drafts.map((draft, index) => {
        if ('table' in draft) {
            return {
                _type: 'table',
                _key: `b${index}`,
                head: draft.table.head.map((cell, cellIndex) => inline(cell, `${index}h${cellIndex}`)),
                rows: draft.table.rows.map((row, rowIndex) => row.map((cell, cellIndex) => inline(cell, `${index}r${rowIndex}c${cellIndex}`))),
            };
        }
        const { spans: children, markDefs } = inline(draft.parts, String(index));
        return { _type: 'block', _key: `b${index}`, style: draft.style, ...(draft.listItem ? { listItem: draft.listItem, level: 1 } : {}), markDefs, children };
    });
}

const overrides: Record<string, KnowledgeBaseOverride> = {
    // Core links (2026-11-16): these entries bring the most impressions without a
    // single contextual link, so one paragraph points at the service page.
    'marketing-automation': {
        inserts: [
            {
                beforeText: 'Przykłady zastosowania Marketing Automation',
                blocks: [
                    p(
                        'Automatyzacja porządkuje komunikację, ale jej wynik zależy od danych o zamówieniach i zachowaniu klientów. W sklepie punktem wyjścia bywa ',
                        { text: 'audyt sklepu internetowego', href: '/uslugi/audyt-e-commerce' },
                        ', który pokazuje, na którym kroku klienci rezygnują i co naprawić najpierw.',
                    ),
                ],
            },
        ],
    },
    webinar: {
        inserts: [
            {
                beforeText: 'Podsumowanie',
                blocks: [
                    p(
                        'Webinary najczęściej pracują na leady i sprzedaż, a ta domyka się później na stronie lub w sklepie. Gdy kampania ma prowadzić do zamówień, łączymy ją z ',
                        { text: 'usługi e-commerce', href: '/uslugi/e-commerce' },
                        ' – od koszyka po pomiar wyniku.',
                    ),
                ],
            },
        ],
    },
    'sales-manago': {
        headline: 'SALESmanago – co to jest i jak działa platforma marketing automation',
        shortDescription:
            'SALESmanago to platforma marketing automation dla firm, które chcą efektywnie zarządzać relacjami z klientami i personalizować marketing.',
        content: portableText([
            p(
                'SALESmanago to polska platforma marketing automation z wbudowaną bazą danych klientów (CDP). Zbiera informacje o kontaktach ze strony, sklepu, e-maili i innych kanałów, łączy je w jeden profil klienta i na tej podstawie automatycznie wysyła spersonalizowane wiadomości: e-maile, SMS-y, powiadomienia web push i rekomendacje produktów.',
            ),

            h2('Co to jest SALESmanago'),
            p(
                'SALESmanago to jedna z najbardziej zaawansowanych platform do automatyzacji marketingu, skierowana do firm, które chcą efektywnie zarządzać relacjami z klientami oraz personalizować swoje działania marketingowe. Platforma łączy różnorodne funkcje w jednym systemie, wspierając sprzedaż, marketing i obsługę klienta.',
            ),
            p('Działa w chmurze i zbiera dane o kontaktach w jednym miejscu, a na ich podstawie uruchamia automatyczne działania. W praktyce obejmuje to:'),
            bullet({ text: 'Segmentację kontaktów', strong: true }, ' – precyzyjne grupowanie klientów na podstawie ich zachowań, preferencji czy danych demograficznych.'),
            bullet({ text: 'Personalizację w czasie rzeczywistym', strong: true }, ' – dostosowanie treści na stronie, w e-mailach czy reklamach w oparciu o historię użytkownika.'),
            bullet({ text: 'Automatyzację kampanii e-mailowych', strong: true }, ' – spersonalizowane kampanie dopasowane do cyklu życia klienta.'),
            bullet({ text: 'Zarządzanie leadami', strong: true }, ' – identyfikację potencjalnych klientów i ich ocenę (lead scoring).'),
            bullet({ text: 'Analitykę i raportowanie', strong: true }, ' – szczegółowe raporty z kampanii i analizę ich efektywności.'),

            h2('Najważniejsze funkcje'),
            h3('Customer Data Platform (CDP)'),
            p('SALESmanago integruje dane klientów z różnych kanałów, tworząc pełny obraz ich zachowań i preferencji. Centralizacja danych wspiera efektywność działań marketingowych.'),
            h3('Marketing automation'),
            p('Platforma pozwala tworzyć wieloetapowe scenariusze marketingowe, takie jak kampanie lead nurturing, przypomnienia o porzuconym koszyku czy rekomendacje produktów.'),
            h3('E-mail i SMS marketing'),
            p('Kampanie e-mailowe i SMS-owe mogą być w pełni zautomatyzowane i personalizowane – treść, moment wysyłki i kanał zależą od zachowania odbiorcy.'),
            h3('Integracja z e-commerce'),
            p('SALESmanago wspiera integrację z popularnymi platformami e-commerce, co umożliwia m.in. analizę zachowań zakupowych i rekomendacje produktów w czasie rzeczywistym.'),
            p(
                'Automatyzacja działa tym lepiej, im spójniejsze są dane o zamówieniach. W sklepie punktem wyjścia bywa ',
                { text: 'audyt e-commerce', href: '/uslugi/audyt-e-commerce' },
                ', który pokazuje, gdzie klienci odpadają i które scenariusze mają sens w pierwszej kolejności.',
            ),
            h3('Analityka predykcyjna'),
            p('Dzięki sztucznej inteligencji platforma przewiduje zachowania klientów, pomagając marketerom podejmować bardziej świadome decyzje.'),
            h3('Dlaczego warto używać SALESmanago'),
            bullet({ text: 'Skalowalność:', strong: true }, ' platforma sprawdza się w małych, średnich i dużych firmach.'),
            bullet({ text: 'Personalizacja:', strong: true }, ' komunikacja dopasowana do segmentu i historii klienta zamiast jednej wiadomości do całej bazy.'),
            bullet({ text: 'Oszczędność czasu:', strong: true }, ' automatyzacja rutynowych działań pozwala skupić się na strategii.'),
            bullet({ text: 'Wsparcie sprzedaży:', strong: true }, ' narzędzia do analizy i segmentacji pomagają identyfikować najbardziej obiecujących klientów.'),
            bullet({ text: 'Lepsze relacje z klientami:', strong: true }, ' komunikacja dopasowana do potrzeb klienta, a nie do kalendarza wysyłek.'),
            h3('Przykłady zastosowania'),
            bullet({ text: 'E-commerce:', strong: true }, ' automatyczne przypomnienia o porzuconych koszykach i rekomendacje produktów.'),
            bullet({ text: 'Branża B2B:', strong: true }, ' lead scoring i kampanie nurturingowe, które przekazują handlowcom kontakty gotowe do rozmowy.'),
            bullet({ text: 'Eventy i konferencje:', strong: true }, ' zarządzanie bazą kontaktów i automatyczne przypomnienia o wydarzeniach.'),

            h2('Jak działa SALESmanago w praktyce'),
            p(
                'Praca z platformą opiera się na prostym schemacie: zdarzenie, warunek, akcja. Zdarzeniem może być wizyta na stronie, dodanie produktu do koszyka, zakup albo brak aktywności przez określony czas. Warunek zawęża grupę odbiorców, np. do klientów z danego segmentu, a akcja to wysłanie wiadomości, dodanie tagu, zmiana punktacji kontaktu albo powiadomienie handlowca.',
            ),
            p('Najczęściej wdrażane scenariusze w sklepie internetowym wyglądają tak:'),
            table(
                ['Scenariusz', 'Co go uruchamia', 'Co robi platforma'],
                ['Powitanie nowego kontaktu', 'Zapis do newslettera lub rejestracja konta', 'Wysyła serię wiadomości powitalnych i zbiera pierwsze preferencje'],
                ['Porzucony koszyk', 'Produkty w koszyku bez złożonego zamówienia', 'Przypomina o koszyku e-mailem, SMS-em lub web pushem'],
                ['Porzucone przeglądanie', 'Oglądanie produktów lub kategorii bez dodania do koszyka', 'Pokazuje oglądane produkty i podobne propozycje'],
                ['Po zakupie', 'Złożone zamówienie', 'Prosi o opinię i proponuje produkty uzupełniające'],
                ['Reaktywacja', 'Brak zakupu lub aktywności przez wybrany czas', 'Przypomina o marce i sprawdza, czy kontakt nadal jest zainteresowany'],
                ['Lead scoring (B2B)', 'Aktywność kontaktu: wizyty, pobrania, otwarcia wiadomości', 'Nalicza punkty i przekazuje gorące kontakty do działu sprzedaży'],
            ),
            p(
                'Krok po kroku, od mapy danych po pierwsze scenariusze, opisujemy wdrożenie w artykule ',
                { text: 'wdrożenie SALESmanago dla e-commerce', href: '/blog/wdrozenie-salesmanago-dla-ecommerce' },
                ', a szerzej o samej automatyzacji – w haśle ',
                { text: 'marketing automation', href: '/baza-wiedzy/marketing-automation' },
                '.',
            ),

            h2('Ile kosztuje SALESmanago'),
            p('Na koszt korzystania z SALESmanago składają się dwie części: licencja na platformę oraz praca nad wdrożeniem i rozwojem automatyzacji. Aktualną cenę licencji dla swojej firmy najlepiej potwierdzić w indywidualnej ofercie.'),
            p('Żeby wycena była miarodajna, warto przygotować wcześniej:'),
            bullet('wielkość bazy kontaktów i tempo jej wzrostu,'),
            bullet('kanały, w których chcesz komunikować się z klientami,'),
            bullet('systemy do zintegrowania, np. sklep internetowy lub CRM,'),
            bullet('listę scenariuszy, które mają działać od pierwszego dnia.'),
            p('Koszt wdrożenia zależy przede wszystkim od zakresu: liczby integracji, segmentów i scenariuszy oraz stanu danych, z których platforma ma korzystać.'),

            h2('SALESmanago a inne platformy marketing automation'),
            p('Platformy marketing automation różnią się nie tyle listą funkcji, ile tym, jak dobrze pasują do danych i procesów konkretnej firmy. Mocną stroną SALESmanago jest połączenie w jednym systemie danych o klientach (CDP), automatyzacji, personalizacji i analityki predykcyjnej.'),
            p('Porównując SALESmanago z innymi narzędziami, sprawdź przede wszystkim:'),
            bullet({ text: 'Dane', strong: true }, ' – czy platforma połączy informacje ze strony, sklepu i CRM w jeden profil klienta.'),
            bullet({ text: 'Integracje', strong: true }, ' – czy współpracuje z systemami, których już używasz.'),
            bullet({ text: 'Kanały', strong: true }, ' – czy obsłuży wszystkie miejsca kontaktu z klientem, nie tylko e-mail.'),
            bullet({ text: 'Skalę', strong: true }, ' – czy poradzi sobie z rosnącą bazą kontaktów i liczbą scenariuszy.'),
            bullet({ text: 'Zespół', strong: true }, ' – kto będzie tworzyć i rozwijać automatyzacje po wdrożeniu.'),

            h2('Wdrożenie SALESmanago z agencją'),
            p(
                'Samo konto w platformie nie daje efektów – wynik zależy od danych, segmentów i scenariuszy. CreativeTrust jest partnerem SALESmanago od 2024 roku i prowadzi ',
                { text: 'wdrożenia SALESmanago', href: '/uslugi/wdrozenie-salesmanago' },
                ' od audytu po rozwój automatyzacji:',
            ),
            numbered({ text: 'Audyt i architektura', strong: true }, ' – dane, źródła leadów, integracje i miejsce, w którym automatyzacja da największy zwrot.'),
            numbered({ text: 'Konfiguracja', strong: true }, ' – konto, tracking, segmenty, zdarzenia i podstawowe reguły scoringowe.'),
            numbered({ text: 'Scenariusze i lejki', strong: true }, ' – welcome flow, lead nurturing i odzyskiwanie kontaktu.'),
            numbered({ text: 'Pomiar i rozwój', strong: true }, ' – raportowanie, testy i optymalizacja.'),
            p('Szerszy zakres, w tym integracje CRM i AI w kampaniach, opisujemy na stronie usługi ', { text: 'marketing automation dla firm', href: '/uslugi/marketing-automation' }, '.'),
            p(
                'Jeśli prowadzisz sklep i nie wiesz jeszcze, czy automatyzacja to dobry kolejny krok, zacznij od audytu e-commerce. Sprawdzamy dane o klientach i zamówieniach, analitykę, ścieżkę zakupową i komunikację, a w raporcie wskazujemy, które scenariusze mają sens w pierwszej kolejności. Audyt kosztuje 3 000 zł netto, raport z roadmapą dostajesz w 5–7 dni roboczych, a po Twojej stronie są 2 godziny wywiadu.',
            ),

            h2('FAQ'),
            h3('Do czego służy SALESmanago?'),
            p('Do zbierania danych o klientach w jednym miejscu i automatycznej, spersonalizowanej komunikacji z nimi: e-mailem, SMS-em, web pushem i na stronie. Platforma wspiera marketing, sprzedaż i obsługę klienta, zarówno w e-commerce, jak i w B2B.'),
            h3('Czy SALESmanago nadaje się dla małego sklepu internetowego?'),
            p('Może, jeśli sklep ma bazę kontaktów, którą chce rozwijać, i zasoby, żeby prowadzić automatyzacje po wdrożeniu. Przy bardzo małej bazie lub braku osoby odpowiedzialnej za komunikację lepiej zacząć od kilku podstawowych scenariuszy i rozbudowywać je stopniowo.'),
            h3('Ile trwa wdrożenie SALESmanago?'),
            p('To zależy od zakresu: liczby integracji, stanu danych i liczby scenariuszy na start. Podstawowa konfiguracja z kilkoma scenariuszami jest znacznie krótsza niż wdrożenie z integracją CRM, wieloma kanałami i lead scoringiem. Harmonogram ustala się po audycie danych i procesów.'),
            h3('Czym różni się SALESmanago od zwykłego narzędzia do newslettera?'),
            p('Narzędzie do newslettera wysyła kampanie do list kontaktów. SALESmanago łączy dane z wielu źródeł w profil klienta, śledzi jego zachowanie na stronie i automatycznie dobiera treść, kanał i moment komunikacji.'),
            h3('Jak SALESmanago podchodzi do zgód marketingowych i RODO?'),
            p('Platforma przechowuje informacje o zgodach przy profilu kontaktu i pozwala wysyłać komunikację tylko do osób, które ją wyraziły. Za poprawne zbieranie zgód, treść klauzul i politykę prywatności odpowiada jednak firma, która z platformy korzysta – warto to uporządkować przed startem wysyłek.'),
            h3('Czy SALESmanago integruje się ze sklepem internetowym?'),
            p('Tak. Platforma ma integracje z popularnymi platformami e-commerce, a przy niestandardowych sklepach dane przekazuje się przez API. Integracja jest podstawą scenariuszy takich jak porzucony koszyk czy rekomendacje produktów.'),
        ]),
    },
    // SEO expansion (2026-12-12): ranks 27–57 for „clarity” / „microsoft clarity”.
    // The body leaves the CMS: answer first, table, FAQ, audit CTA.
    clarity: {
        headline: 'Microsoft Clarity – co to jest i jak działa?',
        shortDescription: 'Microsoft Clarity to darmowe narzędzie do analizy zachowań użytkowników: mapy cieplne, nagrania sesji i sygnały frustracji.',
        seoDescription:
            'Microsoft Clarity – co to jest i jak działa? Mapy cieplne, nagrania sesji, rage clicks, instalacja krok po kroku i porównanie z Google Analytics 4.',
        content: portableText([
            p(
                'Microsoft Clarity to darmowe narzędzie Microsoftu do analizy zachowań użytkowników na stronie internetowej. Pokazuje, gdzie ludzie klikają, jak daleko przewijają i w którym miejscu się gubią – za pomocą map cieplnych, nagrań sesji i automatycznie wykrywanych sygnałów frustracji, takich jak rage clicks.',
            ),
            p(
                'Clarity nie zastępuje klasycznej analityki. Google Analytics odpowiada na pytanie „ile i skąd”, a Clarity na pytanie „dlaczego”: pozwala zobaczyć, co dokładnie robił użytkownik, zanim opuścił stronę albo porzucił formularz.',
            ),

            h2('Co to jest Microsoft Clarity'),
            p(
                'Clarity to narzędzie z grupy analityki behawioralnej (ang. behavioral analytics). Zbiera dane o interakcjach na stronie – kliknięciach, ruchach przewijania, przejściach między podstronami – i prezentuje je w formie wizualnej, zamiast samych liczb w tabelach. Działa w przeglądarce, po dodaniu krótkiego skryptu śledzącego do kodu strony.',
            ),
            p('Najczęściej korzystają z niego:'),
            bullet({ text: 'właściciele sklepów internetowych', strong: true }, ' – żeby zobaczyć, gdzie klienci utykają na karcie produktu, w koszyku i w checkoutcie,'),
            bullet({ text: 'zespoły marketingu', strong: true }, ' – żeby sprawdzić, czy landing page z kampanii prowadzi użytkownika do formularza,'),
            bullet({ text: 'projektanci UX i deweloperzy', strong: true }, ' – żeby znaleźć elementy, które wyglądają na klikalne, ale nie działają, oraz błędy widoczne tylko na części urządzeń.'),

            h2('Jak działa Microsoft Clarity'),
            p(
                'Po zainstalowaniu skryptu Clarity zapisuje przebieg wizyt: co użytkownik widział, w co kliknął, jak przewijał i gdzie zakończył sesję. Dane trafiają do panelu projektu, gdzie można je oglądać w trzech głównych widokach: pulpicie z podsumowaniem, mapach cieplnych i nagraniach. Dane można filtrować, np. po urządzeniu, źródle ruchu, kraju, adresie podstrony albo po tym, czy w sesji wystąpił sygnał frustracji.',
            ),
            p(
                'Domyślnie Clarity maskuje treści wpisywane w pola formularzy, więc w nagraniach nie widać haseł, adresów e-mail ani danych do płatności. Poziom maskowania można zaostrzyć dla całej strony albo wybranych elementów.',
            ),

            h2('Najważniejsze funkcje Clarity'),
            h3('Mapy cieplne (heatmaps)'),
            p(
                'Mapa kliknięć pokazuje, które elementy przyciągają najwięcej kliknięć, a mapa przewijania – do którego miejsca dociera dana część odwiedzających. Na mapach od razu widać, czy najważniejsza treść i przycisk CTA są w ogóle oglądane oraz czy użytkownicy klikają w elementy, które nie są linkami.',
            ),
            h3('Nagrania sesji'),
            p(
                'Nagranie odtwarza wizytę konkretnego użytkownika krok po kroku: ruch kursora, kliknięcia, przewijanie i przejścia między podstronami. To najszybszy sposób, żeby zrozumieć, dlaczego ktoś porzucił koszyk albo nie wysłał formularza – zamiast zgadywać na podstawie samych wskaźników.',
            ),
            h3('Sygnały frustracji: rage clicks, dead clicks, quick backs'),
            p(
                'Clarity automatycznie oznacza sesje, w których wystąpiły typowe objawy problemów. Rage clicks to wielokrotne, szybkie klikanie w ten sam element, dead clicks – kliknięcia, po których nic się nie dzieje, a quick backs – szybki powrót z podstrony, która nie spełniła oczekiwań. Do tego dochodzi nadmierne przewijanie i błędy JavaScript. Filtrując nagrania po tych sygnałach, w kilka minut trafiasz na sesje, które warto obejrzeć w pierwszej kolejności.',
            ),
            h3('Pulpit i segmenty'),
            p(
                'Pulpit zbiera najważniejsze metryki zachowań w jednym miejscu, a segmenty pozwalają zapisać filtry, do których wracasz regularnie, np. „użytkownicy mobilni z kampanii Google Ads, którzy weszli do koszyka”.',
            ),

            h2('Microsoft Clarity a Google Analytics 4'),
            p(
                'Oba narzędzia się uzupełniają i najlepiej działają razem. ',
                { text: 'Google Analytics', href: '/baza-wiedzy/google-analytics' },
                ' mierzy ruch, źródła i konwersje, a Clarity pokazuje zachowanie, które za tymi liczbami stoi. Clarity można połączyć z GA4, żeby z poziomu nagrań widzieć kontekst z analityki.',
            ),
            table(
                ['Kryterium', 'Microsoft Clarity', 'Google Analytics 4'],
                ['Główne pytanie', 'Dlaczego użytkownik zachował się tak, a nie inaczej?', 'Ilu użytkowników, skąd przyszli i ile było konwersji?'],
                ['Rodzaj danych', 'Jakościowe: mapy cieplne, nagrania, sygnały frustracji', 'Ilościowe: zdarzenia, sesje, konwersje, przychód'],
                ['Typowe zastosowanie', 'Diagnoza problemów UX na konkretnych podstronach', 'Ocena kanałów marketingowych i wyników sprzedaży'],
                ['Nagrania sesji', 'Tak', 'Nie'],
                ['Atrybucja kampanii', 'Podstawowe filtry źródła ruchu', 'Pełne raporty pozyskania i atrybucji'],
                ['Koszt', 'Bezpłatne', 'Bezpłatna wersja standardowa, płatna GA4 360'],
            ),
            p(
                'W praktyce schemat pracy wygląda tak: w GA4 znajdujesz podstronę lub krok ścieżki, na którym spada konwersja, a w Clarity oglądasz nagrania i mapy cieplne tej podstrony, żeby zrozumieć przyczynę.',
            ),

            h2('Jak zainstalować Microsoft Clarity'),
            numbered('Zaloguj się na clarity.microsoft.com kontem Microsoft, Google lub Facebook i utwórz nowy projekt z adresem strony.'),
            numbered(
                'Dodaj kod śledzący: wklej skrypt do sekcji <head> strony, użyj ',
                { text: 'Google Tag Managera', href: '/baza-wiedzy/google-tag-manager' },
                ' albo gotowej integracji dla swojej platformy (np. wtyczki do WordPressa).',
            ),
            numbered('Skonfiguruj zgodę na cookies: w Unii Europejskiej Clarity powinno zbierać dane zgodnie z wyborem użytkownika w banerze zgód, tak jak pozostałe narzędzia analityczne.'),
            numbered('Ustaw maskowanie treści, jeśli na stronie pojawiają się dane osobowe poza polami formularzy.'),
            numbered('Połącz projekt z Google Analytics 4 i odczekaj, aż pojawią się pierwsze nagrania – zwykle to kwestia kilku godzin od wdrożenia.'),

            h2('Jak analizować dane z Clarity'),
            p('Najwięcej daje praca z konkretnym pytaniem zamiast oglądania przypadkowych nagrań:'),
            bullet({ text: 'Zacznij od podstron z pieniędzmi', strong: true }, ' – karta produktu, koszyk, checkout, formularz kontaktowy, landing page z kampanii.'),
            bullet({ text: 'Filtruj po sygnałach frustracji', strong: true }, ' – sesje z rage clicks i dead clicks najszybciej pokazują błędy i mylące elementy.'),
            bullet({ text: 'Porównuj urządzenia', strong: true }, ' – mapa przewijania na telefonie często wygląda zupełnie inaczej niż na komputerze.'),
            bullet({ text: 'Zapisuj wnioski jako hipotezy', strong: true }, ' – np. „użytkownicy nie widzą kosztów dostawy przed koszykiem” – i sprawdzaj je zmianą na stronie.'),
            bullet({ text: 'Wracaj po zmianie', strong: true }, ' – porównaj mapy i sygnały frustracji przed i po wdrożeniu poprawki.'),
            p(
                'Typowe problemy, które wychodzą w nagraniach, opisujemy w artykule ',
                { text: 'dlaczego klienci porzucają koszyki i jak temu zapobiec', href: '/blog/dlaczego-klienci-porzucaja-koszyki-i-jak-temu-zapobiec' },
                ', a pełną listę kontrolną UX – w ',
                { text: 'checkliście audytu UX sklepu internetowego', href: '/blog/audyt-ux-sklepu-internetowego-checklista' },
                '.',
            ),

            h2('Zalety i ograniczenia Clarity'),
            h3('Zalety'),
            bullet('Narzędzie jest bezpłatne, więc można je wdrożyć bez budżetu i bez zobowiązań.'),
            bullet('Mapy cieplne i nagrania w jednym panelu, bez łączenia kilku usług.'),
            bullet('Automatyczne wykrywanie sygnałów frustracji skraca czas szukania problemów.'),
            bullet('Proste wdrożenie: skrypt, Google Tag Manager albo gotowa integracja.'),
            h3('Ograniczenia'),
            bullet('To nie jest narzędzie do atrybucji i raportowania sprzedaży – do tego potrzebujesz GA4 lub danych ze sklepu.'),
            bullet('Nagrania pokazują zachowanie, ale nie powód podany przez użytkownika; wnioski trzeba weryfikować zmianą i pomiarem.'),
            bullet('Wymaga poprawnie skonfigurowanej zgody na cookies i przemyślanego maskowania danych.'),
            bullet('Przy dużym ruchu bez planu analizy łatwo utonąć w nagraniach – potrzebne są segmenty i konkretne pytania.'),

            h2('Clarity w audycie sklepu internetowego'),
            p(
                'Dane z Clarity są jednym ze źródeł, z których korzystamy w ',
                { text: 'audycie e-commerce', href: '/uslugi/audyt-e-commerce' },
                '. Łączymy je z analityką, danymi o zamówieniach i przeglądem zaplecza sklepu, żeby wskazać, gdzie sklep traci sprzedaż i co naprawić najpierw. Audyt kosztuje 3 000 zł netto, a raport z roadmapą dostajesz w 5–7 dni roboczych. Po Twojej stronie są 2 godziny wywiadu i nadanie dostępów w trybie tylko do odczytu – resztę pracy wykonujemy my.',
            ),
            p(
                'Jeśli Clarity nie jest jeszcze wdrożone, w ramach audytu wskazujemy, jak je skonfigurować, żeby kolejne decyzje o zmianach na stronie opierały się na obserwacji zachowań, a nie na przeczuciu.',
            ),

            h2('FAQ'),
            h3('Czy Microsoft Clarity jest darmowe?'),
            p('Tak. Microsoft Clarity jest bezpłatne – mapy cieplne, nagrania sesji i sygnały frustracji są dostępne bez wykupywania planu.'),
            h3('Czy Clarity spowalnia stronę?'),
            p(
                'Skrypt Clarity ładuje się asynchronicznie, więc nie blokuje wyświetlania treści. Jak każdy dodatkowy skrypt zewnętrzny warto go jednak uwzględnić przy pomiarze szybkości strony i ładować przez menedżer tagów lub po uzyskaniu zgody.',
            ),
            h3('Czy Microsoft Clarity jest zgodne z RODO?'),
            p(
                'Clarity może być używane zgodnie z RODO, jeśli zbiera dane po wyrażeniu zgody na cookies analityczne, ma włączone maskowanie danych osobowych, a polityka prywatności strony informuje o jego użyciu. Ostateczną ocenę zgodności warto skonsultować z osobą odpowiedzialną za ochronę danych w firmie.',
            ),
            h3('Czym Clarity różni się od Hotjara?'),
            p(
                'Oba narzędzia oferują mapy cieplne i nagrania sesji. Clarity jest w pełni bezpłatne i skupia się na analizie zachowań, a Hotjar ma płatne plany i dodatkowe moduły, np. ankiety i wywiady z użytkownikami. Wybór zależy od tego, czy potrzebujesz tylko obserwacji zachowań, czy także bezpośredniego feedbacku.',
            ),
            h3('Czy Clarity zastąpi Google Analytics?'),
            p(
                'Nie. Clarity pokazuje, jak użytkownicy zachowują się na stronie, ale nie zastępuje raportów o źródłach ruchu, konwersjach i przychodzie. Najlepiej używać obu narzędzi razem i połączyć je ze sobą.',
            ),
            h3('Jak szybko pojawiają się dane w Clarity?'),
            p('Pierwsze nagrania pojawiają się zwykle w ciągu kilku godzin od poprawnego wdrożenia skryptu. Mapy cieplne nabierają wartości, gdy podstrona zbierze więcej wizyt.'),
        ]),
    },
    cps: {
        headline: 'CPS (Cost Per Sale) – co to jest i jak obliczyć',
        seoDescription:
            'CPS (Cost Per Sale) to koszt jednej sprzedaży. CPS = koszt kampanii / liczba sprzedaży. Zobacz przykład obliczenia i porównanie z CPA i ROAS.',
        content: portableText([
            p(
                'CPS (Cost Per Sale) to koszt pozyskania jednej sprzedaży: dzielisz koszt kampanii przez liczbę sprzedaży, które przyniosła. Tak samo nazywa się model rozliczeń, w którym reklamodawca płaci wydawcy lub partnerowi wyłącznie za zrealizowaną sprzedaż, a nie za wyświetlenia czy kliknięcia.',
            ),

            h2('Co to jest CPS'),
            p('CPS (ang. Cost Per Sale) to koszt uzyskania jednej sprzedaży, a zarazem model rozliczeń w marketingu internetowym, w którym reklamodawca płaci tylko za sprzedaż zrealizowaną dzięki kampanii. W przeciwieństwie do modelu CPC płatność następuje dopiero po wygenerowaniu rzeczywistego przychodu.'),
            p('CPS opiera się na efektywności – jeśli reklama nie przyniesie sprzedaży, reklamodawca nie ponosi kosztu. Ten model jest często stosowany w:'),
            bullet('programach afiliacyjnych,'),
            bullet('marketingu partnerskim,'),
            bullet('działaniach performance marketingowych.'),
            p(
                'Warto rozróżnić dwa znaczenia skrótu. CPS jako ',
                { text: 'wskaźnik', strong: true },
                ' liczysz dla każdej kampanii, także rozliczanej za kliknięcia – pokazuje, ile realnie kosztuje Cię jedna transakcja. CPS jako ',
                { text: 'model rozliczeń', strong: true },
                ' oznacza umowę, w której stawka za sprzedaż jest ustalona z góry, najczęściej jako procent wartości zamówienia albo stała kwota.',
            ),

            h2('Wzór i przykład obliczenia'),
            p({ text: 'CPS = koszt kampanii / liczba sprzedaży', strong: true }),
            p('Jeśli wydasz 1000 zł i uzyskasz 50 sprzedaży, Twój CPS wynosi 20 zł (1000 zł / 50 = 20 zł).'),
            p(
                'Do kosztu kampanii wliczaj wszystko, co trzeba było wydać, żeby sprzedaż się wydarzyła: budżet mediowy, prowizje partnerów, koszt narzędzi i obsługi kampanii. Liczba sprzedaży to transakcje przypisane do kampanii w wybranym modelu atrybucji – dlatego ten sam CPS może wyglądać inaczej w panelu reklamowym, w ',
                { text: 'Google Analytics', href: '/baza-wiedzy/google-analytics' },
                ' i w danych sklepu.',
            ),
            p('Poniższa tabela pokazuje, jak liczyć CPS w kilku przykładowych sytuacjach (dane przykładowe, do samodzielnego przeliczenia):'),
            table(
                ['Sytuacja', 'Koszt', 'Liczba sprzedaży', 'CPS'],
                ['Kampania rozliczana za kliknięcia', '2 000 zł budżetu', '40', '50 zł'],
                ['Program afiliacyjny, prowizja 10% od zamówienia o wartości 300 zł', '30 zł prowizji za każde zamówienie', '1', '30 zł'],
                ['Kampania + obsługa', '1 500 zł budżetu + 500 zł obsługi', '25', '80 zł'],
                ['Kampania bez sprzedaży', '800 zł budżetu', '0', 'nie da się policzyć – koszt bez efektu'],
            ),
            p(
                'Ostatni wiersz pokazuje główną różnicę między wskaźnikiem a modelem. W kampanii rozliczanej za kliknięcia koszt ponosisz zawsze, a w modelu CPS płacisz dopiero wtedy, gdy sprzedaż faktycznie nastąpi.',
            ),

            h2('Jaki CPS jest opłacalny'),
            p(
                'Nie ma jednej „dobrej” wartości CPS – opłacalność zależy od marży i wartości klienta. Punkt odniesienia wyznacza maksymalny CPS, czyli kwota, jaką możesz wydać na sprzedaż bez straty:',
            ),
            p({ text: 'maksymalny CPS = średnia wartość zamówienia × marża brutto (%) − pozostałe koszty realizacji zamówienia', strong: true }),
            p(
                'Przykład: przy zamówieniu za 200 zł, marży brutto 40% i 20 zł kosztów pakowania i obsługi maksymalny CPS wynosi 60 zł (200 × 0,4 − 20). Każda kampania z CPS poniżej tej kwoty zarabia na pierwszym zamówieniu, a powyżej – musi się zwrócić na kolejnych zakupach tego samego klienta. Wtedy do oceny potrzebny jest już ',
                { text: 'ROI', href: '/baza-wiedzy/roi' },
                ' i wartość klienta w czasie (LTV).',
            ),

            h2('CPS a CPA i ROAS'),
            p(
                'CPS jest węższy niż ',
                { text: 'CPA', href: '/baza-wiedzy/cpa' },
                ': CPA liczy koszt dowolnej konwersji, np. zakupu, zapisu do newslettera lub wypełnienia formularza, a CPS wyłącznie sprzedaży. Jeśli jedyną mierzoną konwersją jest zakup, oba wskaźniki dają ten sam wynik.',
            ),
            p('ROAS odpowiada na inne pytanie: pokazuje relację przychodu do kosztu reklamy. Gdy kampania za 1000 zł przyniesie 50 sprzedaży o średniej wartości 100 zł, przychód wyniesie 5000 zł, CPS – 20 zł, a ROAS – 5 (500%).'),
            p(
                'Żaden z tych wskaźników nie pokazuje jeszcze zysku, bo nie uwzględnia marży. Więcej o tym w artykule ',
                { text: 'ROAS, CAC i LTV: które metryki naprawdę pokazują opłacalność marketingu', href: '/blog/roas-cac-ltv-w-performance-marketingu' },
                '.',
            ),

            h2('Kiedy stosować model CPS'),
            p('CPS najlepiej sprawdza się w e-commerce i wszędzie tam, gdzie sprzedaż można precyzyjnie przypisać do źródła. To dobry model dla marek, które chcą maksymalnie kontrolować ROI i płacić tylko za faktyczne wyniki sprzedażowe.'),
            h3('CPS w programach afiliacyjnych'),
            p(
                'W afiliacji stawkę CPS ustala się zwykle na dwa sposoby: jako procent od wartości zamówienia albo jako stałą kwotę za każdą sprzedaż. Prowizja procentowa rośnie razem z koszykiem, więc lepiej pasuje do sklepów z szerokim zakresem cen. Stała kwota jest prostsza do kontrolowania, gdy marża na produktach jest podobna. W obu przypadkach warto z góry ustalić, co dzieje się ze zwrotami i anulowanymi zamówieniami, jak długo działa plik cookie partnera i który kanał dostaje prowizję, gdy klient przed zakupem trafił na sklep z kilku źródeł.',
            ),
            h3('Zalety modelu CPS'),
            bullet('Płacisz tylko za efekty – realne transakcje.'),
            bullet('Niskie ryzyko finansowe po stronie reklamodawcy.'),
            bullet('Motywacja dla partnerów i wydawców do generowania konwersji.'),
            h3('Wady i ograniczenia'),
            bullet('Trudniejszy dostęp do wydawców – CPS jest bardziej wymagający niż CPC czy CPM.'),
            bullet('Potrzebna jest precyzyjna analityka i tracking sprzedaży.'),
            bullet('Nie każda branża się nadaje – najlepiej sprawdza się w e-commerce.'),
            h3('Jak optymalizować kampanie CPS'),
            numbered('Dobrze dobierz partnerów afiliacyjnych.'),
            numbered('Zadbaj o atrakcyjną ofertę i wysoki współczynnik konwersji.'),
            numbered('Mierz i analizuj dokładnie ścieżki zakupowe.'),
            numbered('Ustal realistyczny, ale motywujący poziom prowizji.'),
            numbered('Porównuj CPS kanałów z maksymalnym kosztem sprzedaży, a nie między sobą – tańszy kanał nie zawsze przyprowadza klientów, którzy wracają po kolejne zakupy.'),

            h2('CPS a inne modele rozliczeń'),
            p(
                'Model rozliczeń decyduje o tym, kto bierze na siebie ryzyko, że kampania nie przyniesie wyniku. Im bliżej sprzedaży jest moment płatności, tym mniejsze ryzyko reklamodawcy, ale też trudniej znaleźć partnera, który się na to zgodzi.',
            ),
            table(
                ['Model', 'Za co płacisz', 'Ryzyko reklamodawcy', 'Typowe zastosowanie'],
                [{ text: 'CPM', href: '/baza-wiedzy/cpm' }, '1000 wyświetleń reklamy', 'Wysokie', 'Kampanie zasięgowe i wizerunkowe'],
                [{ text: 'CPC', href: '/baza-wiedzy/cpc' }, 'Kliknięcie w reklamę', 'Średnie', 'Google Ads, Meta Ads, ruch na stronę'],
                [{ text: 'CPL', href: '/baza-wiedzy/cpl' }, 'Pozyskany kontakt (lead)', 'Niższe', 'B2B, usługi, formularze'],
                [{ text: 'CPA', href: '/baza-wiedzy/cpa' }, 'Określone działanie (konwersję)', 'Niskie', 'Zapisy, rejestracje, zakupy'],
                ['CPS', 'Zrealizowaną sprzedaż', 'Najniższe', 'Afiliacja, marketplace’y, e-commerce'],
            ),

            h2('Jak mierzyć CPS w sklepie internetowym'),
            p('CPS jest tak dokładny, jak dane o sprzedaży, na których go liczysz. Zanim zaczniesz porównywać kampanie, sprawdź:'),
            bullet('czy każda transakcja wysyła zdarzenie zakupu z wartością zamówienia i identyfikatorem transakcji,'),
            bullet('czy zamówienia anulowane i zwroty są odejmowane, a nie liczone jako sprzedaż,'),
            bullet(
                'czy linki z kampanii mają spójne parametry ',
                { text: 'UTM', href: '/baza-wiedzy/utm' },
                ', a partnerzy afiliacyjni własne kody lub linki śledzące,',
            ),
            bullet('czy ta sama sprzedaż nie jest przypisywana jednocześnie kilku kanałom, z których każdy chce prowizji,'),
            bullet('czy porównujesz CPS w tym samym oknie konwersji i modelu atrybucji.'),
            p(
                'Jak poprawnie skonfigurować pomiar konwersji, opisujemy w artykule ',
                { text: 'konwersje Google Ads, GA4 i GTM', href: '/blog/konwersje-google-ads-ga4-gtm' },
                '.',
            ),

            h2('Sprawdź, ile naprawdę kosztuje Cię sprzedaż'),
            p(
                'Jeśli nie wiesz, który kanał dowozi sprzedaż najtaniej albo dane w panelach reklamowych nie zgadzają się z zamówieniami w sklepie, zacznij od ',
                { text: 'audytu e-commerce', href: '/uslugi/audyt-e-commerce' },
                '. Sprawdzamy analitykę, kampanie, ścieżkę zakupową i marżę, żeby pokazać, gdzie sklep traci pieniądze i co poprawić najpierw. Audyt kosztuje 3 000 zł netto, raport z roadmapą dostajesz w 5–7 dni roboczych, a po Twojej stronie są 2 godziny wywiadu.',
            ),

            h2('FAQ'),
            h3('Co oznacza skrót CPS?'),
            p('CPS to skrót od ang. Cost Per Sale, czyli koszt jednej sprzedaży. Oznacza zarówno wskaźnik (koszt kampanii podzielony przez liczbę sprzedaży), jak i model rozliczeń, w którym płacisz tylko za zrealizowaną sprzedaż.'),
            h3('Jak obliczyć CPS?'),
            p('Podziel łączny koszt kampanii przez liczbę sprzedaży, które przyniosła. Przy koszcie 1000 zł i 50 sprzedażach CPS wynosi 20 zł.'),
            h3('Czym różni się CPS od CPA?'),
            p('CPA liczy koszt dowolnej konwersji, np. zapisu do newslettera, rejestracji lub zakupu. CPS dotyczy wyłącznie sprzedaży. Gdy jedyną konwersją jest zakup, oba wskaźniki są równe.'),
            h3('Czy niski CPS oznacza, że kampania jest opłacalna?'),
            p('Nie zawsze. Niski CPS przy niskiej wartości zamówienia i małej marży wciąż może oznaczać stratę. Porównuj CPS z maksymalnym kosztem sprzedaży, jaki pozwala Ci zarobić na zamówieniu, a przy powtarzalnych zakupach – z wartością klienta w czasie.'),
            h3('Gdzie najczęściej stosuje się model CPS?'),
            p('W programach afiliacyjnych, marketingu partnerskim i współpracach z wydawcami, którzy promują produkty sklepów internetowych. Partner dostaje prowizję od każdej sprzedaży, którą da się przypisać do jego linku lub kodu.'),
        ]),
    },
    // WEW-18: a short dictionary entry. The full answer to „co to jest ssl” is the blog article it links to.
    ssl: {
        headline: 'SSL (Secure Sockets Layer) – definicja',
        seoTitle: 'SSL (Secure Sockets Layer) – definicja | Baza wiedzy',
        seoDescription:
            'SSL – definicja w słowniku: protokół i certyfikat szyfrujący połączenie przeglądarki ze stroną (https i kłódka). Do czego służy i czym różni się od TLS.',
        content: portableText([
            p(
                'SSL (Secure Sockets Layer) to protokół kryptograficzny i certyfikat, które szyfrują połączenie między przeglądarką a serwerem. Strona z aktywnym certyfikatem SSL ma adres zaczynający się od https://.',
            ),

            h2('Do czego służy SSL'),
            bullet({ text: 'Szyfrowanie danych', strong: true }, ' – hasła, dane z formularzy i płatności nie mogą zostać odczytane ani zmienione po drodze.'),
            bullet({ text: 'Potwierdzenie tożsamości strony', strong: true }, ' – certyfikat wystawia zaufany urząd certyfikacji (CA) dla konkretnej domeny.'),
            bullet(
                { text: 'Zaufanie i widoczność', strong: true },
                ' – przeglądarki oznaczają strony bez SSL jako „Niezabezpieczona”, a Google traktuje HTTPS jako sygnał rankingowy.',
            ),

            h2('SSL a TLS'),
            p(
                'Połączenia HTTPS korzystają dziś z TLS (Transport Layer Security), następcy SSL. Wszystkie wersje SSL są wyłączone w przeglądarkach, ale nazwa „certyfikat SSL” pozostała w użyciu.',
            ),

            h2('Więcej o SSL'),
            p(
                'Więcej: ',
                { text: 'co to jest SSL i czy jest potrzebny', href: '/blog/ssl-co-to-jest-i-czy-jest-potrzebne-4-powody-dla-ktorych-powinienes-go-wlaczyc' },
                ' – jak działa, rodzaje certyfikatów (DV, OV, EV), wpływ na SEO i FAQ.',
            ),
            p('Powiązane hasła: ', { text: 'domena', href: '/baza-wiedzy/domena' }, ', ', { text: 'indeksowanie', href: '/baza-wiedzy/indeksowanie' }, '.'),
        ]),
    },
    // WEW-22 (2026-11-29): these three entries had only an H1, zero H2 and no
    // contextual internal links. Rebuild each body with the headings the audit
    // asked for and link the related entries and service pages.
    'google-analytics': {
        headline: 'Google Analytics (GA4) – co to jest i jak działa?',
        shortDescription: 'Google Analytics 4 to darmowe narzędzie Google do pomiaru ruchu, zachowań i konwersji na stronie oraz w aplikacji.',
        seoDescription:
            'Google Analytics (GA4) – co to jest i jak działa? Zdarzenia i konwersje, najważniejsze raporty oraz co sprawdzić w audycie Google Analytics.',
        content: portableText([
            p(
                'Google Analytics 4 (GA4) to darmowe narzędzie Google do mierzenia ruchu na stronie internetowej i w aplikacji. Pokazuje, skąd przychodzą użytkownicy, co robią na stronie i które działania kończą się konwersją, np. zakupem albo wysłaniem formularza. GA4 zbiera dane w formie zdarzeń, a nie sesji, jak robiła to poprzednia wersja – Universal Analytics.',
            ),

            h2('Co to jest Google Analytics 4'),
            p(
                'Google Analytics to darmowe narzędzie Google do analizy ruchu na stronie i w aplikacjach. Wersja GA4 opiera się na zdarzeniach, a nie na sesjach, i pokazuje, co użytkownicy robią, skąd przychodzą i które działania kończą się konwersją. Dzięki temu właściciele stron zbierają, analizują i interpretują dane o zachowaniu użytkowników, żeby lepiej rozumieć ich potrzeby i optymalizować marketing.',
            ),
            p(
                'GA4 jest dziś jedyną rozwijaną wersją Google Analytics. Universal Analytics przestał zbierać dane w 2023 roku, więc każda strona, która chce mierzyć ruch w narzędziach Google, korzysta z GA4. Bezpłatna wersja wystarcza większości firm; duże organizacje mogą sięgnąć po płatną wersję Google Analytics 360.',
            ),

            h2('Jak działa GA4 (zdarzenia, konwersje)'),
            p(
                'GA4 wykorzystuje kod śledzenia dodany do strony. Kod zbiera dane o zdarzeniach, takie jak odsłony, kliknięcia i zakupy, a informacje trafiają na serwery Google, gdzie są przetwarzane i prezentowane w raportach. Zdarzenia opisują konkretne działania, a konwersje to te, które mają wartość biznesową, np. wysłanie formularza albo zakup. Dzięki temu raporty pokazują nie tylko ruch, ale i jego efekt.',
            ),
            p('Zdarzenia w GA4 dzielą się na cztery grupy:'),
            bullet({ text: 'zbierane automatycznie', strong: true }, ' – np. pierwsza wizyta i rozpoczęcie sesji, rejestrowane od razu po instalacji,'),
            bullet({ text: 'pomiar zaawansowany', strong: true }, ' – przewijanie, kliknięcia w linki wychodzące, wyszukiwanie w witrynie, pobrania plików i odtworzenia wideo, włączane jednym przełącznikiem,'),
            bullet({ text: 'zalecane', strong: true }, ' – zdarzenia o nazwach zaproponowanych przez Google, np. add_to_cart, begin_checkout i purchase w sklepie,'),
            bullet({ text: 'niestandardowe', strong: true }, ' – zdarzenia, które definiujesz sam, gdy żadna z powyższych grup nie opisuje działania, które chcesz mierzyć.'),
            p(
                'Najważniejsze zdarzenia oznaczasz jako kluczowe – to one są konwersjami w raportach i w Google Ads. Do każdego zdarzenia można dołączyć parametry, np. wartość zamówienia, walutę czy nazwę produktu.',
            ),

            h2('Najważniejsze pojęcia w GA4'),
            table(
                ['Pojęcie', 'Co oznacza w GA4', 'Do czego się przydaje'],
                ['Zdarzenie', 'Pojedyncze działanie użytkownika, np. odsłona, kliknięcie, zakup', 'Podstawowa jednostka danych w raportach'],
                ['Zdarzenie kluczowe (konwersja)', 'Zdarzenie oznaczone jako ważne dla biznesu', 'Ocena skuteczności kanałów i kampanii'],
                ['Parametr', 'Dodatkowa informacja dołączona do zdarzenia, np. wartość zamówienia', 'Szczegółowe raporty i segmentacja'],
                ['Sesja zaangażowana', 'Sesja, w której użytkownik faktycznie korzystał ze strony', 'Ocena jakości ruchu'],
                ['Współczynnik zaangażowania', 'Odsetek sesji zaangażowanych', 'Następca współczynnika odrzuceń z Universal Analytics'],
                ['Strumień danych', 'Źródło danych: strona internetowa albo aplikacja', 'Łączenie strony i aplikacji w jednej usłudze'],
                ['Eksploracje', 'Raporty budowane samodzielnie, np. ścieżki i lejki', 'Analizy wykraczające poza raporty standardowe'],
            ),

            h2('Najważniejsze raporty'),
            p('W codziennej pracy najczęściej sprawdza się:'),
            bullet('raport użytkowników – liczba osób, urządzenia i lokalizacje,'),
            bullet('raport pozyskiwania – źródła ruchu: organiczne, płatne, bezpośrednie i społecznościowe,'),
            bullet('raport zaangażowania – czas na stronie, przewijanie i zdarzenia,'),
            bullet('raport konwersji – ile zdarzeń biznesowych udało się wygenerować,'),
            bullet('raport utrzymania – ilu użytkowników wraca na stronę po pierwszej wizycie i jak często,'),
            bullet('raport czasu rzeczywistego – co dzieje się na stronie w tej chwili, przydatny do sprawdzenia nowo wdrożonych zdarzeń.'),
            p(
                'W sklepie internetowym dochodzą raporty e-commerce: zakupy, przychód i produkty. Pokazują, które produkty są oglądane, dodawane do koszyka i kupowane, ale wymagają wdrożenia zdarzeń e-commerce ze wszystkimi parametrami. Które dane analizować w pierwszej kolejności, opisujemy w artykule ',
                { text: 'jakie dane z Google Analytics warto analizować w celu poprawienia konwersji', href: '/blog/jakie-dane-z-google-analytics-warto-analizowac-w-celu-poprawienia-konwersji-na-stronie' },
                '.',
            ),

            h2('Jak skonfigurować Google Analytics 4'),
            numbered('Utwórz konto i usługę GA4 w panelu Google Analytics, a następnie dodaj strumień danych dla strony internetowej.'),
            numbered(
                'Zainstaluj tag Google na stronie: bezpośrednio w kodzie, przez wtyczkę do CMS albo przez ',
                { text: 'Google Tag Manager', href: '/baza-wiedzy/google-tag-manager' },
                ', który ułatwia późniejsze dodawanie zdarzeń.',
            ),
            numbered('Włącz pomiar zaawansowany i sprawdź, które zdarzenia zbierają się automatycznie.'),
            numbered('Skonfiguruj zdarzenia kluczowe: zakup, wysłanie formularza, zapis do newslettera, kliknięcie w numer telefonu.'),
            numbered('Ustaw filtr ruchu wewnętrznego, wydłuż okres przechowywania danych i wdróż Consent Mode zgodnie z banerem zgód.'),
            numbered(
                'Połącz GA4 z Google Ads i ',
                { text: 'Google Search Console', href: '/baza-wiedzy/google-search-console' },
                ', a w linkach z kampanii używaj spójnych parametrów ',
                { text: 'UTM', href: '/baza-wiedzy/utm' },
                '.',
            ),
            p(
                'Szczegóły konfiguracji konwersji między GA4, Google Ads i Tag Managerem opisujemy w artykule ',
                { text: 'konwersje Google Ads, GA4 i GTM', href: '/blog/konwersje-google-ads-ga4-gtm' },
                '.',
            ),

            h2('Google Analytics a inne narzędzia Google'),
            p(
                'GA4 często myli się z narzędziami, które działają obok niego. Każde odpowiada na inne pytanie i najlepiej sprawdzają się razem:',
            ),
            bullet(
                { text: 'Google Tag Manager', strong: true },
                ' nie mierzy niczego sam – to menedżer, który wysyła dane do GA4, Google Ads i innych narzędzi, gdy na stronie zajdzie określone zdarzenie.',
            ),
            bullet(
                { text: 'Google Search Console', strong: true },
                ' pokazuje, jak strona wygląda w wyszukiwarce: na jakie frazy się wyświetla, ile ma kliknięć z wyników i czy Google ją poprawnie indeksuje. GA4 pokazuje, co dzieje się już po wejściu na stronę.',
            ),
            bullet(
                { text: 'Google Ads', strong: true },
                ' korzysta z konwersji z GA4 albo z własnego tagu konwersji, żeby optymalizować kampanie pod sprzedaż i leady.',
            ),
            bullet(
                { text: 'Narzędzia do analizy zachowań', strong: true },
                ', jak Clarity, uzupełniają liczby z GA4 o mapy cieplne i nagrania sesji, które pokazują, dlaczego użytkownicy rezygnują.',
            ),
            p('Dopiero połączenie tych źródeł daje pełny obraz: od wyszukiwania, przez kliknięcie w reklamę, po zakup.'),

            h2('Audyt Google Analytics – co sprawdzić'),
            p('Zanim zaufasz danym, sprawdź konfigurację:'),
            bullet('czy wszystkie formularze i zakupy wysyłają zdarzenia konwersji,'),
            bullet('czy nie ma podwójnego liczenia tych samych zdarzeń,'),
            bullet('czy filtr ruchu wewnętrznego i botów jest włączony,'),
            bullet('czy parametry kampanii (UTM) są spójne,'),
            bullet('czy dane w GA4 zgadzają się z Google Ads i CRM,'),
            bullet('czy zgoda na cookies (Consent Mode) nie ucina pomiaru.'),
            p(
                'Praktyczną checklistę konwersji i trackingu znajdziesz w artykule ',
                { text: 'audyt konta Google Ads – checklista', href: '/blog/audyt-konta-google-ads-checklista' },
                '. Jeśli chcesz zobaczyć, jak użytkownicy zachowują się na stronie, przyda się ',
                { text: 'Clarity', href: '/baza-wiedzy/clarity' },
                ', a wpływ analityki na wynik opisuje hasło ',
                { text: 'ROI', href: '/baza-wiedzy/roi' },
                '.',
            ),

            h2('Analityka w audycie sklepu internetowego'),
            p(
                'Jeśli dane w GA4 nie zgadzają się z zamówieniami w sklepie albo nie wiesz, którym raportom ufać, zacznij od ',
                { text: 'audytu e-commerce', href: '/uslugi/audyt-e-commerce' },
                '. Sprawdzamy konfigurację analityki razem ze sprzedażą, UX, SEO i infrastrukturą sklepu, żeby decyzje o budżecie opierały się na wiarygodnych danych. Audyt kosztuje 3 000 zł netto, raport z roadmapą dostajesz w 5–7 dni roboczych, a po Twojej stronie są 2 godziny wywiadu i dostęp do GA4 w trybie tylko do odczytu.',
            ),

            h2('FAQ'),
            h3('Czym różni się GA4 od Universal Analytics?'),
            p(
                'GA4 mierzy zdarzenia i użytkowników w czasie, a Universal Analytics opierał się na sesjach i odsłonach. GA4 lepiej łączy zachowanie ze strony, aplikacji i kampanii w jednym modelu danych.',
            ),
            h3('Czy Google Analytics jest darmowy?'),
            p(
                'Podstawowa wersja Google Analytics jest darmowa. Płatna jest wersja Google Analytics 360 dla większych organizacji, które potrzebują wyższych limitów i wsparcia.',
            ),
            h3('Czy do GA4 potrzebny jest Google Tag Manager?'),
            p(
                'Nie jest wymagany – tag Google można wkleić bezpośrednio do kodu strony. Google Tag Manager ułatwia jednak dodawanie zdarzeń, konwersji i kolejnych narzędzi bez zmian w kodzie, dlatego przy rozbudowanym pomiarze zwykle się go używa.',
            ),
            h3('Dlaczego dane w GA4 różnią się od danych w sklepie lub Google Ads?'),
            p(
                'Najczęstsze przyczyny to brak zgody części użytkowników na cookies, różne modele atrybucji i okna konwersji, blokery reklam oraz błędy we wdrożeniu zdarzeń, np. podwójne liczenie zakupów. Niewielkie różnice są normalne; duże zwykle oznaczają problem z konfiguracją.',
            ),
            h3('Czy Google Analytics 4 jest zgodne z RODO?'),
            p(
                'GA4 można używać zgodnie z RODO, jeśli zbiera dane po wyrażeniu zgody na cookies analityczne, ma wdrożony Consent Mode, a polityka prywatności informuje o pomiarze. Ocenę zgodności w konkretnej firmie warto skonsultować z osobą odpowiedzialną za ochronę danych.',
            ),
            h3('Co zastąpiło współczynnik odrzuceń w GA4?'),
            p(
                'Podstawowym wskaźnikiem jest współczynnik zaangażowania, czyli odsetek sesji zaangażowanych. Współczynnik odrzuceń w GA4 nadal istnieje, ale liczy się go jako odwrotność zaangażowania, więc nie da się go wprost porównać z Universal Analytics.',
            ),
        ]),
    },
    html: {
        headline: 'HTML – co to jest i jak działa?',
        shortDescription: 'HTML (HyperText Markup Language) to język znaczników, który opisuje strukturę treści na stronach internetowych.',
        seoDescription:
            'HTML – co to jest i jak działa? Budowa dokumentu, najważniejsze znaczniki oraz różnice między HTML, CSS i JavaScript. Podstawy tworzenia stron internetowych.',
        content: portableText([
            p(
                'HTML (HyperText Markup Language) to język znaczników, w którym zapisuje się strukturę stron internetowych. Za pomocą znaczników (tagów) oznacza, czym jest dany fragment treści – nagłówkiem, akapitem, linkiem, obrazem czy formularzem – a przeglądarka na tej podstawie wyświetla stronę. HTML nie jest językiem programowania: nie wykonuje obliczeń ani logiki, tylko opisuje treść.',
            ),

            h2('Co to jest HTML'),
            p(
                'HTML (HyperText Markup Language) to podstawowy język znaczników do tworzenia i strukturyzowania treści na stronach internetowych. Opisuje strukturę strony za pomocą tagów, które definiują tekst, obrazy, linki, nagłówki, listy i formularze. W połączeniu z CSS i JavaScript pozwala budować nowoczesne, interaktywne strony.',
            ),
            p(
                'Nazwa dobrze opisuje, czym jest ten język. „HyperText” to tekst z odnośnikami, które prowadzą do innych dokumentów – na tym opiera się cały internet. „Markup Language” oznacza język znaczników: treść zostaje taka sama, a znaczniki dopisują do niej informację o jej roli. Aktualną wersję języka określa się potocznie jako HTML5; dziś standard jest rozwijany na bieżąco jako „żywy standard”, bez kolejnych numerów wersji.',
            ),

            h2('Jak działa HTML'),
            p(
                'Gdy wpisujesz adres strony, przeglądarka pobiera z serwera plik HTML i czyta go od góry do dołu. Na podstawie znaczników buduje drzewo elementów strony (DOM), a potem dociąga zasoby wskazane w kodzie: arkusze stylów CSS, skrypty JavaScript, obrazy i czcionki. Dopiero po połączeniu tych warstw widzisz gotową stronę.',
            ),
            p(
                'Ten sam kod HTML czytają też roboty wyszukiwarek i czytniki ekranu używane przez osoby niewidome. Dlatego poprawna struktura dokumentu wpływa nie tylko na wygląd strony, ale też na jej widoczność w Google i dostępność.',
            ),
            p(
                'Przeglądarki są wyrozumiałe dla błędów: brakujący znacznik zamykający czy źle zagnieżdżony element zwykle nie zatrzyma wyświetlania strony. To jednak pułapka – strona może wyglądać dobrze, a jednocześnie być źle odczytywana przez wyszukiwarkę lub czytnik ekranu. Poprawność kodu warto sprawdzać walidatorem HTML.',
            ),

            h2('Budowa dokumentu HTML'),
            p('Każdy dokument zaczyna się od deklaracji <!DOCTYPE html>, a następnie ma dwie główne części:'),
            bullet('nagłówek (<head>) – metadane: tytuł, odnośniki do CSS i skryptów, tagi SEO,'),
            bullet('ciało (<body>) – wszystkie elementy widoczne na stronie.'),
            p(
                'Całość obejmuje znacznik <html> z atrybutem lang, który informuje przeglądarkę i wyszukiwarkę o języku strony, np. lang="pl". W sekcji <head> znajdują się m.in. kodowanie znaków (<meta charset="utf-8">), ustawienia widoku na urządzeniach mobilnych (<meta name="viewport">), tytuł strony (<title>) i ',
                { text: 'meta description', href: '/baza-wiedzy/meta-description' },
                '.',
            ),
            p(
                'Większość znaczników występuje w parach: znacznik otwierający, np. <p>, i zamykający, np. </p>, a treść znajduje się między nimi. Niektóre elementy, jak <img> czy <br>, nie mają treści i nie wymagają znacznika zamykającego. Elementy można zagnieżdżać – np. link umieszcza się wewnątrz akapitu.',
            ),

            h2('Najważniejsze znaczniki HTML'),
            p('Do codziennej pracy wystarczy kilka znaczników:'),
            bullet('nagłówki <h1>–<h6> – tytuły i podtytuły,'),
            bullet('akapity <p> oraz listy <ul>, <ol>, <li>,'),
            bullet('linki <a href> i obrazy <img src alt>,'),
            bullet('tabele <table>, <tr>, <td>,'),
            bullet('formularze <form>, <input>, <button>.'),
            p('Znaczniki mogą mieć atrybuty, np. href dla linków, src dla obrazów oraz class i id do stylowania i skryptów.'),
            p('Osobną grupą są znaczniki semantyczne, które opisują rolę całych sekcji strony:'),
            table(
                ['Znacznik', 'Do czego służy', 'Przykład użycia'],
                ['<header>', 'Nagłówek strony lub sekcji', 'Logo i główne menu'],
                ['<nav>', 'Blok nawigacji', 'Menu, okruszki (breadcrumbs)'],
                ['<main>', 'Główna treść strony – jeden na stronę', 'Treść artykułu lub karty produktu'],
                ['<article>', 'Samodzielna treść, którą można wyjąć z kontekstu', 'Wpis na blogu, opinia klienta'],
                ['<section>', 'Tematyczna część dokumentu, zwykle z nagłówkiem', 'Sekcja „Cennik” lub „FAQ”'],
                ['<aside>', 'Treść poboczna', 'Powiązane artykuły, ramka z informacją'],
                ['<footer>', 'Stopka strony lub sekcji', 'Dane kontaktowe, linki prawne'],
            ),

            h2('HTML, CSS i JavaScript – różnice'),
            p(
                'HTML odpowiada za strukturę, CSS za wygląd, a JavaScript za interakcje. Razem tworzą nowoczesne strony: HTML opisuje treść, CSS ją formatuje, a JavaScript dodaje zachowanie.',
            ),
            p(
                'Dobrą analogią jest dom: HTML to konstrukcja i podział na pomieszczenia, CSS – wykończenie i kolory ścian, a JavaScript – instalacja elektryczna, dzięki której coś się dzieje po naciśnięciu przycisku. Strona bez CSS nadal działa, choć wygląda surowo. Strona bez HTML nie istnieje.',
            ),
            p(
                'Dalsze kroki: ',
                { text: 'JavaScript', href: '/baza-wiedzy/javascript' },
                ' – jak działa warstwa interakcji, ',
                { text: 'page builder', href: '/baza-wiedzy/page-builder' },
                ' – kiedy budować stronę bez kodu, oraz ',
                { text: 'tworzenie stron WWW', href: '/uslugi/strony-www' },
                ' – jak prowadzimy projekt od struktury po wdrożenie.',
            ),

            h2('HTML a SEO'),
            p('Wyszukiwarki czytają kod HTML, żeby zrozumieć, o czym jest strona. Na widoczność w Google najbardziej wpływają:'),
            bullet({ text: 'tytuł strony (<title>)', strong: true }, ' – wyświetlany jako nagłówek wyniku wyszukiwania,'),
            bullet({ text: 'meta description', strong: true }, ' – opis, który Google może pokazać pod tytułem,'),
            bullet({ text: 'hierarchia nagłówków', strong: true }, ' – jeden <h1> z głównym tematem i logicznie ułożone <h2> i <h3>,'),
            bullet({ text: 'atrybut alt obrazów', strong: true }, ' – opis zdjęcia dla wyszukiwarki i czytników ekranu,'),
            bullet({ text: 'linki <a href>', strong: true }, ' – prowadzą roboty do kolejnych podstron i pokazują zależności między nimi,'),
            bullet({ text: 'dane strukturalne', strong: true }, ' – dodatkowy kod opisujący np. produkt, artykuł albo FAQ.'),
            p(
                'Jak wykorzystać linki w kodzie strony, opisujemy w artykule o ',
                { text: 'linkowaniu wewnętrznym w SEO', href: '/blog/linkowanie-wewnetrzne-w-seo' },
                '.',
            ),

            h2('HTML a dostępność strony'),
            p(
                'Poprawny HTML to podstawa dostępności, czyli możliwości korzystania ze strony przez osoby z niepełnosprawnościami, np. niewidome lub poruszające się wyłącznie za pomocą klawiatury. Czytnik ekranu odczytuje stronę na podstawie znaczników, więc to one decydują, czy użytkownik zrozumie jej strukturę.',
            ),
            bullet('Używaj znaczników zgodnie z ich rolą: przycisk jako <button>, link jako <a>, a nie klikalny <div>.'),
            bullet('Każde pole formularza połącz z etykietą <label>, żeby było wiadomo, co w nie wpisać.'),
            bullet('Dodawaj opis alt do obrazów, które niosą treść; obrazy dekoracyjne oznacz pustym alt="".'),
            bullet('Nie przeskakuj poziomów nagłówków – po <h2> powinien przyjść <h3>, a nie <h5>.'),
            bullet('Ustaw atrybut lang, żeby czytnik ekranu użył właściwej wymowy.'),
            p('Te same zasady pomagają wyszukiwarkom, więc dostępny kod jest zwykle także kodem lepszym dla SEO.'),

            h2('Czy trzeba znać HTML, żeby mieć stronę?'),
            p(
                'Nie. Systemy CMS i page buildery generują kod HTML za Ciebie, więc treści można dodawać bez znajomości znaczników. Podstawy HTML przydają się jednak każdemu, kto zarządza stroną: pozwalają poprawić formatowanie wpisu, sprawdzić, czy nagłówki są ułożone poprawnie, dodać kod śledzący albo zrozumieć, co zgłasza narzędzie do audytu SEO. Przy większych projektach, gdzie liczą się szybkość i SEO, kod HTML pisze lub kontroluje zespół deweloperski.',
            ),

            h2('Kod strony w audycie sklepu internetowego'),
            p(
                'W ',
                { text: 'audycie e-commerce', href: '/uslugi/audyt-e-commerce' },
                ' sprawdzamy także warstwę techniczną sklepu: strukturę nagłówków, metadane, dane strukturalne i elementy, które spowalniają stronę. Wyniki łączymy z danymi o sprzedaży i UX, żeby wskazać, co poprawić najpierw. Audyt kosztuje 3 000 zł netto, raport z roadmapą dostajesz w 5–7 dni roboczych, a po Twojej stronie są 2 godziny wywiadu.',
            ),

            h2('FAQ'),
            h3('Czy HTML to język programowania?'),
            p('Nie. HTML to język znaczników – opisuje strukturę treści, ale nie zawiera logiki, warunków ani obliczeń. Za działanie strony odpowiada JavaScript albo kod po stronie serwera.'),
            h3('Czym różni się HTML od HTML5?'),
            p('HTML5 to nazwa współczesnej wersji języka. Wprowadziła m.in. znaczniki semantyczne (<header>, <main>, <article>), natywne wideo i audio oraz nowe typy pól formularzy. Dziś standard rozwija się na bieżąco, a „HTML” i „HTML5” oznaczają w praktyce to samo.'),
            h3('W czym pisać kod HTML?'),
            p('Wystarczy dowolny edytor tekstu, ale wygodniej pracuje się w edytorze kodu, który podpowiada znaczniki i koloruje składnię. Efekt sprawdzisz, otwierając plik z rozszerzeniem .html w przeglądarce.'),
            h3('Jak zobaczyć kod HTML dowolnej strony?'),
            p('Kliknij prawym przyciskiem myszy na stronie i wybierz „Wyświetl źródło strony” albo „Zbadaj”. Narzędzia deweloperskie przeglądarki pokazują też, jak kod wygląda po wczytaniu skryptów.'),
            h3('Ile czasu zajmuje nauka podstaw HTML?'),
            p('Podstawowe znaczniki i budowę dokumentu da się opanować w kilka dni regularnej nauki. Więcej czasu wymaga połączenie HTML z CSS i JavaScript oraz pisanie kodu, który jest jednocześnie dostępny, szybki i przyjazny dla wyszukiwarek – tego uczy dopiero praktyka przy prawdziwych projektach.'),
            h3('Czy HTML wpływa na pozycję strony w Google?'),
            p('Pośrednio tak. Poprawny tytuł, nagłówki, opisy obrazów i linki pomagają wyszukiwarce zrozumieć treść, a lekki kod przyspiesza ładowanie. Sam poprawny kod nie wystarczy jednak do wysokiej pozycji – liczą się też treść, autorytet strony i doświadczenie użytkownika.'),
        ]),
    },
    'zasieg-organiczny': {
        headline: 'Zasięg organiczny – co to jest i jak go zwiększyć?',
        seoDescription:
            'Zasięg organiczny – co to jest i jak go zwiększyć? Definicja, zasięg w social media (Facebook, Instagram, TikTok) i 5 sposobów na większy ruch organiczny z Google.',
        content: portableText([
            h2('Co to jest zasięg organiczny'),
            p(
                'Zasięg organiczny to liczba użytkowników, do których dociera treść bez płatnych działań promocyjnych. To miara naturalnej widoczności treści w wynikach wyszukiwania i w mediach społecznościowych, wynikająca z zainteresowania odbiorców oraz działania algorytmów.',
            ),
            h2('Zasięg organiczny w social media (Facebook, Instagram, TikTok)'),
            p(
                'W mediach społecznościowych zasięg organiczny zależy od algorytmów, które decydują, kto zobaczy dany post. Znaczenie mają zaangażowanie (polubienia, udostępnienia, komentarze), częstotliwość publikacji i jakość treści. Na TikToku liczy się dodatkowo obejrzenie do końca i zapętlenie wideo.',
            ),
            h2('Zasięg organiczny a ruch organiczny z Google'),
            p(
                'Zasięg organiczny dotyczy docierania treści do odbiorców, a ruch organiczny z Google to wizyty przychodzące z bezpłatnych wyników wyszukiwania. Oba mierzą widoczność bez reklam, ale zasięg liczy odbiorców treści, a ruch liczy wejścia na stronę.',
            ),
            h2('Jak zwiększyć ruch organiczny na stronie – 5 sposobów'),
            numbered('Twórz wartościowe treści odpowiadające na realne pytania użytkowników.'),
            numbered('Optymalizuj treść pod SEO: słowa kluczowe, meta tagi, nagłówki i linkowanie wewnętrzne.'),
            numbered('Zadbaj o technikę: szybkość ładowania i responsywność.'),
            numbered('Publikuj regularnie i utrzymuj spójny rytm.'),
            numbered('Buduj autorytet domeny linkami zwrotnymi i zaangażowaniem.'),
            p(
                'Więcej o mechanizmach rozprzestrzeniania treści: ',
                { text: 'viral marketing', href: '/baza-wiedzy/viral-marketing' },
                ', a o prowadzeniu kanałów społecznościowych: ',
                { text: 'social media', href: '/uslugi/social-media' },
                '. Skuteczność publikacji pomoże ocenić współczynnik ',
                { text: 'CTR', href: '/baza-wiedzy/ctr' },
                '.',
            ),
        ]),
    },
};

type Content = Block | Table;

const blockText = (block: Content) =>
    ('children' in block ? block.children : []).map((child) => child.text ?? '').join('').replace(/\s+/g, ' ').trim();

/** Every link in a block, table cells included. */
const linksOf = (block: Content) =>
    'children' in block ? block.markDefs ?? [] : [...block.head, ...block.rows.flat()].flatMap((cell) => cell.markDefs ?? []);

const hasLink = (content: Content[], href: string) => content.some((block) => linksOf(block).some((mark) => mark.href === href));

/** Renames generated keys so an insert never collides with the CMS block keys. */
function rekey(blocks: Content[], prefix: string): Content[] {
    return blocks.map((block, index) => {
        if (!('children' in block)) return { ...block, _key: `${prefix}-b${index}` };
        const renamed = new Map((block.markDefs ?? []).map((mark) => [mark._key, `${prefix}-${mark._key}`]));
        return {
            ...block,
            _key: `${prefix}-b${index}`,
            markDefs: (block.markDefs ?? []).map((mark) => ({ ...mark, _key: renamed.get(mark._key) ?? mark._key })),
            children: block.children.map((child) => ({
                ...child,
                _key: `${prefix}-${child._key}`,
                marks: child.marks.map((mark) => renamed.get(mark) ?? mark),
            })),
        };
    });
}

/** Inserts each paragraph before the block whose text it names; unknown text or an existing link is skipped. */
function applyInserts(content: Content[] | null | undefined, inserts: LinkInsert[], prefix: string): Content[] | null | undefined {
    if (!Array.isArray(content)) return content;
    let result = content;
    inserts.forEach((insert, index) => {
        const blocks = rekey(portableText(insert.blocks), `${prefix}-i${index}`);
        const hrefs = blocks.flatMap((block) => linksOf(block).map((mark) => mark.href));
        if (hrefs.some((href) => hasLink(result, href))) return;
        const before = insert.beforeText.replace(/\s+/g, ' ').trim();
        const at = result.findIndex((block) => blockText(block) === before);
        if (at === -1) return;
        result = [...result.slice(0, at), ...blocks, ...result.slice(at)];
    });
    return result;
}

/** Lays the slug's override over the Sanity document; a missing entry stays missing. */
export function applyKnowledgeBaseSeo<T extends object>(slug: string, entry: T | null): (T & Partial<KnowledgeBaseOverride>) | null {
    const override = Object.hasOwn(overrides, slug) ? overrides[slug] : undefined;
    if (!entry || !override) return entry;
    const { inserts = [], ...fields } = override;
    // Inserts work on the body that will actually render: an override body when set,
    // otherwise the CMS body. `content` stays the CMS one when there is nothing to add.
    const base = fields.content ?? (entry as { content?: Content[] }).content;
    const content = inserts.length ? applyInserts(base, inserts, `kb-${slug}`) : fields.content;
    return { ...entry, ...fields, ...(content ? { content } : {}) };
}
