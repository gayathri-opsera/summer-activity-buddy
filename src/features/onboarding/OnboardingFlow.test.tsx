// MIT License — Summer Activity Buddy
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { OnboardingFlow } from './OnboardingFlow'

vi.mock('../../data-layer/store', () => ({
  useStore: (sel: (s: Record<string, unknown>) => unknown) =>
    sel({ setOnboardingComplete: vi.fn().mockResolvedValue(undefined) }),
}))

describe('OnboardingFlow', () => {
  let onComplete: () => void

  beforeEach(() => {
    onComplete = vi.fn() as unknown as () => void
  })

  it('renders first step', () => {
    render(<OnboardingFlow onComplete={onComplete} />)
    expect(screen.getByText(/Welcome to Summer Activity Buddy/i)).toBeTruthy()
  })

  it('advances through steps on Next click', () => {
    render(<OnboardingFlow onComplete={onComplete} />)
    fireEvent.click(screen.getByRole('button', { name: /next/i }))
    expect(screen.getByText(/Plan your days/i)).toBeTruthy()
  })

  it("shows Let's go on last step", () => {
    render(<OnboardingFlow onComplete={onComplete} />)
    // advance to last step (3 clicks)
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getByRole('button', { name: /next/i }))
    }
    expect(screen.getByRole('button', { name: /let's go/i })).toBeTruthy()
  })

  it('calls onComplete when Skip is clicked', async () => {
    render(<OnboardingFlow onComplete={onComplete} />)
    fireEvent.click(screen.getByRole('button', { name: /skip onboarding/i }))
    await vi.waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1))
  })
})
