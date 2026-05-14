// MIT License — Summer Activity Buddy
import { useEffect, useState } from 'react'
import styles from './OfflineIndicator.module.css'

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (isOnline) return null

  return (
    <div className={styles.badge} role="status" aria-live="polite">
      📴 Offline — everything still works!
    </div>
  )
}
