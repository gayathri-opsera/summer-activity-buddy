// MIT License — Summer Activity Buddy
import { useCallback } from 'react'
import { useStore } from '../../data-layer/store'
import { logAction } from '../../services/auditService'

/** Hook that checks parent mode expiry and auto-downgrades on idle/absolute TTL */
export function useParentModeGuard() {
  const preferences = useStore(s => s.preferences)
  const setMode = useStore(s => s.setMode)

  const checkExpiry = useCallback(() => {
    if (preferences.mode === 'parent' && preferences.parentTokenExpiry) {
      if (Date.now() > preferences.parentTokenExpiry) {
        setMode('child')
        logAction('parent_mode_exit', 'auth', { reason: 'timeout' }).catch(console.error)
      }
    }
  }, [preferences, setMode])

  return { isParent: preferences.mode === 'parent', checkExpiry }
}
