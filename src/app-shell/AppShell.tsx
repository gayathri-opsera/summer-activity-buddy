// MIT License — Summer Activity Buddy
import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { ErrorBoundary } from './ErrorBoundary'
import { OfflineIndicator } from './OfflineIndicator'
import { UpdatePrompt } from './UpdatePrompt'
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
  return (
    <div className={styles.shell}>
      <OfflineIndicator />
      <header className={styles.header}>
        <h1>🌞 Summer Activity Buddy</h1>
      </header>
      <main className={styles.main}>
        <ErrorBoundary>
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <BottomNav />
      <UpdatePrompt />
    </div>
  )
}
