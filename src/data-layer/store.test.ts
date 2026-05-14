import { describe, it, expect, beforeEach } from 'vitest'
import 'fake-indexeddb/auto'
import { useStore } from './store'

beforeEach(() => {
  useStore.setState({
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
    ui: { selectedDay: '2026-06-01', isLoading: false, toasts: [] },
  })
})

describe('store', () => {
  it('starts in child mode', () => {
    expect(useStore.getState().preferences.mode).toBe('child')
  })

  it('setMode switches to parent mode', () => {
    useStore.getState().setMode('parent', Date.now() + 600_000)
    expect(useStore.getState().preferences.mode).toBe('parent')
    expect(useStore.getState().preferences.parentTokenExpiry).toBeGreaterThan(0)
  })

  it('setSelectedDay updates the day', () => {
    useStore.getState().setSelectedDay('2026-07-04')
    expect(useStore.getState().ui.selectedDay).toBe('2026-07-04')
  })

  it('addToast adds a toast', () => {
    useStore.getState().addToast('Hello', 'success')
    expect(useStore.getState().ui.toasts).toHaveLength(1)
    expect(useStore.getState().ui.toasts[0].message).toBe('Hello')
  })

  it('removeToast removes the toast', () => {
    useStore.getState().addToast('Test')
    const id = useStore.getState().ui.toasts[0].id
    useStore.getState().removeToast(id)
    expect(useStore.getState().ui.toasts).toHaveLength(0)
  })
})
