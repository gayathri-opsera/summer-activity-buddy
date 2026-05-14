// MIT License — Summer Activity Buddy
import { useState, useMemo, useCallback } from 'react'
import { useStore } from '../../data-layer/store'
import { useShallow } from 'zustand/react/shallow'
import { db } from '../../data-layer/db'
import { EmptyState } from '../../design-system/EmptyState'
import { LoadingSkeleton } from '../../design-system/LoadingSkeleton'
import { Card } from '../../design-system/Card'
import type { Activity, Theme, DurationTier, WeatherSuitability } from '../../data-layer/db'
import styles from './LibraryPage.module.css'

const THEMES: { value: Theme; label: string; icon: string }[] = [
  { value: 'outdoor', label: 'Outdoor', icon: '🌲' },
  { value: 'craft', label: 'Crafts', icon: '🎨' },
  { value: 'stem', label: 'STEM', icon: '🔬' },
  { value: 'movement', label: 'Movement', icon: '🤸' },
  { value: 'quiet', label: 'Quiet', icon: '📖' },
  { value: 'family', label: 'Family', icon: '👨‍👩‍👧' },
]

const DURATIONS: { value: DurationTier; label: string }[] = [
  { value: 'quick', label: '⚡ Quick (≤15 min)' },
  { value: 'medium', label: '🕐 Medium (15-30 min)' },
  { value: 'extended', label: '🕑 Extended (30+ min)' },
]

const WEATHER: { value: WeatherSuitability; label: string }[] = [
  { value: 'indoor', label: '🏠 Indoor' },
  { value: 'outdoor', label: '☀️ Outdoor' },
  { value: 'either', label: '🌤️ Either' },
]

function ActivityDetailModal({ activity, onClose }: { activity: Activity; onClose: () => void }) {
  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={activity.title}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
          ✕
        </button>
        <div className={styles.modalHeader}>
          <span className={styles.icon}>{activity.iconRef}</span>
          <div>
            <h2 className={styles.modalTitle}>{activity.title}</h2>
            <div className={styles.badges}>
              <span className={styles.badge}>{activity.theme}</span>
              <span className={styles.badge}>{activity.durationTier}</span>
              <span className={styles.badge}>{activity.weatherSuitability}</span>
            </div>
          </div>
        </div>
        {activity.materialsList.length > 0 && (
          <div className={styles.section}>
            <h3>📦 You need:</h3>
            <ul>
              {activity.materialsList.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}
        <div className={styles.section}>
          <h3>📋 Steps:</h3>
          <ol>
            {activity.instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

export function LibraryPage() {
  const { activities, ui, wishlistItems, hydrate, addToast } = useStore(
    useShallow(s => ({
      activities: s.activities,
      ui: s.ui,
      wishlistItems: s.wishlistItems,
      hydrate: s.hydrate,
      addToast: s.addToast,
    }))
  )
  const [search, setSearch] = useState('')
  const [selectedThemes, setSelectedThemes] = useState<Set<Theme>>(new Set())
  const [selectedDuration, setSelectedDuration] = useState<DurationTier | null>(null)
  const [selectedWeather, setSelectedWeather] = useState<WeatherSuitability | null>(null)
  const [detailActivity, setDetailActivity] = useState<Activity | null>(null)
  const wishlisted = useMemo(() => new Set(wishlistItems.map(w => w.activityId)), [wishlistItems])

  const addToWishlist = useCallback(
    async (activityId: string) => {
      if (wishlisted.has(activityId)) return
      await db.wishlistItems.add({
        id: `wl-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        activityId,
        addedAt: Date.now(),
        status: 'pending',
      })
      await hydrate()
      addToast('Added to wishlist! ⭐', 'success')
    },
    [wishlisted, hydrate, addToast]
  )

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return activities.filter(a => {
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !a.instructions.join(' ').toLowerCase().includes(q)
      )
        return false
      if (selectedThemes.size > 0 && !selectedThemes.has(a.theme)) return false
      if (selectedDuration && a.durationTier !== selectedDuration) return false
      if (
        selectedWeather &&
        a.weatherSuitability !== selectedWeather &&
        a.weatherSuitability !== 'either'
      )
        return false
      return true
    })
  }, [activities, search, selectedThemes, selectedDuration, selectedWeather])

  const toggleTheme = useCallback((theme: Theme) => {
    setSelectedThemes(prev => {
      const next = new Set(prev)
      if (next.has(theme)) next.delete(theme)
      else next.add(theme)
      return next
    })
  }, [])

  if (ui.isLoading) return <LoadingSkeleton lines={5} />

  return (
    <div className={styles.page}>
      <div className={styles.searchRow}>
        <input
          type="search"
          placeholder="🔍 Search activities..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={styles.searchInput}
          aria-label="Search activities"
        />
      </div>

      <div className={styles.filterSection} aria-label="Filter by theme">
        <div className={styles.chips}>
          {THEMES.map(t => (
            <button
              key={t.value}
              className={[styles.chip, selectedThemes.has(t.value) ? styles.active : ''].join(' ')}
              onClick={() => toggleTheme(t.value)}
              aria-pressed={selectedThemes.has(t.value)}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.filterSection} aria-label="Filter by duration">
        <div className={styles.chips}>
          {DURATIONS.map(d => (
            <button
              key={d.value}
              className={[styles.chip, selectedDuration === d.value ? styles.active : ''].join(' ')}
              onClick={() => setSelectedDuration(prev => (prev === d.value ? null : d.value))}
              aria-pressed={selectedDuration === d.value}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.filterSection} aria-label="Filter by weather">
        <div className={styles.chips}>
          {WEATHER.map(w => (
            <button
              key={w.value}
              className={[styles.chip, selectedWeather === w.value ? styles.active : ''].join(' ')}
              onClick={() => setSelectedWeather(prev => (prev === w.value ? null : w.value))}
              aria-pressed={selectedWeather === w.value}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          emoji="🔎"
          title="No activities found"
          description="No activities match your filters. Try changing your selections!"
          actionLabel="Clear filters"
          onAction={() => {
            setSearch('')
            setSelectedThemes(new Set())
            setSelectedDuration(null)
            setSelectedWeather(null)
          }}
        />
      ) : (
        <div className={styles.grid} aria-label={`${filtered.length} activities`}>
          {filtered.map(a => (
            <Card
              key={a.id}
              interactive
              className={styles.card}
              onClick={() => setDetailActivity(a)}
              role="button"
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && setDetailActivity(a)}
              aria-label={`${a.title}, ${a.durationTier}, ${a.theme}`}
            >
              <span className={styles.cardIcon}>{a.iconRef}</span>
              <div className={styles.cardInfo}>
                <div className={styles.cardTitle}>{a.title}</div>
                <div className={styles.cardMeta}>
                  {a.durationTier} · {a.weatherSuitability}
                </div>
              </div>
              <button
                className={styles.wishBtn}
                aria-label={wishlisted.has(a.id) ? 'On wishlist' : 'Add to wishlist'}
                onClick={e => {
                  e.stopPropagation()
                  void addToWishlist(a.id)
                }}
              >
                {wishlisted.has(a.id) ? '⭐' : '☆'}
              </button>
            </Card>
          ))}
        </div>
      )}

      {detailActivity && (
        <ActivityDetailModal activity={detailActivity} onClose={() => setDetailActivity(null)} />
      )}
    </div>
  )
}
