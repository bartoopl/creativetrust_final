# Contact form spam hardening

Goal: stop the spam flood through /api/contact (and the landing lead forms that post to it).

## Scope
- Server: required+bounded form timestamp, honeypot type-safety, max 2 links, input length caps/CRLF strip,
  Cloudflare IP header preferred, optional Turnstile verification (TURNSTILE_SECRET_KEY),
  confirmation e-mail only without links and max 2/address/day (stops using us as a spam relay).
- Client: TurnstileWidget in ContactForm and LandingLeadForm (renders only with NEXT_PUBLIC_TURNSTILE_SITE_KEY).
Non-goals: persistent (Redis) rate limit, Cloudflare WAF rules (infra, no code).

## Progress

### Phase 1: Hardening

- [x] 1.1 Server-side antispam + route changes
- [x] 1.2 Turnstile widget wired into both forms
- [x] 1.3 Unit tests (scripts/antispam.test.mjs)
