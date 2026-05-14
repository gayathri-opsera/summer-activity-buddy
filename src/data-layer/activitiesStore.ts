import type { Activity } from './types'

const store: Activity[] = []

export const activitiesStore = {
  getAll(): Activity[] {
    return store
  },
  getById(id: string): Activity | undefined {
    return store.find(a => a.id === id)
  },
  add(activity: Activity): void {
    store.push(activity)
  },
}
