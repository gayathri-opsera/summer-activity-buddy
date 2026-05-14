# Service Worker Recovery Runbook

**MTTR Target:** < 5 minutes

## 1. Trigger Emergency Rollback

When a bad deploy bricks the app:

```bash
# 1. Identify last known-good artifact in GitHub Actions
#    Go to: Actions → Build → Select previous successful run → Download artifact

# 2. Re-deploy the previous artifact via the production workflow
#    Go to: Actions → Deploy to Production → Run workflow → Input artifact name

# 3. Verify recovery at the production URL (see Section 3)
```

## 2. Deploy a Force-Cache-Purge Version

When users are stuck on a broken cached version:

```bash
# 1. Set forceUpdate: true in version.json before building
echo '{"version":"<new>","buildHash":"purge","timestamp":"<now>","forceUpdate":true}' > public/version.json

# 2. Build and deploy normally
npm run build
# → Push to main and let the deploy workflow run

# 3. The service worker checks version.json on activation
#    If forceUpdate=true, it deletes all caches and reloads
#    Users will see a fresh install on their next visit
```

## 3. Verify Recovery

```bash
# Health check script
npm run health-check  # (WO-037)

# Manual checks:
# ✓ Site loads at https://<your-pages-url>
# ✓ index.html returns 200
# ✓ /sw.js is present with Cache-Control: no-cache
# ✓ /version.json is accessible
# ✓ Open DevTools > Application > Service Workers — status: activated
```

## 4. Auto-Recovery from Corrupted IndexedDB

The app automatically detects corrupted schema (missing tables) via `validateSchema()`.
When triggered:

1. All IndexedDB tables are cleared
2. Seed data is re-imported from bundled JSON
3. A toast notification shows: "We refreshed your activity library. Your schedule is safe!"
4. User's schedule items may be lost if corruption was in `scheduleItems`

**No manual action needed** — the next app launch will self-heal.

## 5. Force-Update Mechanism (Offline Users)

The service worker stores the `forceUpdate` flag from `version.json` in cache.
When a user who was offline comes back online:

1. Service worker fetches fresh `version.json`
2. If `forceUpdate: true`, it calls `self.skipWaiting()` and `clients.claim()`
3. All caches are deleted
4. Page reloads with fresh assets

This works even if the user hasn't opened the app yet — the SW activates on next visit.
