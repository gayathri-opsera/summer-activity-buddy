# 🌞 Summer Activity Buddy

A fun, offline-first Progressive Web App for kids (kindergarten–2nd grade) to discover and schedule screen-free summer activities.

[![Validate](https://github.com/example/summer-activity-buddy/actions/workflows/validate.yml/badge.svg)](https://github.com/example/summer-activity-buddy/actions/workflows/validate.yml)
[![Build](https://github.com/example/summer-activity-buddy/actions/workflows/build.yml/badge.svg)](https://github.com/example/summer-activity-buddy/actions/workflows/build.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Features

- 📚 **110+ curated activities** — outdoor, creative, science, reading, social and more
- 📅 **Daily & weekly schedule builder** — drag-and-drop timetable with templates
- 🏆 **Badge system** — 15 achievement badges for completion streaks and theme mastery
- 🌤 **Weather integration** — Open-Meteo API surfaces weather-appropriate suggestions
- 👨‍👩‍👧 **Parental gate** — cognitive arithmetic challenge guards parent-only settings
- 🔒 **100% offline** — IndexedDB storage, Workbox precaching, service worker
- 🔐 **Privacy-first** — no accounts, no tracking, no analytics, COPPA compliant

## Tech Stack

| Layer | Technology |
|-------|------------|
| UI | React 19, TypeScript strict, CSS Modules |
| Build | Vite 8, vite-plugin-pwa, Workbox |
| Data | Dexie.js (IndexedDB), Zustand |
| Routing | React Router v7 |
| Testing | Vitest, React Testing Library, Playwright |
| CI/CD | GitHub Actions → GitHub Pages |
| Security | AES-256-GCM (Web Crypto), CSP, security headers |

## Project Structure

```
src/
├── app-shell/         # AppShell, BottomNav, ErrorBoundary, router
├── data-layer/        # Dexie schema, Zustand store, seed data
├── design-system/     # Tokens, Button, Card, Toast, EmptyState, LoadingSkeleton
├── features/
│   ├── gamification/  # Mascot, badges, badgeEvaluator
│   ├── library/       # Activity browse & filter
│   ├── onboarding/    # First-launch flow
│   ├── parent/        # ParentalGate, useParentModeGuard
│   ├── print/         # Printable activity cards & checklists
│   ├── settings/      # Data management, export/import, privacy
│   └── timetable/     # Day/week view, drag-drop, templates, wishlist
└── services/          # cryptoService, weatherService, auditService, healthCheck
```

## Getting Started

### Prerequisites

- Node.js 22+
- npm 10+

### Install

```bash
git clone https://github.com/example/summer-activity-buddy
cd summer-activity-buddy
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Testing

```bash
# Unit tests (Vitest)
npm test

# Unit tests with coverage
npm run test:coverage

# E2E tests (Playwright) — requires a preview build
npm run build && npm run test:e2e
```

### Build

```bash
npm run build
```

Output is in `dist/`. Verify no sensitive files:

```bash
npm run check-bundle-size
```

### Linting & Type-checking

```bash
npm run lint
npm run typecheck
npm run license-check
```

## CI/CD

| Workflow | Trigger | Steps |
|----------|---------|-------|
| `validate.yml` | Push / PR | typecheck → lint → test → license-check |
| `build.yml` | Push to main | build → bundle-size → sensitive-file check → Lighthouse CI |
| `e2e.yml` | Push / PR | build → Playwright (Chromium + Mobile Safari) |
| `deploy.yml` | Push to main | build → deploy to GitHub Pages |

## Privacy & Compliance

See [COPPA_CHECKLIST.md](COPPA_CHECKLIST.md) and the [Privacy Policy](public/privacy-policy.html).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 Summer Activity Buddy contributors
