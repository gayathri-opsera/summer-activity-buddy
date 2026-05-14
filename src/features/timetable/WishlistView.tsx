// MIT License — Summer Activity Buddy
import { useStore } from '../../data-layer/store'
import { useShallow } from 'zustand/react/shallow'
import { db } from '../../data-layer/db'
import { logAction } from '../../services/auditService'
import { EmptyState } from '../../design-system/EmptyState'
import { Button } from '../../design-system/Button'
import styles from './WishlistView.module.css'

export function WishlistView() {
  const { wishlistItems, activities, isParent, hydrate } = useStore(
    useShallow(s => ({
      wishlistItems: s.wishlistItems,
      activities: s.activities,
      isParent: s.preferences.mode === 'parent',
      hydrate: s.hydrate,
    }))
  )

  const pending = wishlistItems.filter(w => w.status === 'pending')

  const approve = async (id: string, activityId: string) => {
    const today = new Date().toISOString().split('T')[0]
    // eslint-disable-next-line react-hooks/purity
    const now = Date.now()
    // eslint-disable-next-line react-hooks/purity
    const uid = `si-${String(now)}-${String(Math.random()).slice(2)}`
    const newItem = {
      id: uid,
      activityId,
      dayKey: today,
      slotStart: 10 * 60,
      slotDuration: 30,
      order: 999,
      createdAt: now,
    }
    await db.scheduleItems.add(newItem)
    await db.wishlistItems.update(id, { status: 'approved' })
    await logAction('wishlist_approve', 'wishlistItem', { id, activityId })
    await hydrate()
  }

  const reject = async (id: string, activityId: string) => {
    await db.wishlistItems.update(id, { status: 'rejected' })
    await logAction('wishlist_reject', 'wishlistItem', { id, activityId })
    await hydrate()
  }

  if (pending.length === 0) {
    return (
      <EmptyState
        emoji="💝"
        title="Wishlist is empty"
        description="Add activities from the library!"
      />
    )
  }

  return (
    <div className={styles.list}>
      <h2 className={styles.heading}>⭐ Wish List</h2>
      {pending.map(w => {
        const act = activities.find(a => a.id === w.activityId)
        return (
          <div key={w.id} className={styles.item}>
            <span className={styles.icon}>{act?.iconRef ?? '🎯'}</span>
            <span className={styles.title}>{act?.title ?? 'Activity'}</span>
            {isParent && (
              <div className={styles.actions}>
                <Button variant="secondary" size="sm" onClick={() => approve(w.id, w.activityId)}>
                  ✓ Add
                </Button>
                <Button variant="ghost" size="sm" onClick={() => reject(w.id, w.activityId)}>
                  ✕
                </Button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
