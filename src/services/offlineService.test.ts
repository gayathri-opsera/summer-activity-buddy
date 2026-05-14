import { describe, it, expect, vi, beforeEach } from 'vitest'
import { offlineService } from './offlineService'

beforeEach(() => {
  vi.restoreAllMocks()
})

describe('offlineService', () => {
  it('reports online status from navigator.onLine', () => {
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true })
    expect(offlineService.isOnline()).toBe(true)

    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true })
    expect(offlineService.isOnline()).toBe(false)
  })

  it('calls callback on online event and returns cleanup', () => {
    const callback = vi.fn()
    const cleanup = offlineService.onStatusChange(callback)

    window.dispatchEvent(new Event('online'))
    expect(callback).toHaveBeenCalledWith(true)

    window.dispatchEvent(new Event('offline'))
    expect(callback).toHaveBeenCalledWith(false)

    cleanup()
    window.dispatchEvent(new Event('online'))
    expect(callback).toHaveBeenCalledTimes(2)
  })
})
