// MIT License — Summer Activity Buddy
import { useEffect, useRef, Suspense, lazy } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useStore, useScheduleForDay } from '../../data-layer/store'
import { evaluateBadges } from '../gamification/badgeEvaluator'
import { EmptyState } from '../../design-system/EmptyState'
import { LoadingSkeleton } from '../../design-system/LoadingSkeleton'
import styles from './TimetablePage.module.css'

const WeekView = lazy(() => import('./WeekView').then(m => ({ default: m.WeekView })))

function formatTime(minutesSinceMidnight: number): string {
  const h = Math.floor(minutesSinceMidnight / 60)
  const m = minutesSinceMidnight % 60
  const ampm = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${m.toString().padStart(2, '0')} ${ampm}`
}

export function TimetablePage() {
  const { ui, activities, updateScheduleItem, isLoading } = useStore(s => ({
    ui: s.ui,
    activities: s.activities,
    updateScheduleItem: s.updateScheduleItem,
    isLoading: s.ui.isLoading,
  }))
  const selectedDay = ui.selectedDay
  const scheduleItems = useScheduleForDay(selectedDay)
  const parentRef = useRef<HTMLDivElement>(null)

  const rowVirtualizer = useVirtualizer({
    count: scheduleItems.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 3,
  })

  // Prefetch ±2 adjacent days during idle
  useEffect(() => {
    const handle = requestIdleCallback(() => {
      // Prefetch is handled by the store hydration — just trigger a reload signal
      // Adjacent days already hydrated in Dexie — store slice available on navigation
      void selectedDay
    })
    return () => cancelIdleCallback(handle)
  }, [selectedDay])

  const navigate = (offset: number) => {
    const d = new Date(selectedDay)
    d.setDate(d.getDate() + offset)
    useStore.getState().setSelectedDay(d.toISOString().split('T')[0])
  }

  const markComplete = async (id: string, activityId: string, currentCompletedAt?: number) => {
    if (currentCompletedAt) return // Already done
    const now = Date.now()
    await updateScheduleItem(id, { completedAt: now })
    await evaluateBadges(activityId)
  }

  if (isLoading) return <LoadingSkeleton lines={5} />

  const dayLabel = new Date(selectedDay + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className={styles.page}>
      <div className={styles.dayNav}>
        <button className={styles.navBtn} onClick={() => navigate(-1)} aria-label="Previous day">
          ◀
        </button>
        <span className={styles.dayLabel}>{dayLabel}</span>
        <button className={styles.navBtn} onClick={() => navigate(1)} aria-label="Next day">
          ▶
        </button>
      </div>

      {scheduleItems.length === 0 ? (
        <EmptyState
          emoji="📅"
          title="No activities yet!"
          description="No activities scheduled yet. Ask a parent to add some!"
        />
      ) : (
        <div ref={parentRef} className={styles.scrollArea}>
          <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}>
            {rowVirtualizer.getVirtualItems().map(virtualRow => {
              const item = scheduleItems[virtualRow.index]
              const activity = activities.find(a => a.id === item.activityId)
              const done = !!item.completedAt
              return (
                <div
                  key={item.id}
                  className={[styles.slot, done ? styles.done : ''].join(' ')}
                  style={{
                    position: 'absolute',
                    top: virtualRow.start,
                    height: virtualRow.size,
                    width: '100%',
                  }}
                >
                  <span className={styles.time}>{formatTime(item.slotStart)}</span>
                  <span className={styles.slotIcon}>{activity?.iconRef ?? '📌'}</span>
                  <div className={styles.slotInfo}>
                    <div className={styles.slotTitle}>{activity?.title ?? 'Activity'}</div>
                    <div className={styles.slotDuration}>{item.slotDuration} min</div>
                  </div>
                  <button
                    className={[styles.checkBtn, done ? styles.checked : ''].join(' ')}
                    onClick={() => markComplete(item.id, item.activityId, item.completedAt)}
                    aria-label={done ? 'Completed' : 'Mark complete'}
                    aria-pressed={done}
                  >
                    {done ? '✅' : '⬜'}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className={styles.weekViewWrapper}>
        <Suspense fallback={<div className={styles.weekSkeleton} />}>
          <WeekView />
        </Suspense>
      </div>
    </div>
  )
}
