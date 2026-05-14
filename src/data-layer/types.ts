export interface Activity {
  id: string
  title: string
  description: string
  durationMinutes: number
  category: 'outdoor' | 'craft' | 'reading' | 'science' | 'movement'
  ageRange: [number, number]
}
