// MIT License — Summer Activity Buddy
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SettingsPage } from './SettingsPage'

vi.mock('../../data-layer/db', () => ({
  db: {
    activities: { toArray: vi.fn().mockResolvedValue([]) },
    scheduleItems: { toArray: vi.fn().mockResolvedValue([]), clear: vi.fn(), bulkAdd: vi.fn() },
    wishlistItems: { toArray: vi.fn().mockResolvedValue([]), clear: vi.fn(), bulkAdd: vi.fn() },
    badgeProgress: { toArray: vi.fn().mockResolvedValue([]), clear: vi.fn(), bulkAdd: vi.fn() },
    auditLog: { clear: vi.fn() },
    appMeta: { toArray: vi.fn().mockResolvedValue([]), clear: vi.fn(), bulkAdd: vi.fn() },
    transaction: vi.fn(),
  },
}))

vi.mock('../../data-layer/store', () => ({
  useStore: (sel: (s: Record<string, unknown>) => unknown) =>
    sel({
      hydrate: vi.fn(),
      addToast: vi.fn(),
      setOnboardingComplete: vi.fn().mockResolvedValue(undefined),
    }),
}))

vi.mock('../../services/auditService', () => ({
  logAction: vi.fn().mockResolvedValue(undefined),
}))

describe('SettingsPage', () => {
  it('renders heading', () => {
    render(<SettingsPage />)
    expect(screen.getByRole('heading', { name: /settings/i })).toBeTruthy()
  })

  it('shows export and import buttons', () => {
    render(<SettingsPage />)
    expect(screen.getByRole('button', { name: /export backup/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /import backup/i })).toBeTruthy()
  })

  it('shows privacy policy link', () => {
    render(<SettingsPage />)
    expect(screen.getByRole('link', { name: /privacy policy/i })).toBeTruthy()
  })
})
