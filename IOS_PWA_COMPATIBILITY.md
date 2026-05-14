# iOS Safari PWA Compatibility

## Verified Behaviours

The following `<meta>` tags in `index.html` enable iOS Safari home-screen PWA mode:

| Tag | Value | Purpose |
|-----|-------|---------|
| `apple-mobile-web-app-capable` | `yes` | Full-screen mode when added to home screen |
| `apple-mobile-web-app-status-bar-style` | `default` | Status bar matches theme |
| `apple-mobile-web-app-title` | `ActivityBuddy` | Home-screen icon label |
| `theme-color` | `#f59e0b` | Browser chrome tint |
| `viewport` | `width=device-width, initial-scale=1.0, viewport-fit=cover` | Safe-area insets |
| `apple-touch-icon` | `/apple-touch-icon.png` | 180×180 px home-screen icon |

## Manifest

`display: standalone` and `orientation: portrait` are set in `vite.config.ts` PWA manifest.

## Service Worker

`registerType: 'prompt'` is used so iOS Safari users control when the SW is activated.

## Known Limitations

| Issue | iOS Version | Workaround |
|-------|-------------|------------|
| No `beforeinstallprompt` event | All iOS | Users must manually "Add to Home Screen" via Share sheet |
| IndexedDB may be wiped after 7 days if app not opened | iOS 13.4+ | Show reminder banner after 6 days |
| `navigator.storage.persist()` not supported | iOS <16.4 | Handled gracefully — no prompt shown |
| Service worker update requires page reload | All iOS | `UpdatePrompt` component handles this |
| Background sync not supported | All iOS | App uses foreground-only sync |

## Testing Checklist

- [ ] Open on iOS Safari (iPhone, latest iOS)
- [ ] Tap Share → "Add to Home Screen"
- [ ] Verify full-screen launch (no browser chrome)
- [ ] Navigate to all 4 tabs, verify no white flash between routes
- [ ] Enable airplane mode, reopen from home screen — verify offline works
- [ ] Complete an activity and verify badge earned toast appears
- [ ] Open Settings and verify Export/Import work
- [ ] Verify font sizes are legible (at least 16px on inputs to prevent zoom)
