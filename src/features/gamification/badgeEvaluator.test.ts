import { describe, it, expect } from 'vitest'
import 'fake-indexeddb/auto'
import { BADGE_DEFINITIONS } from './badges'

describe('badge definitions', () => {
  it('has exactly 15 badge definitions', () => {
    expect(BADGE_DEFINITIONS).toHaveLength(15)
  })

  it('has 5 completion badges', () => {
    expect(BADGE_DEFINITIONS.filter(b => b.category === 'completion')).toHaveLength(5)
  })

  it('has 5 streak badges', () => {
    expect(BADGE_DEFINITIONS.filter(b => b.category === 'streak')).toHaveLength(5)
  })

  it('has 5 theme-mastery badges', () => {
    expect(BADGE_DEFINITIONS.filter(b => b.category === 'theme-mastery')).toHaveLength(5)
  })

  it('all badges have required fields', () => {
    for (const b of BADGE_DEFINITIONS) {
      expect(b.id).toBeTruthy()
      expect(b.title).toBeTruthy()
      expect(b.iconRef).toBeTruthy()
      expect(b.threshold).toBeGreaterThan(0)
    }
  })
})
