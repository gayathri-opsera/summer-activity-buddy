import { describe, it, expect, beforeEach, vi } from 'vitest'
import 'fake-indexeddb/auto'

// Mock SubtleCrypto with real-ish behavior using a fixed key
const mockKey = {} as CryptoKey

const mockEncrypt = vi.fn(async (_algo: unknown, _key: unknown, data: BufferSource) => {
  const bytes = new Uint8Array(data as ArrayBuffer)
  // Simple XOR with 0x42 as a stand-in cipher
  const result = bytes.map(b => b ^ 0x42)
  return result.buffer
})

const mockDecrypt = vi.fn(async (_algo: unknown, _key: unknown, data: BufferSource) => {
  const bytes = new Uint8Array(data as ArrayBuffer)
  const result = bytes.map(b => b ^ 0x42)
  return result.buffer
})

const mockGenKey = vi.fn(async () => mockKey)

beforeEach(() => {
  vi.stubGlobal('crypto', {
    subtle: {
      generateKey: mockGenKey,
      encrypt: mockEncrypt,
      decrypt: mockDecrypt,
    },
    getRandomValues: (arr: Uint8Array) => {
      arr.fill(0xab)
      return arr
    },
  })
})

describe('cryptoService', () => {
  it('encrypt returns a base64 string', async () => {
    const { encrypt } = await import('./cryptoService')
    const result = await encrypt('hello world')
    expect(typeof result).toBe('string')
    // Should be valid base64
    expect(() => atob(result)).not.toThrow()
  })

  it('encrypt and decrypt round-trips ASCII text', async () => {
    const { encrypt, decrypt } = await import('./cryptoService')
    const original = 'Summer Activity Buddy!'
    const ciphertext = await encrypt(original)
    const restored = await decrypt(ciphertext)
    expect(restored).toBe(original)
  })

  it('encrypt and decrypt round-trips Unicode characters', async () => {
    const { encrypt, decrypt } = await import('./cryptoService')
    const original = '🌞 Summer! こんにちは Été'
    const ciphertext = await encrypt(original)
    const restored = await decrypt(ciphertext)
    expect(restored).toBe(original)
  })

  it('decrypt throws descriptive error on invalid base64', async () => {
    const { decrypt } = await import('./cryptoService')
    await expect(decrypt('not-valid-base64!!!')).rejects.toThrow(/invalid ciphertext/)
  })

  it('decrypt throws on ciphertext too short', async () => {
    const { decrypt } = await import('./cryptoService')
    const tooShort = btoa('abc')
    await expect(decrypt(tooShort)).rejects.toThrow(/too short/)
  })
})
