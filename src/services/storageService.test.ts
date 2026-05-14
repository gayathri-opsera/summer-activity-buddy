import { describe, it, expect, beforeEach, vi } from 'vitest'
import { storageService } from './storageService'

const mockStore: Record<string, string> = {}

beforeEach(() => {
  Object.keys(mockStore).forEach(k => delete mockStore[k])
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => mockStore[key] ?? null,
    setItem: (key: string, val: string) => {
      mockStore[key] = val
    },
    removeItem: (key: string) => {
      delete mockStore[key]
    },
  })
})

describe('storageService', () => {
  it('returns null for missing key', () => {
    expect(storageService.get('missing')).toBeNull()
  })

  it('stores and retrieves a value', () => {
    storageService.set('key', { value: 42 })
    expect(storageService.get<{ value: number }>('key')).toEqual({ value: 42 })
  })

  it('removes a stored value', () => {
    storageService.set('key', 'hello')
    storageService.remove('key')
    expect(storageService.get('key')).toBeNull()
  })

  it('returns null on corrupt JSON', () => {
    mockStore['sab:bad'] = 'NOT_JSON{{{'
    expect(storageService.get('bad')).toBeNull()
  })

  it('namespaces keys with sab: prefix', () => {
    storageService.set('test', 'x')
    expect(mockStore['sab:test']).toBe('"x"')
  })
})
