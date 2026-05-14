# COPPA Compliance Checklist

> Children's Online Privacy Protection Act (COPPA) — self-assessment for Summer Activity Buddy

## Data Collection

- [x] **No personal information collected** — no name, email, address, phone, location, or device ID
- [x] **No user accounts** — no registration or sign-in flow
- [x] **No server-side storage** — all data lives in device-local IndexedDB only
- [x] **No analytics** — no Google Analytics, Mixpanel, Segment, or equivalent SDK
- [x] **No crash reporting** — no Sentry, Bugsnag, or third-party error tracking
- [x] **No advertising** — no ad SDKs, no ad-based monetisation
- [x] **No behavioural profiling** — no tracking pixels or fingerprinting

## Network & APIs

- [x] **Minimal network surface** — only Open-Meteo weather API (optional, no PII sent)
- [x] **CSP enforced** — `connect-src` restricted to `api.open-meteo.com` and `geocoding-api.open-meteo.com`
- [x] **No social embeds** — no Facebook, Twitter, or Google API calls
- [x] **No CDN-hosted fonts or scripts** — all assets bundled and served locally

## Parental Controls

- [x] **Parental gate** — arithmetic challenge guards settings and data management
- [x] **Parent mode expiry** — auto-reverts to child mode after 30 minutes
- [x] **Audit log** — sensitive parent actions are recorded locally
- [x] **Data deletion** — parents can erase all data from Settings page
- [x] **Data export/import** — parents can backup and restore data

## Privacy Policy

- [x] **Privacy policy published** at `/privacy-policy.html`
- [x] **Clear language** — written in plain English, not legalese
- [x] **Accessible from app** — linked in Settings page About section
- [x] **COPPA language** — explicitly states no collection, no transmission, no sharing

## Security

- [x] **AES-256-GCM encryption** — city names (only quasi-personal data) encrypted at rest
- [x] **Security headers** — `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`
- [x] **Permissions-Policy** — camera, microphone, and geolocation disabled
- [x] **No source maps in production** — build hardened, no `.map` files in dist
- [x] **Sensitive file exclusion** — CI step verifies no `.env`, `.key`, `.pem` in build output

## Verification Steps

Before each release:

1. Run `npm run build` and verify `dist/` contains no `.map` files
2. Check Network tab — confirm no requests to unintended third-party origins
3. Confirm privacy policy URL is reachable at `/privacy-policy.html`
4. Verify Settings page links to privacy policy
5. Run lighthouse audit — confirm no mixed content warnings

## Disclaimer

This checklist is a self-assessment. For apps distributed at scale to children under 13,
consult a qualified privacy attorney to verify full COPPA compliance.
