// MIT License — Summer Activity Buddy
import { db } from '../../data-layer/db'
import { useStore } from '../../data-layer/store'
import { BADGE_DEFINITIONS } from './badges'
import type { BadgeProgress } from '../../data-layer/db'

/**
 * Evaluate all badge criteria after an activity is marked complete.
 * Returns array of newly earned badge ids.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function evaluateBadges(_activityId: string): Promise<string[]> {
  const completedItems = await db.scheduleItems.filter(si => !!si.completedAt).toArray()
  const completedCount = completedItems.length

  // Count completed activities per theme
  const themeCount: Record<string, number> = {}
  for (const si of completedItems) {
    const a = await db.activities.get(si.activityId)
    if (a) themeCount[a.theme] = (themeCount[a.theme] || 0) + 1
  }

  // Calculate streak
  const streak = await calculateStreak()
  const newlyEarned: string[] = []

  for (const def of BADGE_DEFINITIONS) {
    const existing = await db.badgeProgress.get(def.id)
    if (existing?.earnedAt) continue // Already earned

    let progress = 0
    let earned = false

    if (def.category === 'completion') {
      progress = Math.min(100, Math.round((completedCount / def.threshold) * 100))
      earned = completedCount >= def.threshold
    } else if (def.category === 'streak') {
      progress = Math.min(100, Math.round((streak / def.threshold) * 100))
      earned = streak >= def.threshold
    } else if (def.category === 'theme-mastery' && def.themeTarget) {
      const cnt = themeCount[def.themeTarget] || 0
      progress = Math.min(100, Math.round((cnt / def.threshold) * 100))
      earned = cnt >= def.threshold
    }

    const record: BadgeProgress = {
      id: def.id,
      progress,
      definition: def,
      ...(earned ? { earnedAt: Date.now() } : {}),
    }

    await db.badgeProgress.put(record)
    if (earned) newlyEarned.push(def.id)
  }

  await useStore.getState().hydrate()
  return newlyEarned
}

async function calculateStreak(): Promise<number> {
  const completedItems = await db.scheduleItems.filter(si => !!si.completedAt).sortBy('completedAt')

  const daySet = new Set<string>()
  for (const si of completedItems) {
    if (si.completedAt) {
      daySet.add(new Date(si.completedAt).toISOString().split('T')[0])
    }
  }

  const days = Array.from(daySet).sort().reverse()
  if (days.length === 0) return 0

  const today = new Date().toISOString().split('T')[0]
  if (days[0] !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    if (days[0] !== yesterday) return 0
  }

  let streak = 1
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1])
    const curr = new Date(days[i])
    const diff = (prev.getTime() - curr.getTime()) / 86400000
    if (Math.round(diff) === 1) streak++
    else break
  }
  return streak
}
