// MIT License — Summer Activity Buddy
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { db } from './db'
import type { Activity, ScheduleItem, BadgeProgress, WishlistItem } from './db'

export interface PreferencesState {
  weatherCity: string | null
  mode: 'child' | 'parent'
  parentTokenExpiry: number | null
  onboardingComplete: boolean
}

export interface UIState {
  selectedDay: string // YYYY-MM-DD
  isLoading: boolean
  toasts: Array<{ id: string; message: string; variant?: 'info' | 'success' | 'warning' | 'error' }>
}

export interface AppStore {
  // Slices
  activities: Activity[]
  scheduleItems: ScheduleItem[]
  badgeProgress: BadgeProgress[]
  wishlistItems: WishlistItem[]
  preferences: PreferencesState
  ui: UIState

  // Actions
  hydrate: () => Promise<void>
  addScheduleItem: (item: ScheduleItem) => Promise<void>
  updateScheduleItem: (id: string, changes: Partial<ScheduleItem>) => Promise<void>
  removeScheduleItem: (id: string) => Promise<void>
  setMode: (mode: 'child' | 'parent', expiryMs?: number) => void
  setSelectedDay: (day: string) => void
  addToast: (message: string, variant?: UIState['toasts'][0]['variant']) => void
  removeToast: (id: string) => void
  setOnboardingComplete: (val: boolean) => Promise<void>
}

function todayKey(): string {
  return new Date().toISOString().split('T')[0]
}

export const useStore = create<AppStore>((set, get) => ({
  activities: [],
  scheduleItems: [],
  badgeProgress: [],
  wishlistItems: [],
  preferences: {
    weatherCity: null,
    mode: 'child',
    parentTokenExpiry: null,
    onboardingComplete: false,
  },
  ui: {
    selectedDay: todayKey(),
    isLoading: false,
    toasts: [],
  },

  hydrate: async () => {
    const start = performance.now()
    set(s => ({ ui: { ...s.ui, isLoading: true } }))
    try {
      const today = get().ui.selectedDay
      // Load current week ±3 days
      const days: string[] = []
      const base = new Date(today)
      for (let i = -3; i <= 3; i++) {
        const d = new Date(base)
        d.setDate(d.getDate() + i)
        days.push(d.toISOString().split('T')[0])
      }

      const [activities, scheduleItems, badgeProgress, wishlistItems, onboardingMeta] =
        await Promise.all([
          db.activities.limit(500).toArray(),
          db.scheduleItems.where('dayKey').anyOf(days).toArray(),
          db.badgeProgress.toArray(),
          db.wishlistItems.where('status').equals('pending').toArray(),
          db.appMeta.get('onboardingComplete'),
        ])

      set(s => ({
        activities,
        scheduleItems,
        badgeProgress,
        wishlistItems,
        preferences: {
          ...s.preferences,
          onboardingComplete: onboardingMeta?.value === 'true',
        },
        ui: { ...s.ui, isLoading: false },
      }))
      const elapsed = performance.now() - start
      if (elapsed > 200) console.warn(`[store] hydration took ${elapsed.toFixed(0)}ms`)
    } catch (err) {
      set(s => ({ ui: { ...s.ui, isLoading: false } }))
      throw err
    }
  },

  addScheduleItem: async item => {
    await db.scheduleItems.add(item)
    set(s => ({ scheduleItems: [...s.scheduleItems, item] }))
  },

  updateScheduleItem: async (id, changes) => {
    await db.scheduleItems.update(id, changes)
    set(s => ({
      scheduleItems: s.scheduleItems.map(si => (si.id === id ? { ...si, ...changes } : si)),
    }))
  },

  removeScheduleItem: async id => {
    await db.scheduleItems.delete(id)
    set(s => ({ scheduleItems: s.scheduleItems.filter(si => si.id !== id) }))
  },

  setMode: (mode, expiryMs) => {
    set(s => ({
      preferences: {
        ...s.preferences,
        mode,
        parentTokenExpiry: expiryMs ?? null,
      },
    }))
  },

  setSelectedDay: day => set(s => ({ ui: { ...s.ui, selectedDay: day } })),

  addToast: (message, variant = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`
    set(s => ({ ui: { ...s.ui, toasts: [...s.ui.toasts, { id, message, variant }] } }))
  },

  removeToast: id => {
    set(s => ({ ui: { ...s.ui, toasts: s.ui.toasts.filter(t => t.id !== id) } }))
  },

  setOnboardingComplete: async val => {
    await db.appMeta.put({ key: 'onboardingComplete', value: String(val) })
    set(s => ({ preferences: { ...s.preferences, onboardingComplete: val } }))
  },
}))

/** Typed selector hooks */
export const useScheduleForDay = (dayKey: string) =>
  useStore(
    useShallow(s =>
      s.scheduleItems.filter(si => si.dayKey === dayKey).sort((a, b) => a.order - b.order)
    )
  )

export const useActivitiesByTheme = (theme: Activity['theme']) =>
  useStore(useShallow(s => s.activities.filter(a => a.theme === theme)))

export const useMode = () => useStore(s => s.preferences.mode)
export const useIsParentMode = () => useStore(s => s.preferences.mode === 'parent')
