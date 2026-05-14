// MIT License — Summer Activity Buddy
import { useRegisterSW } from 'virtual:pwa-register/react'
import styles from './UpdatePrompt.module.css'

export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r: ServiceWorkerRegistration | undefined) {
      if (r) setInterval(() => r.update(), 60 * 60 * 1000)
    },
  })

  if (!needRefresh) return null

  return (
    <div className={styles.banner} role="status" aria-live="polite">
      <span>🆕 A new version is ready!</span>
      <button
        className={styles.reloadBtn}
        onClick={() => updateServiceWorker(true)}
        aria-label="Reload app to apply update"
      >
        Reload
      </button>
      <button
        className={styles.dismissBtn}
        onClick={() => setNeedRefresh(false)}
        aria-label="Dismiss update notification"
      >
        Later
      </button>
    </div>
  )
}
