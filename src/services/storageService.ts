const PREFIX = 'sab:'

export const storageService = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(`${PREFIX}${key}`)
      return raw ? (JSON.parse(raw) as T) : null
    } catch {
      return null
    }
  },
  set<T>(key: string, value: T): void {
    localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value))
  },
  remove(key: string): void {
    localStorage.removeItem(`${PREFIX}${key}`)
  },
}
