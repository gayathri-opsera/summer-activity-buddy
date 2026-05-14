# Pre-Launch Release Checklist

> Complete every item before tagging a release. Mark each with [x] when done.

## Build Verification

- [ ] `npm run typecheck` — 0 errors
- [ ] `npm run lint` — 0 errors (warnings OK)
- [ ] `npm test` — all unit tests pass
- [ ] `npm run build` — production build succeeds
- [ ] `npm run check-bundle-size` — no chunk exceeds 500 KB, total JS ≤ 2 MB
- [ ] `dist/` contains no `.map`, `.env`, `.key`, `.pem` files
- [ ] `npm run license-check` — all licenses approved

## Data Layer

- [ ] `npm run validate-activities` — seed data validates (≥110 activities, all enums valid)
- [ ] IndexedDB schema version matches `db.ts` — confirm no migration regressions
- [ ] Seed import is idempotent (run twice, count stays the same)

## PWA / Offline

- [ ] Service worker registers on first load (check DevTools → Application)
- [ ] App loads fully after going offline (airplane mode test)
- [ ] "Add to Home Screen" works on iOS Safari
- [ ] "Add to Home Screen" works on Android Chrome
- [ ] `manifest.webmanifest` passes Chrome's installability check
- [ ] UpdatePrompt appears after simulating a new SW version

## Features

- [ ] Onboarding flow shows on first launch, skips on second
- [ ] Activity library shows all activities with search and filter working
- [ ] Wishlist: child adds activity → parent approves → appears in schedule
- [ ] Timetable: drag-and-drop reordering works in parent mode
- [ ] Template browser: applying a template populates the schedule
- [ ] Activity completion: marking done triggers badge evaluation
- [ ] Badge earned toast appears on first badge unlock
- [ ] Mascot dialogue changes between morning / afternoon / evening
- [ ] Weather widget shows forecast (requires network)
- [ ] Print page: Activity cards and daily checklist print without browser chrome

## Parental Gate

- [ ] Gate appears when navigating to parent features
- [ ] Correct answer grants parent mode
- [ ] Wrong answer shows error
- [ ] Parent mode expires after 30 minutes (check audit log)
- [ ] "Clear All Data" requires confirmation step

## Accessibility (WCAG 2.1 AA)

- [ ] Skip-to-content link visible on Tab key
- [ ] All interactive elements reachable by keyboard
- [ ] All images have alt text or `aria-hidden="true"`
- [ ] Focus indicators visible on all focusable elements
- [ ] Color contrast ≥ 4.5:1 for normal text (check with axe DevTools)
- [ ] Reduced-motion preference respected (no animations)
- [ ] Screen reader announces route changes

## Security

- [ ] CSP header present and restrictive (no `unsafe-eval`)
- [ ] `X-Frame-Options: DENY` header present
- [ ] No third-party scripts loaded (check Network tab)
- [ ] AES-256-GCM encryption used for city name storage
- [ ] Audit log records parent-mode actions

## Performance (Lighthouse)

- [ ] Performance score ≥ 80
- [ ] Accessibility score ≥ 90
- [ ] Best Practices score ≥ 90
- [ ] PWA score ≥ 95
- [ ] LCP ≤ 2.5 s on simulated mobile (Moto G4)

## Documentation

- [ ] `README.md` reflects current feature set
- [ ] `COPPA_CHECKLIST.md` up to date
- [ ] `IOS_PWA_COMPATIBILITY.md` testing checklist completed
- [ ] `RUNBOOK.md` service worker recovery steps verified
- [ ] `public/privacy-policy.html` accurate and reachable

## Release Steps

1. Update `version` in `package.json` (semver)
2. Update `public/version.json` with new version, build hash, and timestamp
3. Run full checklist above
4. `git tag v<version> && git push origin v<version>`
5. GitHub Actions deploy workflow deploys to GitHub Pages automatically
6. Verify production URL loads the new version within 5 minutes
7. Check `/health.json` returns `{"status":"ok"}`
