'use client';

import { useEffect, useRef } from 'react';

declare global {
    interface Window {
        turnstile?: {
            render: (el: HTMLElement, options: Record<string, unknown>) => string;
            reset: (widgetId?: string) => void;
            remove: (widgetId?: string) => void;
        };
    }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
    if (window.turnstile) return Promise.resolve();
    scriptPromise ??= new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = SCRIPT_SRC;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => {
            scriptPromise = null;
            reject(new Error('Turnstile failed to load'));
        };
        document.head.appendChild(script);
    });
    return scriptPromise;
}

/** Re-arm the widget after a submit (a Turnstile token is single-use). */
export function resetTurnstile() {
    window.turnstile?.reset();
}

/**
 * Cloudflare Turnstile captcha. Renders nothing unless NEXT_PUBLIC_TURNSTILE_SITE_KEY is set.
 * Inside a <form> the widget adds a hidden `cf-turnstile-response` field with the token.
 */
export default function TurnstileWidget({ locale = 'pl' }: { locale?: 'pl' | 'en' }) {
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!siteKey) return;
        let widgetId: string | undefined;
        let cancelled = false;
        loadScript()
            .then(() => {
                if (cancelled || !ref.current || !window.turnstile) return;
                widgetId = window.turnstile.render(ref.current, { sitekey: siteKey, language: locale, theme: 'auto' });
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
            if (widgetId) window.turnstile?.remove(widgetId);
        };
    }, [siteKey, locale]);

    if (!siteKey) return null;
    return <div ref={ref} />;
}
