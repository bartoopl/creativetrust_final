const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];

/** `2026-12-18` → `18 grudnia 2026` (no Intl: the output must not depend on the server's ICU data). */
export function formatPolishDate(iso: string): string {
    const [year, month, day] = iso.split('-').map(Number);
    return `${day} ${MONTHS[month - 1]} ${year}`;
}

/**
 * Visible "Zaktualizowano" line under the hero of a service page. The date is the
 * real date of the last content change and matches `dateModified` in the page's
 * Service JSON-LD, so the page and its schema never disagree.
 */
export default function UpdatedOn({ date }: { date: string }) {
    return (
        <div className="mx-auto max-w-[1280px]" style={{ padding: '18px var(--pad-x) 0' }}>
            <p className="ct-meta" style={{ margin: 0 }}>
                Zaktualizowano: <time dateTime={date}>{formatPolishDate(date)}</time>
            </p>
        </div>
    );
}
