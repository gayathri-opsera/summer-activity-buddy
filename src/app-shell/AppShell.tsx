// MIT License — Summer Activity Buddy
import { Suspense, useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { ErrorBoundary } from './ErrorBoundary'
import { OfflineIndicator } from './OfflineIndicator'
import { UpdatePrompt } from './UpdatePrompt'
import { OnboardingFlow } from '../features/onboarding/OnboardingFlow'
import { useStore } from '../data-layer/store'
import { importSeedActivities } from '../data-layer/seedImport'
import seedData from '../data-layer/activities-seed.json'
import { useShallow } from 'zustand/react/shallow'
import styles from './AppShell.module.css'

function PageSkeleton() {
  return (
    <div className={styles.skeleton} aria-label="Loading…" aria-busy="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className={styles.skeletonBlock} />
      ))}
    </div>
  )
}

export function AppShell() {
  const { onboardingComplete, hydrate } = useStore(
    useShallow(s => ({
      onboardingComplete: s.preferences.onboardingComplete,
      hydrate: s.hydrate,
    }))
  )
  const [dismissed, setDismissed] = useState(false)
  const showOnboarding = !onboardingComplete && !dismissed

  useEffect(() => {
    const init = async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await importSeedActivities(seedData as any)
        await hydrate()
      } catch (err) {
        console.error('[AppShell] init error', err)
      }
    }
    void init()
    // Run only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={styles.shell}>
      <a href="#main-content" className={styles.skipLink}>
        Skip to main content
      </a>
      <OfflineIndicator />
      <header className={styles.header} role="banner">
        <h1>🌞 Summer Activity Buddy</h1>
      </header>
      <main id="main-content" className={styles.main} tabIndex={-1}>
        <ErrorBoundary>
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <BottomNav />
      <UpdatePrompt />
      {showOnboarding && <OnboardingFlow onComplete={() => setDismissed(true)} />}
    </div>
  )
}
