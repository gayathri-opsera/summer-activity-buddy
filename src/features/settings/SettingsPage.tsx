// MIT License — Summer Activity Buddy
import { useState, useRef } from 'react'
import { db } from '../../data-layer/db'
import { useStore } from '../../data-layer/store'
import { useShallow } from 'zustand/react/shallow'
import { logAction } from '../../services/auditService'
import { Card } from '../../design-system'
import styles from './SettingsPage.module.css'

async function exportData(): Promise<void> {
  const [activities, scheduleItems, wishlistItems, badgeProgress, appMeta] = await Promise.all([
    db.activities.toArray(),
    db.scheduleItems.toArray(),
    db.wishlistItems.toArray(),
    db.badgeProgress.toArray(),
    db.appMeta.toArray(),
  ])
  const payload = {
    exportedAt: new Date().toISOString(),
    version: 1,
    activities,
    scheduleItems,
    wishlistItems,
    badgeProgress,
    appMeta,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `summer-buddy-backup-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
  await logAction('data_export', 'settings')
}

async function importData(file: File): Promise<void> {
  const text = await file.text()
  const payload = JSON.parse(text) as {
    version: number
    scheduleItems?: unknown[]
    wishlistItems?: unknown[]
    badgeProgress?: unknown[]
    appMeta?: unknown[]
  }
  if (payload.version !== 1) throw new Error('Unsupported backup version')
  await db.transaction(
    'rw',
    [db.scheduleItems, db.wishlistItems, db.badgeProgress, db.appMeta],
    async () => {
      if (payload.scheduleItems) {
        await db.scheduleItems.clear()
        await db.scheduleItems.bulkAdd(
          payload.scheduleItems as Parameters<typeof db.scheduleItems.bulkAdd>[0]
        )
      }
      if (payload.wishlistItems) {
        await db.wishlistItems.clear()
        await db.wishlistItems.bulkAdd(
          payload.wishlistItems as Parameters<typeof db.wishlistItems.bulkAdd>[0]
        )
      }
      if (payload.badgeProgress) {
        await db.badgeProgress.clear()
        await db.badgeProgress.bulkAdd(
          payload.badgeProgress as Parameters<typeof db.badgeProgress.bulkAdd>[0]
        )
      }
      if (payload.appMeta) {
        await db.appMeta.clear()
        await db.appMeta.bulkAdd(payload.appMeta as Parameters<typeof db.appMeta.bulkAdd>[0])
      }
    }
  )
  await logAction('data_import', 'settings')
}

async function clearAllUserData(): Promise<void> {
  await db.transaction(
    'rw',
    [db.scheduleItems, db.wishlistItems, db.badgeProgress, db.auditLog, db.appMeta],
    async () => {
      await db.scheduleItems.clear()
      await db.wishlistItems.clear()
      await db.badgeProgress.clear()
      await db.auditLog.clear()
      await db.appMeta.clear()
    }
  )
}

export function SettingsPage() {
  const [importing, setImporting] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const { hydrate, addToast, setOnboardingComplete } = useStore(
    useShallow(s => ({
      hydrate: s.hydrate,
      addToast: s.addToast,
      setOnboardingComplete: s.setOnboardingComplete,
    }))
  )

  const flash = (text: string, ok = true) => {
    setMsg({ text, ok })
    setTimeout(() => setMsg(null), 3500)
  }

  const handleExport = async () => {
    try {
      await exportData()
      flash('Backup downloaded!')
    } catch {
      flash('Export failed', false)
    }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    try {
      await importData(file)
      await hydrate()
      addToast('Data restored from backup!', 'success')
      flash('Import successful!')
    } catch {
      flash('Import failed — check the file format', false)
    } finally {
      setImporting(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleClear = async () => {
    if (!confirmClear) {
      setConfirmClear(true)
      return
    }
    try {
      await clearAllUserData()
      await hydrate()
      addToast('All data cleared', 'info')
      flash('Data cleared')
    } catch {
      flash('Clear failed', false)
    } finally {
      setConfirmClear(false)
    }
  }

  const handleResetOnboarding = async () => {
    await setOnboardingComplete(false)
    flash('Onboarding reset — reopen the app to see it again')
  }

  return (
    <div className={styles.page}>
      <h2 className={styles.heading}>Settings</h2>

      {msg && (
        <div className={[styles.banner, msg.ok ? styles.ok : styles.error].join(' ')} role="alert">
          {msg.text}
        </div>
      )}

      <Card className={styles.section}>
        <h3 className={styles.sectionTitle}>📦 Data Management</h3>
        <p className={styles.hint}>
          All your data stays on this device. Export a backup or restore from a previous one.
        </p>
        <div className={styles.actions}>
          <button className={styles.btn} onClick={() => void handleExport()}>
            ⬇ Export Backup
          </button>
          <button
            className={styles.btn}
            onClick={() => fileRef.current?.click()}
            disabled={importing}
          >
            {importing ? 'Importing…' : '⬆ Import Backup'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className={styles.hidden}
            onChange={e => void handleImport(e)}
            aria-label="Import backup file"
          />
        </div>
      </Card>

      <Card className={styles.section}>
        <h3 className={styles.sectionTitle}>🔁 Reset</h3>
        <div className={styles.actions}>
          <button className={styles.btn} onClick={() => void handleResetOnboarding()}>
            Reset Onboarding
          </button>
          <button
            className={[styles.btn, confirmClear ? styles.danger : styles.outline].join(' ')}
            onClick={() => void handleClear()}
          >
            {confirmClear ? '⚠ Confirm — this cannot be undone' : '🗑 Clear All Data'}
          </button>
          {confirmClear && (
            <button className={styles.btn} onClick={() => setConfirmClear(false)}>
              Cancel
            </button>
          )}
        </div>
      </Card>

      <Card className={styles.section}>
        <h3 className={styles.sectionTitle}>ℹ About</h3>
        <p className={styles.hint}>Summer Activity Buddy v0.0.0</p>
        <p className={styles.hint}>Offline-first PWA · MIT License</p>
        <p className={styles.hint}>No accounts · No tracking · No ads</p>
        <a
          href="/privacy-policy.html"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          Privacy Policy (COPPA Compliant)
        </a>
      </Card>
    </div>
  )
}
