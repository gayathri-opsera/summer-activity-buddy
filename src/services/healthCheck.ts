// MIT License — Summer Activity Buddy
import { db } from '../data-layer/db'

export interface HealthReport {
  status: 'ok' | 'degraded' | 'error'
  timestamp: string
  checks: Record<string, { ok: boolean; detail?: string }>
}

async function checkIndexedDB(): Promise<{ ok: boolean; detail?: string }> {
  try {
    await db.appMeta.count()
    return { ok: true }
  } catch (err) {
    return { ok: false, detail: String(err) }
  }
}

function checkServiceWorker(): { ok: boolean; detail?: string } {
  if (!('serviceWorker' in navigator)) return { ok: false, detail: 'not supported' }
  return { ok: true }
}

function checkStorageQuota(): { ok: boolean; detail?: string } {
  if (!navigator.storage?.estimate) return { ok: false, detail: 'Storage API not available' }
  return { ok: true }
}

export async function runHealthCheck(): Promise<HealthReport> {
  const [idb, sw, quota] = await Promise.all([
    checkIndexedDB(),
    Promise.resolve(checkServiceWorker()),
    Promise.resolve(checkStorageQuota()),
  ])

  const checks = { indexedDB: idb, serviceWorker: sw, storageAPI: quota }
  const allOk = Object.values(checks).every(c => c.ok)
  const anyError = Object.values(checks).some(c => !c.ok)

  return {
    status: allOk ? 'ok' : anyError ? 'error' : 'degraded',
    timestamp: new Date().toISOString(),
    checks,
  }
}

export async function logHealthToConsole(): Promise<void> {
  const report = await runHealthCheck()
  if (report.status === 'ok') {
    console.info('[HealthCheck] All systems operational', report.timestamp)
  } else {
    console.warn('[HealthCheck] Degraded:', report)
  }
}
