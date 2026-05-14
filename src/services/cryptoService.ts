// MIT License — Summer Activity Buddy
// AES-256-GCM encryption via native Web Crypto API — no external dependencies

const KEY_STORE_NAME = 'sab-crypto-key'
const KEY_DB_NAME = 'SummerActivityBuddyKeys'
const IV_LENGTH = 12 // bytes for AES-GCM

/** Open a dedicated IndexedDB for the non-extractable CryptoKey */
function openKeyDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(KEY_DB_NAME, 1)
    req.onupgradeneeded = e => {
      ;(e.target as IDBOpenDBRequest).result.createObjectStore('keys')
    }
    req.onsuccess = e => resolve((e.target as IDBOpenDBRequest).result)
    req.onerror = e => reject((e.target as IDBOpenDBRequest).error)
  })
}

async function loadKey(db: IDBDatabase): Promise<CryptoKey | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('keys', 'readonly')
    const req = tx.objectStore('keys').get(KEY_STORE_NAME)
    req.onsuccess = e => resolve((e.target as IDBRequest).result as CryptoKey | undefined)
    req.onerror = e => reject((e.target as IDBRequest).error)
  })
}

async function saveKey(db: IDBDatabase, key: CryptoKey): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('keys', 'readwrite')
    const req = tx.objectStore('keys').put(key, KEY_STORE_NAME)
    req.onsuccess = () => resolve()
    req.onerror = e => reject((e.target as IDBRequest).error)
  })
}

/** Generate or load the device-local AES-256-GCM key (non-extractable) */
export async function getOrCreateKey(): Promise<CryptoKey> {
  const keyDb = await openKeyDb()
  const existing = await loadKey(keyDb)
  if (existing) return existing

  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt',
  ])
  await saveKey(keyDb, key)
  return key
}

/** Encrypt plaintext string → base64-encoded ciphertext (IV prepended) */
export async function encrypt(plaintext: string): Promise<string> {
  const key = await getOrCreateKey()
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH))
  const encoded = new TextEncoder().encode(plaintext)
  const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded)
  const combined = new Uint8Array(IV_LENGTH + cipherBuffer.byteLength)
  combined.set(iv, 0)
  combined.set(new Uint8Array(cipherBuffer), IV_LENGTH)
  return btoa(String.fromCharCode(...combined))
}

/** Decrypt base64-encoded ciphertext → original plaintext string */
export async function decrypt(ciphertext: string): Promise<string> {
  const key = await getOrCreateKey()
  let combined: Uint8Array
  try {
    combined = Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0))
  } catch {
    throw new Error('Decryption failed: invalid ciphertext encoding')
  }
  if (combined.length < IV_LENGTH) {
    throw new Error('Decryption failed: ciphertext too short')
  }
  const iv = combined.slice(0, IV_LENGTH)
  const data = combined.slice(IV_LENGTH)
  let plainBuffer: ArrayBuffer
  try {
    plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data)
  } catch {
    throw new Error('Decryption failed: key mismatch or data corrupted')
  }
  return new TextDecoder().decode(plainBuffer)
}
