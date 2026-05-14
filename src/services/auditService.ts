// MIT License — Summer Activity Buddy
import { db } from '../data-layer/db'
import { useStore } from '../data-layer/store'

const MAX_AUDIT_RECORDS = 1000

export interface AuditActionDetails {
  [key: string]: unknown
}

/** Record an immutable audit log entry */
export async function logAction(
  action: string,
  resource: string,
  details: AuditActionDetails = {}
): Promise<void> {
  const mode = useStore.getState().preferences.mode
  const entry = {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    timestamp: new Date().toISOString(),
    action,
    resource,
    details: JSON.stringify(details),
    mode,
  }

  await db.transaction('rw', db.auditLog, async () => {
    await db.auditLog.add(entry)
    const count = await db.auditLog.count()
    if (count > MAX_AUDIT_RECORDS) {
      // Purge oldest entries
      const oldest = await db.auditLog
        .orderBy('timestamp')
        .limit(count - MAX_AUDIT_RECORDS)
        .primaryKeys()
      await db.auditLog.bulkDelete(oldest as string[])
    }
  })
}

/** Retrieve last N audit log entries */
export async function getRecentAuditLog(limit = 50) {
  return db.auditLog.orderBy('timestamp').reverse().limit(limit).toArray()
}
