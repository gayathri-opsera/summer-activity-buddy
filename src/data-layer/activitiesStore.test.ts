import { describe, it, expect, beforeEach } from 'vitest'
import { activitiesStore } from './activitiesStore'
import type { Activity } from './types'

const makeActivity = (id: string): Activity => ({
  id,
  title: `Activity ${id}`,
  description: 'A fun activity',
  durationMinutes: 30,
  category: 'outdoor',
  ageRange: [5, 8],
})

beforeEach(() => {
  // Reset the in-memory store between tests by removing all entries
  const all = activitiesStore.getAll()
  all.splice(0, all.length)
})

describe('activitiesStore', () => {
  it('starts empty', () => {
    expect(activitiesStore.getAll()).toHaveLength(0)
  })

  it('adds and retrieves an activity', () => {
    const a = makeActivity('1')
    activitiesStore.add(a)
    expect(activitiesStore.getAll()).toHaveLength(1)
    expect(activitiesStore.getById('1')).toEqual(a)
  })

  it('returns undefined for unknown id', () => {
    expect(activitiesStore.getById('unknown')).toBeUndefined()
  })

  it('retrieves all added activities', () => {
    activitiesStore.add(makeActivity('a'))
    activitiesStore.add(makeActivity('b'))
    expect(activitiesStore.getAll()).toHaveLength(2)
  })
})
