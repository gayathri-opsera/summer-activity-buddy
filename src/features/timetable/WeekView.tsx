// MIT License — Summer Activity Buddy
import { useStore } from '../../data-layer/store'
import { useShallow } from 'zustand/react/shallow'
import styles from './WeekView.module.css'

function getWeekDays(centerDay: string): string[] {
  const base = new Date(centerDay + 'T12:00:00')
  const dow = base.getDay()
  const monday = new Date(base)
  monday.setDate(base.getDate() - ((dow + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d.toISOString().split('T')[0]
  })
}

export function WeekView() {
  const { scheduleItems, ui, setSelectedDay } = useStore(
    useShallow(s => ({
      scheduleItems: s.scheduleItems,
      ui: s.ui,
      setSelectedDay: s.setSelectedDay,
    }))
  )
  const today = new Date().toISOString().split('T')[0]
  const days = getWeekDays(ui.selectedDay)

  return (
    <div className={styles.container}>
      <div className={styles.weekRow}>
        {days.map(day => {
          const dayItems = scheduleItems.filter(si => si.dayKey === day)
          const isSelected = day === ui.selectedDay
          const isToday = day === today
          const label = new Date(day + 'T12:00:00').toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
          })
          return (
            <button
              key={day}
              className={[
                styles.dayCol,
                isSelected ? styles.selected : '',
                isToday ? styles.today : '',
              ].join(' ')}
              onClick={() => setSelectedDay(day)}
              aria-label={`${label}, ${dayItems.length} activities`}
              aria-pressed={isSelected}
            >
              <span className={styles.dayLabel}>{label}</span>
              <div className={styles.dots}>
                {dayItems.slice(0, 3).map(si => (
                  <span
                    key={si.id}
                    className={[styles.dot, si.completedAt ? styles.dotDone : ''].join(' ')}
                  />
                ))}
                {dayItems.length > 3 && <span className={styles.more}>+{dayItems.length - 3}</span>}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
