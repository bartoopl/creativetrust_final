/**
 * Antyspam utility functions for form protection
 */

// Rate limiting storage (in-memory, will reset on server restart)
// For production, consider using Redis or a database
interface RateLimitEntry {
    count: number;
    resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// Configuration
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes in milliseconds
const RATE_LIMIT_MAX_REQUESTS = 3; // Max 3 submissions per IP per window
const MIN_FORM_FILL_TIME = 3000; // Minimum 3 seconds to fill the form (in milliseconds)
const MAX_FORM_AGE = 24 * 60 * 60 * 1000; // a form open for over a day is not a live visitor
const MAX_LINKS = 2; // legitimate enquiries rarely contain more than a link or two
const HONEYPOT_FIELD_NAME = 'website'; // Name of the honeypot field
// Redirectors that hide the target; an enquiry has no reason to use one.
// The shortener must be the host: after "//", a space or a bracket, not inside a path.
const SHORTENER_LINK = /(?<=^|\s|\/\/|[(<["'])(?:www\.)?(?:share\.google|bit\.ly|tinyurl\.com|t\.ly|cutt\.ly|rebrand\.ly|is\.gd|goo\.su)\//i;
// ">> https://…", "-> https://…": the call-to-click opening of link spam. The landing forms
// prefix the visitor's text with "Wiadomość: " / "Message: ".
const ARROW_LINK = /(?:^\s*|\n(?:Wiadomość|Message):\s*)(?:>+|[-=]+>|»+|→)\s*(?:https?:\/\/|www\.)/i;

/**
 * Get client IP address from request
 */
export function getClientIP(request: Request): string {
    // Behind Cloudflare, cf-connecting-ip is set by the edge and cannot be spoofed by the client.
    const cfConnectingIP = request.headers.get('cf-connecting-ip');
    const realIP = request.headers.get('x-real-ip');
    const forwarded = request.headers.get('x-forwarded-for');

    if (cfConnectingIP) return cfConnectingIP.trim();
    if (realIP) return realIP.trim();
    if (forwarded) return forwarded.split(',')[0].trim();

    return 'unknown';
}

/**
 * Check rate limiting for an IP address
 */
export function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
    const now = Date.now();
    const entry = rateLimitStore.get(ip);
    
    // Clean up old entries periodically
    if (rateLimitStore.size > 1000) {
        for (const [key, value] of rateLimitStore.entries()) {
            if (value.resetAt < now) {
                rateLimitStore.delete(key);
            }
        }
    }
    
    // If no entry exists or window has expired, create new entry
    if (!entry || entry.resetAt < now) {
        rateLimitStore.set(ip, {
            count: 1,
            resetAt: now + RATE_LIMIT_WINDOW
        });
        return { allowed: true };
    }
    
    // Check if limit exceeded
    if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
        const retryAfter = Math.ceil((entry.resetAt - now) / 1000); // seconds
        return { allowed: false, retryAfter };
    }
    
    // Increment count
    entry.count++;
    rateLimitStore.set(ip, entry);
    
    return { allowed: true };
}

/**
 * Validate honeypot field (should be empty for legitimate users)
 */
export function validateHoneypot(data: Record<string, any>): boolean {
    const honeypotValue = data[HONEYPOT_FIELD_NAME];
    // If honeypot field is filled, it's likely a bot
    return typeof honeypotValue !== 'string' ? !honeypotValue : honeypotValue.trim() === '';
}

/**
 * Validate form fill time (bot forms are usually filled too quickly)
 */
export function validateFormTime(formTimestamp: unknown): boolean {
    // A missing/garbled timestamp means the request did not come from our form.
    if (typeof formTimestamp !== 'number' || !Number.isFinite(formTimestamp)) return false;
    const elapsed = Date.now() - formTimestamp;
    return elapsed >= MIN_FORM_FILL_TIME && elapsed <= MAX_FORM_AGE;
}

/**
 * Additional validation checks for spam detection
 */
export function validateContent(data: { name?: string; email?: string; message?: string; shopUrl?: unknown }): { valid: boolean; reason?: string } {
    const { name, email, message, shopUrl } = data;
    const shortLinkReason = 'Skrócone linki nie są przyjmowane. Podaj pełny adres strony.';
    
    // The newsletter form has no message, only the store address.
    if (typeof shopUrl === 'string' && SHORTENER_LINK.test(shopUrl.trim())) {
        return { valid: false, reason: shortLinkReason };
    }
    
    // Check for suspicious patterns
    if (name) {
        // Multiple consecutive identical characters (e.g., "aaa")
        if (/(.)\1{4,}/.test(name)) {
            return { valid: false, reason: 'Podejrzany format imienia' };
        }
        
        // Suspicious patterns (e.g., "test123", "asdf")
        if (/^(test|asdf|qwerty|spam|admin)/i.test(name)) {
            return { valid: false, reason: 'Podejrzana nazwa' };
        }
    }
    
    if (email) {
        // Check for disposable email domains (common in spam)
        const disposableDomains = [
            'tempmail.com', 'throwaway.email', '10minutemail.com',
            'guerrillamail.com', 'mailinator.com', 'trashmail.com',
            'yopmail.com', 'fakeinbox.com', 'temp-mail.org', 'getnada.com',
            'sharklasers.com', 'guerrillamail.org', 'maildrop.cc'
        ];
        const domain = email.split('@')[1]?.toLowerCase();
        if (domain && disposableDomains.some(d => domain.includes(d))) {
            return { valid: false, reason: 'Podejrzany adres email' };
        }
    }
    
    if (message) {
        // Check for excessive links (spam often contains many URLs)
        const linkCount = (message.match(/https?:\/\//gi) || []).length;
        if (linkCount > MAX_LINKS) {
            return { valid: false, reason: 'Zbyt wiele linków w wiadomości' };
        }
        
        if (SHORTENER_LINK.test(message) || ARROW_LINK.test(message)) {
            return { valid: false, reason: shortLinkReason };
        }
        
        // Check for suspicious patterns (e.g., excessive capitalization, repeated characters)
        if (message.length > 1000 && /(.)\1{10,}/.test(message)) {
            return { valid: false, reason: 'Podejrzana treść wiadomości' };
        }
        
        // Check for common spam keywords
        const spamKeywords = ['buy now', 'click here', 'limited offer', 'act now', 'free money'];
        const messageLower = message.toLowerCase();
        if (spamKeywords.some(keyword => messageLower.includes(keyword))) {
            // This is a soft check - might have false positives
            // Only flag if combined with other suspicious patterns
        }
    }
    
    return { valid: true };
}

/**
 * Main antispam validation function
 */
export function validateAntispam(
    request: Request,
    data: Record<string, any>,
    formTimestamp?: unknown
): { valid: boolean; error?: string; retryAfter?: number } {
    // 1. Rate limiting
    const ip = getClientIP(request);
    const rateLimit = checkRateLimit(ip);
    
    if (!rateLimit.allowed) {
        return {
            valid: false,
            error: `Zbyt wiele prób wysłania formularza. Spróbuj ponownie za ${Math.ceil(rateLimit.retryAfter! / 60)} minut.`,
            retryAfter: rateLimit.retryAfter
        };
    }
    
    // 2. Honeypot validation
    if (!validateHoneypot(data)) {
        console.log('Honeypot triggered for IP:', ip);
        // Return generic error to not reveal the protection
        return {
            valid: false,
            error: 'Wystąpił błąd podczas przetwarzania formularza.'
        };
    }
    
    // 3. Form time validation
    if (!validateFormTime(formTimestamp)) {
        console.log('Form filled too quickly for IP:', ip);
        return {
            valid: false,
            error: 'Formularz został wypełniony zbyt szybko. Proszę wypełnić go ponownie.'
        };
    }
    
    // 4. Content validation
    const contentValidation = validateContent(data);
    if (!contentValidation.valid) {
        console.log('Content validation failed for IP:', ip, contentValidation.reason);
        return {
            valid: false,
            error: contentValidation.reason || 'Nieprawidłowa zawartość formularza.'
        };
    }
    
    return { valid: true };
}

/**
 * Per-address limit, so one e-mail cannot be used to trigger unlimited mail from us
 * (the confirmation e-mail goes to whatever address the sender typed).
 */
const emailStore = new Map<string, RateLimitEntry>();
const EMAIL_WINDOW = 24 * 60 * 60 * 1000;
const EMAIL_MAX = 2;

export function checkEmailRateLimit(email: string): boolean {
    const now = Date.now();
    const key = email.trim().toLowerCase();
    if (emailStore.size > 1000) {
        for (const [k, v] of emailStore.entries()) if (v.resetAt < now) emailStore.delete(k);
    }
    const entry = emailStore.get(key);
    if (!entry || entry.resetAt < now) {
        emailStore.set(key, { count: 1, resetAt: now + EMAIL_WINDOW });
        return true;
    }
    if (entry.count >= EMAIL_MAX) return false;
    entry.count++;
    return true;
}

/** True when the text contains a URL or www. address - such senders get no auto-reply. */
export function containsLink(text: string): boolean {
    return /(https?:\/\/|www\.)/i.test(text);
}

/**
 * Cloudflare Turnstile verification. Enforced only when TURNSTILE_SECRET_KEY is set,
 * so the site keeps working until the keys are configured.
 */
export async function verifyTurnstile(token: unknown, ip: string): Promise<boolean> {
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) return true;
    if (typeof token !== 'string' || !token || token.length > 2048) return false;
    try {
        const body = new URLSearchParams({ secret, response: token });
        if (ip && ip !== 'unknown') body.set('remoteip', ip);
        const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST',
            body,
            signal: AbortSignal.timeout(5000),
        });
        const json = (await res.json()) as { success?: boolean };
        return json.success === true;
    } catch (error) {
        console.error('Turnstile verification failed:', error);
        return false;
    }
}

export { HONEYPOT_FIELD_NAME, MIN_FORM_FILL_TIME };

