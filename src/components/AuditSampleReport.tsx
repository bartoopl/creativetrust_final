/*
 * Excerpt of the demo audit report (fictional shop Modaviva.pl, every number made up) shown on
 * /uslugi/audyt-e-commerce, with a link to the full 8-page PDF in /public/raporty.
 * Numbers mirror the PDF one to one: change both together.
 */

export const SAMPLE_REPORT_PDF = '/raporty/audyt-e-commerce-przyklad-modaviva.pdf';

type Tone = 'good' | 'warn' | 'bad';

const TONE_COLOR: Record<Tone, string> = {
    good: 'var(--accent)',
    warn: '#b45309',
    bad: '#be123c',
};

const scores: { label: string; score: number; status: string; tone: Tone }[] = [
    { label: 'Wynik ogólny', score: 52, status: 'Wymaga pracy', tone: 'warn' },
    { label: 'Sprzedaż i oferta', score: 62, status: 'Dobry fundament', tone: 'good' },
    { label: 'Marża', score: 48, status: 'Krytyczny', tone: 'bad' },
    { label: 'Technologia i dane', score: 55, status: 'Wymaga pracy', tone: 'warn' },
    { label: 'Operacje i czas', score: 41, status: 'Krytyczny', tone: 'bad' },
];

const baseline = [
    { label: 'Przychód netto 12 mc', value: '17,4 mln zł', note: '+19% r/r' },
    { label: 'Marża kontrybucyjna', value: '28,0%', note: '−6,1 pp r/r' },
    { label: 'Konwersja', value: '1,85%', note: 'mobile 1,2% | desktop 2,9%' },
    { label: 'Ręczna praca zespołu', value: '82 h / tydz.', note: '61 h do odzyskania' },
];

const topFindings = [
    { lead: 'Marża w arkuszu to 38%, realna marża kontrybucyjna to 28%.', rest: 'Różnicę zjadają zwroty, rabaty i koszt pozyskania. Decyzje o budżecie zapadają na złej liczbie.' },
    { lead: 'Obuwie ma 31% zwrotów i marżę 17%.', rest: 'To 17% przychodu, które prawie nie zarabia.' },
    { lead: 'Meta Ads ma ROAS 2,3 przy progu rentowności 2,6.', rest: 'Kanał za 1,13 mln zł rocznie dopłaca do sprzedaży.' },
    { lead: 'GA4 liczy 14% zamówień mniej niż zaplecze sklepu.', rest: 'Kampanie optymalizują się na niepełnych danych.' },
];

const roadmap = [
    { priority: 'P1', action: 'Dashboard marży kontrybucyjnej na żywo (zamiast arkusza)', impact: '420 tys. zł', effort: '8 dni' },
    { priority: 'P1', action: 'Redukcja zwrotów obuwia: tabela rozmiarów, zdjęcia, opisy dopasowania', impact: '310 tys. zł', effort: '6 dni' },
    { priority: 'P1', action: 'Server-side tracking GA4 i naprawa zdarzeń purchase', impact: '180 tys. zł', effort: '5 dni' },
    { priority: 'P1', action: 'Synchronizacja stanów ERP w czasie zbliżonym do rzeczywistego', impact: '140 tys. zł', effort: '10 dni' },
    { priority: 'P2', action: 'Checkout: BLIK u góry, zakupy bez konta, mniej pól', impact: '340 tys. zł', effort: '7 dni' },
];

const PRIORITY_TONE: Record<string, Tone> = { P1: 'bad', P2: 'warn', P3: 'good' };

const cellPad = { padding: '20px 22px' };
const thStyle = { padding: '12px 14px', textAlign: 'left' as const, fontWeight: 500 };
const tdStyle = { padding: '14px', borderTop: '1px solid var(--line)', verticalAlign: 'top' as const };

function ScoreRing({ score, tone }: { score: number; tone: Tone }) {
    const r = 26;
    const c = 2 * Math.PI * r;
    return (
        <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r={r} fill="none" stroke="var(--line-strong)" strokeWidth="6" />
            <circle
                cx="32" cy="32" r={r} fill="none" stroke={TONE_COLOR[tone]} strokeWidth="6" strokeLinecap="round"
                strokeDasharray={`${(score / 100) * c} ${c}`} transform="rotate(-90 32 32)"
            />
            <text x="32" y="37" textAnchor="middle" fontSize="16" fontWeight="600" fill="var(--text)">{score}</text>
        </svg>
    );
}

export default function AuditSampleReport() {
    return (
        <div className="flex flex-col gap-10">
            <p className="ct-meta" style={{ margin: 0 }}>
                Demo: sklep Modaviva.pl i wszystkie liczby są fikcyjne. Format, układ i sposób wnioskowania są takie same jak w raporcie dla klienta.
            </p>

            <div>
                <h3 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 600 }}>Ocena obszarów</h3>
                <ul className="ct-grid-lines grid-cols-2 md:grid-cols-5" style={{ listStyle: 'none', margin: 0, padding: 0, borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                    {scores.map(({ label, score, status, tone }) => (
                        <li key={label} className="flex flex-col items-center gap-2 text-center" style={cellPad}>
                            <ScoreRing score={score} tone={tone} />
                            <span style={{ fontSize: 15, fontWeight: 600 }}>{label}</span>
                            <span style={{ fontSize: 13, fontWeight: 500, color: TONE_COLOR[tone] }}>
                                {score}/100 · {status}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>

            <div>
                <h3 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 600 }}>Punkt startowy</h3>
                <div className="ct-grid-lines grid-cols-2 md:grid-cols-4" style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                    {baseline.map(({ label, value, note }) => (
                        <div key={label} className="flex flex-col gap-2" style={cellPad}>
                            <span className="ct-meta">{label}</span>
                            <span style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.2 }}>{value}</span>
                            <span style={{ fontSize: 13.5, color: 'var(--muted)' }}>{note}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="ct-panel" style={{ padding: '24px 26px' }}>
                    <h3 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 600 }}>Co boli najbardziej</h3>
                    <p className="ct-meta" style={{ margin: '0 0 12px' }}>Uporządkowane według wpływu na zysk</p>
                    <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {topFindings.map(({ lead, rest }) => (
                            <li key={lead} style={{ fontSize: 15.5, lineHeight: 1.55, color: 'var(--text-2)' }}>
                                <strong style={{ color: 'var(--text)' }}>{lead}</strong> {rest}
                            </li>
                        ))}
                    </ol>
                </div>
                <div className="ct-panel flex flex-col gap-3" style={{ padding: '24px 26px' }}>
                    <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Potencjał roadmapy</h3>
                    <p className="ct-meta" style={{ margin: 0 }}>Szacunek rocznego wpływu na marżę kontrybucyjną i czas</p>
                    <span style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.1, color: 'var(--accent)' }}>+2,37 mln zł / rok</span>
                    <p className="ct-body" style={{ margin: 0 }}>
                        10 działań, łącznie 70 dni pracy. Same priorytety P1 to 29 dni i około 1,05 mln zł wpływu.
                    </p>
                    <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
                        Szacunek, nie gwarancja. Nie obiecujemy pozycji w Google ani wzrostu sprzedaży o konkretny procent.
                    </p>
                </div>
            </div>

            <div>
                <h3 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 600 }}>Fragment roadmapy</h3>
                <div className="ct-panel" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                        <caption className="sr-only">Pierwsze pięć z dziesięciu działań roadmapy przykładowego audytu</caption>
                        <thead>
                            <tr className="ct-meta">
                                <th scope="col" style={thStyle}>Priorytet</th>
                                <th scope="col" style={thStyle}>Działanie</th>
                                <th scope="col" style={{ ...thStyle, whiteSpace: 'nowrap' }}>Wpływ rocznie</th>
                                <th scope="col" style={thStyle}>Nakład</th>
                            </tr>
                        </thead>
                        <tbody>
                            {roadmap.map(({ priority, action, impact, effort }) => (
                                <tr key={action}>
                                    <td style={tdStyle}>
                                        <span style={{ fontWeight: 600, color: TONE_COLOR[PRIORITY_TONE[priority]] }}>{priority}</span>
                                    </td>
                                    <td style={{ ...tdStyle, color: 'var(--text-2)' }}>{action}</td>
                                    <td style={{ ...tdStyle, fontWeight: 600, whiteSpace: 'nowrap' }}>{impact}</td>
                                    <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>{effort}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p style={{ margin: '10px 0 0', fontSize: 13.5, color: 'var(--muted)' }}>
                    Pełna roadmapa ma 10 działań, macierz wpływ/nakład i plan wdrożenia na 90 dni.
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
                <a
                    href={SAMPLE_REPORT_PDF}
                    target="_blank"
                    rel="noopener"
                    className="ct-cta"
                    data-cta-label="Przykładowy raport z audytu (PDF)"
                >
                    Zobacz pełny przykładowy raport (PDF, 8 stron)
                    <span className="ct-badge" aria-hidden="true">
                        <span className="ct-arrows"><span>→</span><span>→</span></span>
                    </span>
                </a>
                <span style={{ fontSize: 13.5, color: 'var(--muted)' }}>Lejek, kanały, marża wg kategorii, Core Web Vitals, mapa długu technologicznego.</span>
            </div>
        </div>
    );
}
