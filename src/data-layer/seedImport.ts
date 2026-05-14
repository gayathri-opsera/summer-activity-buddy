// MIT License — Summer Activity Buddy
import { db, type Activity } from './db'

const SEED_VERSION = 1

/**
 * Idempotent seed import: reads bundled JSON and transactionally populates the
 * Activity table. Skips import if seed version markers already present.
 */
export async function importSeedActivities(activities: Activity[]): Promise<void> {
  const existing = await db.activities.where('seedVersion').equals(SEED_VERSION).count()
  if (existing > 0) return // already seeded

  await db.transaction('rw', db.activities, async () => {
    const toInsert = activities.map(a => ({ ...a, seedVersion: SEED_VERSION }))
    await db.activities.bulkAdd(toInsert)
  })
}

/** Returns true if seed data has already been imported */
export async function isSeedImported(): Promise<boolean> {
  const count = await db.activities.where('seedVersion').equals(SEED_VERSION).count()
  return count > 0
}
