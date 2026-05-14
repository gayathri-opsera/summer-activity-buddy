// MIT License — Summer Activity Buddy
import Dexie, { type EntityTable } from 'dexie'

export type Theme = 'outdoor' | 'craft' | 'stem' | 'movement' | 'quiet' | 'family'
export type DurationTier = 'quick' | 'medium' | 'extended'
export type WeatherSuitability = 'indoor' | 'outdoor' | 'either'

export interface Activity {
  id: string
  title: string
  iconRef: string
  theme: Theme
  durationTier: DurationTier
  weatherSuitability: WeatherSuitability
  ageRange: { min: number; max: number }
  materialsList: string[]
  instructions: string[]
  seedVersion?: number
}

export interface ScheduleItem {
  id: string
  activityId: string
  dayKey: string // YYYY-MM-DD
  slotStart: number // minutes since midnight
  slotDuration: number // minutes
  order: number
  completedAt?: number // Unix timestamp ms
  createdAt: number
}

export interface Template {
  id: string
  name: string
  description: string
  days: TemplateDay[]
  isBuiltIn: boolean
}

export interface TemplateDay {
  dayIndex: number // 0=Mon … 6=Sun
  label: string
  items: { activityId: string; slotStart: number; slotDuration: number }[]
}

export interface WishlistItem {
  id: string
  activityId: string
  addedAt: number
  status: 'pending' | 'approved' | 'rejected'
}

export interface BadgeProgress {
  id: string
  earnedAt?: number
  progress: number // 0–100
  definition: BadgeDefinition
}

export interface BadgeDefinition {
  id: string
  title: string
  description: string
  iconRef: string
  category: 'completion' | 'streak' | 'theme-mastery'
  threshold: number
  themeTarget?: Theme
}

export interface WeatherCache {
  id: string // city slug
  city: string // encrypted
  forecastJson: string
  fetchedAt: number
  expiresAt: number
}

export interface AuditLog {
  id: string
  timestamp: string // ISO 8601
  action: string
  resource: string
  details: string // JSON string
  mode: 'child' | 'parent'
}

export interface AppMeta {
  key: string
  value: string
}

class SummerDB extends Dexie {
  activities!: EntityTable<Activity, 'id'>
  scheduleItems!: EntityTable<ScheduleItem, 'id'>
  templates!: EntityTable<Template, 'id'>
  wishlistItems!: EntityTable<WishlistItem, 'id'>
  badgeProgress!: EntityTable<BadgeProgress, 'id'>
  weatherCache!: EntityTable<WeatherCache, 'id'>
  auditLog!: EntityTable<AuditLog, 'id'>
  appMeta!: EntityTable<AppMeta, 'key'>

  constructor() {
    super('SummerActivityBuddy')

    this.version(1).stores({
      activities: 'id, theme, durationTier, weatherSuitability, seedVersion',
      scheduleItems: 'id, dayKey, slotStart, activityId',
      templates: 'id, isBuiltIn',
      wishlistItems: 'id, activityId, status, addedAt',
      badgeProgress: 'id',
      weatherCache: 'id, expiresAt',
      auditLog: 'id, timestamp, action',
      appMeta: 'key',
    })

    // Migration example: version 2 adds a 'tags' field placeholder
    this.version(2)
      .stores({
        activities: 'id, theme, durationTier, weatherSuitability, seedVersion, tags',
        scheduleItems: 'id, dayKey, slotStart, activityId',
        templates: 'id, isBuiltIn',
        wishlistItems: 'id, activityId, status, addedAt',
        badgeProgress: 'id',
        weatherCache: 'id, expiresAt',
        auditLog: 'id, timestamp, action',
        appMeta: 'key',
      })
      .upgrade(async tx => {
        // Non-destructive: existing activities get tags=[] on access (JS default)
        await tx
          .table('activities')
          .toCollection()
          .modify((a: Activity & { tags?: string[] }) => {
            if (!a.tags) a.tags = []
          })
      })
  }
}

export const db = new SummerDB()

/** Validate that required tables exist — throws if schema is corrupt */
export async function validateSchema(): Promise<void> {
  const required = ['activities', 'scheduleItems', 'appMeta', 'auditLog']
  for (const table of required) {
    if (!db.tables.find(t => t.name === table)) {
      throw new Error(`Schema corrupt: missing table '${table}'`)
    }
  }
}
