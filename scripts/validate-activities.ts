#!/usr/bin/env npx ts-node
// MIT License — Summer Activity Buddy
// JSON schema validation script for the activity content dataset
// Run: npx ts-node scripts/validate-activities.ts

import activities from '../src/data-layer/activities-seed.json'

const VALID_THEMES = ['outdoor', 'craft', 'stem', 'movement', 'quiet', 'family'] as const
const VALID_DURATION = ['quick', 'medium', 'extended'] as const
const VALID_WEATHER = ['indoor', 'outdoor', 'either'] as const

type Theme = (typeof VALID_THEMES)[number]
type DurationTier = (typeof VALID_DURATION)[number]
type WeatherSuitability = (typeof VALID_WEATHER)[number]

interface Activity {
  id: string
  title: string
  iconRef: string
  theme: Theme
  durationTier: DurationTier
  weatherSuitability: WeatherSuitability
  ageRange: { min: number; max: number }
  materialsList: string[]
  instructions: string[]
}

const errors: string[] = []
const ids = new Set<string>()

for (const a of activities as Activity[]) {
  const loc = `[${a.id || '?'}] "${a.title || '?'}"`

  if (!a.id) errors.push(`${loc}: missing id`)
  if (ids.has(a.id)) errors.push(`${loc}: duplicate id`)
  ids.add(a.id)

  if (!a.title) errors.push(`${loc}: missing title`)
  if (!a.iconRef) errors.push(`${loc}: missing iconRef`)
  if (!VALID_THEMES.includes(a.theme)) errors.push(`${loc}: invalid theme "${a.theme}"`)
  if (!VALID_DURATION.includes(a.durationTier))
    errors.push(`${loc}: invalid durationTier "${a.durationTier}"`)
  if (!VALID_WEATHER.includes(a.weatherSuitability))
    errors.push(`${loc}: invalid weatherSuitability`)
  if (!a.ageRange?.min || !a.ageRange?.max) errors.push(`${loc}: missing ageRange`)
  if (!Array.isArray(a.materialsList)) errors.push(`${loc}: materialsList must be array`)
  if (!Array.isArray(a.instructions) || a.instructions.length < 1)
    errors.push(`${loc}: instructions must be non-empty array`)
}

// Theme coverage check
const bytheme: Record<string, number> = {}
for (const a of activities as Activity[]) {
  bytheme[a.theme] = (bytheme[a.theme] || 0) + 1
}

for (const t of VALID_THEMES) {
  const count = bytheme[t] || 0
  if (count < 12) errors.push(`Theme "${t}" has only ${count} activities (need ≥ 12)`)
  console.log(`  ${t}: ${count} activities`)
}

// Duration tier coverage
const bydur: Record<string, number> = {}
for (const a of activities as Activity[]) {
  bydur[a.durationTier] = (bydur[a.durationTier] || 0) + 1
}
for (const d of VALID_DURATION) {
  const count = bydur[d] || 0
  if (count < 25) errors.push(`Duration tier "${d}" has only ${count} activities (need ≥ 25)`)
  console.log(`  ${d}: ${count} activities`)
}

console.log(`\nTotal activities: ${activities.length}`)
if (activities.length < 100) errors.push(`Only ${activities.length} activities (need ≥ 100)`)

if (errors.length > 0) {
  console.error('\n❌ Validation FAILED:')
  errors.forEach(e => console.error('  ' + e))
  process.exit(1)
} else {
  console.log('✅ All activities valid!')
}
