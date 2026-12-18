/**
 * The three focused audits of the e-commerce audit cluster, with the anchor text
 * the whole site uses for them (SEO task 18.12.2026: Google did not know these
 * pages because nothing on / or /uslugi linked to them).
 */
export const FOCUSED_AUDIT_ANCHORS = [
    { href: '/uslugi/audyt-seo-sklepu', anchor: 'audyt SEO sklepu' },
    { href: '/uslugi/audyt-ux-sklepu', anchor: 'audyt UX sklepu' },
    { href: '/uslugi/audyt-google-merchant', anchor: 'audyt Google Merchant' },
] as const;
