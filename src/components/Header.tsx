"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import NotchedButton from './ui/NotchedButton';
import MegaMenu from './MegaMenu';
import { landingsFor, servicesFor } from '@/lib/site-services';
import Wordmark from './ui/Wordmark';
import { createHoverIntent, type HoverIntent } from '@/lib/hover-intent';
import { alternatePathFor, type Locale } from '@/lib/i18n';

const copy = {
    pl: {
        nav: [
            { href: '/portfolio', label: 'Case Studies' },
            { href: '/blog', label: 'Blog' },
            { href: '/baza-wiedzy', label: 'Baza wiedzy' },
            { href: '/o-nas', label: 'O nas' },
        ],
        // The two lead offers sit in the bar itself; the rest of the catalogue is under „Usługi”.
        lead: [
            { href: '/uslugi/audyt-e-commerce', label: 'Audyt', long: 'Audyt e-commerce' },
            { href: '/uslugi/zarzadzanie-e-commerce', label: 'Zarządzanie', long: 'Zarządzanie e-commerce' },
        ],
        services: { href: '/uslugi', label: 'Usługi' },
        allServices: { href: '/uslugi', label: 'Wszystkie usługi' },
        landings: 'Konkretne potrzeby',
        contact: { href: '/kontakt', label: 'Kontakt' },
        home: '/',
        processHref: '/#proces',
        stripLead: 'Audyt, zarządzanie i budowa e-commerce — zobacz,',
        stripLink: 'jak pracujemy →',
        homeLabel: 'CreativeTrust — strona główna',
        navLabel: 'Główna nawigacja',
        auditHref: '/uslugi/audyt-e-commerce#formularz',
        cta: 'Zamów audyt',
        mobileCta: 'Zamów audyt e-commerce',
        openMenu: 'Otwórz menu',
        closeMenu: 'Zamknij menu',
    },
    en: {
        // Blog articles are Polish only (Sanity content), so the link says so.
        nav: [
            { href: '/en/portfolio', label: 'Case Studies' },
            { href: '/blog', label: 'Blog (PL)', hrefLang: 'pl' },
            { href: '/en/about', label: 'About' },
        ],
        lead: [
            { href: '/en/services/e-commerce-audit', label: 'Audit', long: 'E-commerce audit' },
            { href: '/en/services/e-commerce-management', label: 'Management', long: 'E-commerce management' },
        ],
        services: { href: '/en/services', label: 'Services' },
        allServices: { href: '/en/services', label: 'All services' },
        landings: 'Landing pages',
        contact: { href: '/en/contact', label: 'Contact' },
        home: '/en',
        processHref: '/en#proces',
        stripLead: 'E-commerce audits, management and builds — see',
        stripLink: 'how we work →',
        homeLabel: 'CreativeTrust — home',
        navLabel: 'Main navigation',
        auditHref: '/en/services/e-commerce-audit#form',
        cta: 'Order an audit',
        mobileCta: 'Order an e-commerce audit',
        openMenu: 'Open menu',
        closeMenu: 'Close menu',
    },
};

/** One row of the mobile sheet: a comfortable touch target with a hairline under it. */
const mobileRow: React.CSSProperties = { fontSize: 18, fontWeight: 500, color: 'var(--text)', padding: '16px 0', borderBottom: '1px solid var(--line)', minHeight: 56 };

const switchLabel = {
    pl: { code: 'EN', name: 'English', aria: 'Switch to English' },
    en: { code: 'PL', name: 'Polski', aria: 'Przełącz na polski' },
};

/** Link to the same page in the other language (full reload: each language has its own root layout). */
function LanguageSwitch({ locale, mobile = false }: { locale: Locale; mobile?: boolean }) {
    const pathname = usePathname() ?? '/';
    const target: Locale = locale === 'pl' ? 'en' : 'pl';
    const label = switchLabel[locale];
    return (
        <a
            href={alternatePathFor(pathname, target)}
            hrefLang={target}
            lang={target}
            aria-label={label.aria}
            className={mobile ? 'flex items-center justify-between' : 'ct-nav-link ct-mono'}
            style={mobile
                ? { fontSize: 18, fontWeight: 500, color: 'var(--text)', padding: '16px 0', borderBottom: '1px solid var(--line)' }
                : { fontSize: 12, fontWeight: 500, letterSpacing: '0.04em' }}
        >
            {mobile ? label.name : label.code}
            {mobile && <span className="ct-mono" style={{ color: 'var(--muted-2)', fontSize: 13 }}>{label.code}</span>}
        </a>
    );
}

export default function Header({ locale }: { locale: Locale }) {
    const t = copy[locale];
    const navItems = t.nav;
    const [mobileOpen, setMobileOpen] = useState(false);
    // Second level of the mobile sheet: the service catalogue, collapsed by default.
    const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
    const mobileServicesTriggerRef = useRef<HTMLButtonElement>(null);
    const [sheetTop, setSheetTop] = useState(0);
    const [scrolled, setScrolled] = useState(false);
    const stripRef = useRef<HTMLDivElement>(null);
    const headerRef = useRef<HTMLElement>(null);
    const mobileToggleRef = useRef<HTMLButtonElement>(null);
    const mobileSheetRef = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    const [servicesOpen, setServicesOpen] = useState(false);
    const servicesTriggerRef = useRef<HTMLButtonElement>(null);
    const servicesPanelRef = useRef<HTMLDivElement>(null);
    const intentRef = useRef<HoverIntent | null>(null);
    const focusPanelOnOpen = useRef(false);

    useEffect(() => {
        const intent = createHoverIntent({ onOpenChange: setServicesOpen });
        intentRef.current = intent;
        return () => intent.dispose();
    }, []);

    const closeServices = () => intentRef.current?.close();

    // Escape closes the menu and hands focus back to its trigger.
    useEffect(() => {
        if (!servicesOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeServices();
                servicesTriggerRef.current?.focus();
                return;
            }
            // The panel follows the whole nav in DOM order; stitch Tab back into the nav at both ends.
            const links = [...(servicesPanelRef.current?.querySelectorAll<HTMLElement>('a[href]') ?? [])];
            if (e.key !== 'Tab' || !links.length) return;
            const active = document.activeElement;
            if (e.shiftKey && active === links[0]) {
                e.preventDefault();
                servicesTriggerRef.current?.focus();
            } else if (!e.shiftKey && active === links[links.length - 1]) {
                e.preventDefault();
                closeServices();
                (servicesTriggerRef.current?.nextElementSibling as HTMLElement | null)?.focus();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [servicesOpen]);

    // A keyboard-opened menu moves focus to its first link, since the panel follows the whole nav in DOM order.
    useEffect(() => {
        if (!servicesOpen || !focusPanelOnOpen.current) return;
        focusPanelOnOpen.current = false;
        const raf = requestAnimationFrame(() => servicesPanelRef.current?.querySelector<HTMLElement>('a[href]')?.focus());
        return () => cancelAnimationFrame(raf);
    }, [servicesOpen]);

    // Hover intent is for mouse only; touch and pen go through click.
    const onServicesPointerEnter = (e: React.PointerEvent) => {
        if (e.pointerType === 'mouse') intentRef.current?.enter();
    };
    const onServicesPointerLeave = (e: React.PointerEvent) => {
        if (e.pointerType === 'mouse') intentRef.current?.leave();
    };
    // Close once keyboard focus leaves both the trigger and the panel.
    const onServicesBlur = (e: React.FocusEvent) => {
        const next = e.relatedTarget as Node | null;
        if (next && (servicesTriggerRef.current?.contains(next) || servicesPanelRef.current?.contains(next))) return;
        if (next) closeServices();
    };

    // The header is "scrolled" once the announcement strip above it has left the viewport.
    useEffect(() => {
        const strip = stripRef.current;
        if (!strip) return;
        const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
        observer.observe(strip);
        return () => observer.disconnect();
    }, []);

    const toggleMobile = () => {
        // Pin the sheet to the header's live bottom edge (the announcement strip may still be on screen).
        if (!mobileOpen) {
            setSheetTop(headerRef.current?.getBoundingClientRect().bottom ?? 0);
            setMobileServicesOpen(false);
        }
        setMobileOpen((v) => !v);
    };

    useEffect(() => {
        if (!mobileOpen) return;
        document.body.style.overflow = 'hidden';
        const sheet = mobileSheetRef.current;
        sheet?.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true });

        // Escape closes; Tab cycles between the toggle and the sheet so focus never falls behind it.
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setMobileOpen(false);
                mobileToggleRef.current?.focus();
                return;
            }
            if (e.key !== 'Tab' || !sheet) return;
            const focusables = [mobileToggleRef.current, ...sheet.querySelectorAll<HTMLElement>('a[href], button')].filter(Boolean) as HTMLElement[];
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            const inside = focusables.includes(document.activeElement as HTMLElement);
            if (!inside) {
                e.preventDefault();
                (e.shiftKey ? last : first).focus();
            } else if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };
        // Re-pin to the header after rotation/resize; close once the desktop nav takes over (sheet is md:hidden).
        const desktop = window.matchMedia('(min-width: 768px)');
        const onResize = () => {
            if (desktop.matches) setMobileOpen(false);
            else setSheetTop(headerRef.current?.getBoundingClientRect().bottom ?? 0);
        };
        document.addEventListener('keydown', onKeyDown);
        window.addEventListener('resize', onResize);
        return () => {
            document.body.style.overflow = '';
            document.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('resize', onResize);
        };
    }, [mobileOpen]);

    return (
        <>
            <div ref={stripRef} className="ct-strip" style={{ borderBottom: '1px solid var(--line)', padding: '9px var(--pad-x)', display: 'flex', justifyContent: 'center', background: 'var(--panel)', textAlign: 'center' }}>
                <span className="ct-mono" style={{ fontWeight: 500, fontSize: 12, color: 'var(--muted)', letterSpacing: '-0.1px' }}>
                    {t.stripLead}{' '}
                    <Link href={t.processHref} style={{ fontWeight: 500 }}>{t.stripLink}</Link>
                </span>
            </div>

            <header ref={headerRef} className="ct-header" data-scrolled={scrolled}>
                {/* Sits above the MegaMenu scrim so the trigger stays hoverable while the menu is open. */}
                <div className="ct-header-shell relative z-[60] mx-auto flex max-w-[1440px] items-center justify-between gap-4">
                    <Link href={t.home} aria-label={t.homeLabel} style={{ display: 'flex', alignItems: 'center', flex: 'none' }}>
                        <Wordmark />
                    </Link>

                    <nav className="hidden items-center gap-5 md:flex lg:gap-8" aria-label={t.navLabel}>
                        {t.lead.map((item) => (
                            <Link key={item.href} href={item.href} className="ct-nav-link">
                                {item.label}
                            </Link>
                        ))}
                        <button
                            ref={servicesTriggerRef}
                            type="button"
                            aria-expanded={servicesOpen}
                            aria-controls="services-menu"
                            onPointerEnter={onServicesPointerEnter}
                            onPointerLeave={onServicesPointerLeave}
                            onBlur={onServicesBlur}
                            onClick={(e) => {
                                // detail === 0: activated from the keyboard, not a pointer.
                                focusPanelOnOpen.current = e.detail === 0 && !servicesOpen;
                                intentRef.current?.click();
                            }}
                            className="ct-nav-link"
                            style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit', color: servicesOpen ? 'var(--accent)' : undefined }}
                        >
                            {t.services.label}
                            <ChevronDown size={14} style={{ transform: servicesOpen ? 'rotate(180deg)' : 'none', transition: 'transform .15s ease' }} />
                        </button>
                        {navItems.map((item) => (
                            <Link key={item.href} href={item.href} hrefLang={'hrefLang' in item ? item.hrefLang : undefined} className="ct-nav-link">
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="hidden items-center gap-5 md:flex">
                        <LanguageSwitch locale={locale} />
                        <NotchedButton href={t.auditHref} variant="outline" size="sm" className="hidden lg:inline-flex">
                            {t.cta}
                        </NotchedButton>
                    </div>

                    <button
                        ref={mobileToggleRef}
                        type="button"
                        className="ct-menu-toggle inline-flex items-center justify-center md:hidden"
                        onClick={toggleMobile}
                        aria-controls="mobile-menu"
                        aria-label={mobileOpen ? t.closeMenu : t.openMenu}
                        aria-expanded={mobileOpen}
                        style={{ background: '#fff', border: '1px solid var(--line-strong)', borderRadius: 999, width: 40, height: 40, color: 'var(--text)', cursor: 'pointer', flex: 'none', padding: 0, touchAction: 'manipulation' }}
                    >
                        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>

                <MegaMenu
                    id="services-menu"
                    locale={locale}
                    isOpen={servicesOpen}
                    onClose={closeServices}
                    panelRef={servicesPanelRef}
                    onPointerEnter={onServicesPointerEnter}
                    onPointerLeave={onServicesPointerLeave}
                    onBlur={onServicesBlur}
                />

            </header>

            {/* Unrolls downward from the header and rolls back up the same way; critically damped, no bounce. */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        ref={mobileSheetRef}
                        id="mobile-menu"
                        initial={reduceMotion ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
                        animate={reduceMotion ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
                        exit={reduceMotion ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
                        transition={reduceMotion ? { duration: 0.15 } : { type: 'spring', bounce: 0, duration: 0.35 }}
                        style={{ position: 'fixed', top: sheetTop, bottom: 0, left: 0, right: 0, background: '#fff', zIndex: 130, padding: '8px var(--pad-x) 32px', overflowY: 'auto', overscrollBehavior: 'contain', borderTop: '1px solid var(--line)' }}
                        className="flex flex-col md:hidden"
                    >
                        {t.lead.map(({ href, long }) => (
                            <Link key={href} href={href} onClick={() => setMobileOpen(false)} className="flex items-center justify-between" style={mobileRow}>
                                {long}
                                <span className="ct-mono" style={{ color: 'var(--muted-2)', fontSize: 13 }}>→</span>
                            </Link>
                        ))}

                        {/* Second level: the same catalogue the desktop panel renders, from one source. */}
                        <div style={{ borderBottom: '1px solid var(--line)' }}>
                            <button
                                ref={mobileServicesTriggerRef}
                                type="button"
                                aria-expanded={mobileServicesOpen}
                                aria-controls="mobile-services"
                                onClick={() => setMobileServicesOpen((open) => !open)}
                                className="flex w-full items-center justify-between"
                                style={{ ...mobileRow, background: 'transparent', border: 'none', borderBottom: '1px solid var(--line)', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', touchAction: 'manipulation' }}
                            >
                                {t.services.label}
                                <ChevronDown size={16} aria-hidden="true" style={{ color: 'var(--muted-2)', transform: mobileServicesOpen ? 'rotate(180deg)' : 'none', transition: 'transform .15s ease' }} />
                            </button>

                            {mobileServicesOpen && (
                                <div id="mobile-services" style={{ paddingBottom: 8 }}>
                                    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                                        {/* The two lead offers already sit above, so the catalogue skips them. */}
                                        {servicesFor(locale)
                                            .filter((service) => !t.lead.some(({ href }) => href === service.href))
                                            .map((service) => (
                                                <li key={service.href}>
                                                    <Link href={service.href} onClick={() => setMobileOpen(false)} className="flex flex-col gap-1" style={{ padding: '10px 0', color: 'var(--text)' }}>
                                                        <span className="ct-meta" style={{ color: 'var(--accent)' }}>{service.accent}</span>
                                                        <span style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.3 }}>{service.title}</span>
                                                    </Link>
                                                </li>
                                            ))}
                                    </ul>

                                    <p className="ct-eyebrow" style={{ margin: '8px 0 0', color: 'var(--muted)' }}>{t.landings}</p>
                                    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                                        {landingsFor(locale).map((landing) => (
                                            <li key={landing.href}>
                                                <Link href={landing.href} onClick={() => setMobileOpen(false)} style={{ display: 'block', padding: '8px 0', fontSize: 13.5, fontWeight: 500, color: 'var(--muted)' }}>
                                                    {landing.title}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>

                                    <Link href={t.allServices.href} onClick={() => setMobileOpen(false)} className="flex items-center justify-between" style={{ borderTop: '1px solid var(--line)', marginTop: 6, padding: '14px 0 6px', fontSize: 15, fontWeight: 500, color: 'var(--accent)' }}>
                                        {t.allServices.label}
                                        <span className="ct-mono" style={{ fontSize: 13 }}>→</span>
                                    </Link>
                                </div>
                            )}
                        </div>

                        {[...navItems, t.contact].map((item) => (
                            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="flex items-center justify-between" style={mobileRow}>
                                {item.label}
                                <span className="ct-mono" style={{ color: 'var(--muted-2)', fontSize: 13 }}>→</span>
                            </Link>
                        ))}
                        <LanguageSwitch locale={locale} mobile />
                        <div style={{ paddingTop: 24 }}>
                            <NotchedButton href={t.auditHref} onClick={() => setMobileOpen(false)}>
                                {t.mobileCta}
                            </NotchedButton>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
