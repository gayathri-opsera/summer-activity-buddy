import { describe, it, expect, beforeEach } from 'vitest'
import 'fake-indexeddb/auto'
import { db, validateSchema } from './db'
import { importSeedActivities, isSeedImported } from './seedImport'
import type { Activity } from './db'

const makeActivity = (i: number): Activity => ({
  id: `act-${i}`,
  title: `Activity ${i}`,
  iconRef: '🎯',
  theme: 'outdoor',
  durationTier: 'quick',
  weatherSuitability: 'either',
  ageRange: { min: 5, max: 8 },
  materialsList: [],
  instructions: ['Step 1'],
})

beforeEach(async () => {
  await db.activities.clear()
  await db.scheduleItems.clear()
  await db.appMeta.clear()
  await db.auditLog.clear()
})

describe('db schema', () => {
  it('validates schema successfully', async () => {
    await expect(validateSchema()).resolves.toBeUndefined()
  })

  it('can add and retrieve an activity', async () => {
    const a = makeActivity(1)
    await db.activities.add(a)
    const found = await db.activities.get('act-1')
    expect(found?.title).toBe('Activity 1')
  })

  it('queries activities by theme index', async () => {
    await db.activities.bulkAdd([makeActivity(1), { ...makeActivity(2), theme: 'craft' }])
    const outdoor = await db.activities.where('theme').equals('outdoor').toArray()
    expect(outdoor).toHaveLength(1)
  })
})

describe('seedImport', () => {
  it('imports activities on first call', async () => {
    const acts = [makeActivity(1), makeActivity(2)]
    await importSeedActivities(acts)
    expect(await db.activities.count()).toBe(2)
  })

  it('is idempotent — second import does not duplicate', async () => {
    const acts = [makeActivity(1), makeActivity(2)]
    await importSeedActivities(acts)
    await importSeedActivities(acts)
    expect(await db.activities.count()).toBe(2)
  })

  it('reports seeded after import', async () => {
    expect(await isSeedImported()).toBe(false)
    await importSeedActivities([makeActivity(1)])
    expect(await isSeedImported()).toBe(true)
  })
})
