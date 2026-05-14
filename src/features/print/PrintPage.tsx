// MIT License — Summer Activity Buddy
import { useState } from 'react'
import { useStore, useScheduleForDay } from '../../data-layer/store'
import { useShallow } from 'zustand/react/shallow'
import { Button } from '../../design-system/Button'
import { EmptyState } from '../../design-system/EmptyState'
import type { Activity, ScheduleItem } from '../../data-layer/db'
import styles from './PrintPage.module.css'

function formatTime(minutesSinceMidnight: number): string {
  const h = Math.floor(minutesSinceMidnight / 60)
  const m = minutesSinceMidnight % 60
  const ampm = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${m.toString().padStart(2, '0')} ${ampm}`
}

function ActivityCard({ activity }: { activity: Activity }) {
  return (
    <div className={styles.actCard}>
      <div className={styles.actHeader}>
        <span className={styles.actIcon}>{activity.iconRef}</span>
        <div>
          <h3 className={styles.actTitle}>{activity.title}</h3>
          <span className={styles.actMeta}>
            {activity.durationTier} · {activity.weatherSuitability}
          </span>
        </div>
      </div>
      {activity.materialsList.length > 0 && (
        <div className={styles.materials}>
          <strong>You need:</strong> {activity.materialsList.join(', ')}
        </div>
      )}
      <ol className={styles.steps}>
        {activity.instructions.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </div>
  )
}

function DailyChecklist({
  items,
  activities,
  dayLabel,
}: {
  items: ScheduleItem[]
  activities: Activity[]
  dayLabel: string
}) {
  return (
    <div className={styles.checklist}>
      <h2 className={styles.checklistDate}>{dayLabel}</h2>
      {items.map(si => {
        const act = activities.find(a => a.id === si.activityId)
        return (
          <div key={si.id} className={styles.checkItem}>
            <span className={styles.checkBox}>☐</span>
            <span className={styles.checkIcon}>{act?.iconRef}</span>
            <div className={styles.checkInfo}>
              <span className={styles.checkTitle}>{act?.title ?? 'Activity'}</span>
              <span className={styles.checkTime}>
                {formatTime(si.slotStart)} · {si.slotDuration} min
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function PrintPage() {
  const { activities, ui } = useStore(useShallow(s => ({ activities: s.activities, ui: s.ui })))
  const scheduleItems = useScheduleForDay(ui.selectedDay)
  const [printFailed, setPrintFailed] = useState(false)

  const dayLabel = new Date(ui.selectedDay + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const triggerPrint = () => {
    try {
      window.print()
    } catch {
      setPrintFailed(true)
    }
  }

  if (scheduleItems.length === 0) {
    return (
      <EmptyState
        emoji="🖨️"
        title="Nothing to print"
        description="Add activities to the schedule first!"
      />
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.controls}>
        <Button variant="primary" onClick={triggerPrint}>
          🖨️ Print Daily Checklist
        </Button>
      </div>

      {printFailed && (
        <p className={styles.fallback}>
          Your browser blocked printing. Use the checklist below instead!
        </p>
      )}

      <div className={styles.printArea}>
        {/* Daily checklist */}
        <DailyChecklist items={scheduleItems} activities={activities} dayLabel={dayLabel} />

        {/* 4-up activity cards */}
        <div className={styles.cardGrid}>
          {scheduleItems.map(si => {
            const act = activities.find(a => a.id === si.activityId)
            return act ? <ActivityCard key={si.id} activity={act} /> : null
          })}
        </div>
      </div>
    </div>
  )
}
