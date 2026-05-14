// MIT License — Summer Activity Buddy
import { useState } from 'react'
import { useStore } from '../../data-layer/store'
import { useShallow } from 'zustand/react/shallow'
import { db } from '../../data-layer/db'
import { logAction } from '../../services/auditService'
import { BUILT_IN_TEMPLATES, RECURRING_ITEMS } from './templatesData'
import { Button } from '../../design-system/Button'
import { Card } from '../../design-system/Card'
import styles from './TemplateBrowser.module.css'

interface TemplateBrowserProps {
  weekStartDay: string // YYYY-MM-DD (Monday)
  onApplied: () => void
}

export function TemplateBrowser({ weekStartDay, onApplied }: TemplateBrowserProps) {
  const { addToast } = useStore(useShallow(s => ({ addToast: s.addToast })))
  const [selected, setSelected] = useState<string | null>(null)
  const [applying, setApplying] = useState(false)

  const weekBase = new Date(weekStartDay + 'T12:00:00')

  const applyTemplate = async () => {
    if (!selected) return
    const tpl = BUILT_IN_TEMPLATES.find(t => t.id === selected)
    if (!tpl) return
    setApplying(true)
    try {
      const items = []
      for (const tDay of tpl.days) {
        const date = new Date(weekBase)
        date.setDate(weekBase.getDate() + tDay.dayIndex)
        const dayKey = date.toISOString().split('T')[0]
        for (const ti of tDay.items) {
          items.push({
            id: `${dayKey}-${ti.activityId}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            activityId: ti.activityId,
            dayKey,
            slotStart: ti.slotStart,
            slotDuration: ti.slotDuration,
            order: items.length,
            createdAt: Date.now(),
          })
        }
        // Add recurring items
        for (const rec of RECURRING_ITEMS) {
          items.push({
            id: `${dayKey}-recurring-${rec.activityId}-${Date.now()}`,
            activityId: rec.activityId,
            dayKey,
            slotStart: rec.slotStart,
            slotDuration: rec.slotDuration,
            order: items.length,
            createdAt: Date.now(),
          })
        }
      }
      await db.scheduleItems.bulkAdd(items)
      await logAction('template_apply', 'template', { templateId: tpl.id, itemCount: items.length })
      await useStore.getState().hydrate()
      addToast(`${tpl.name} applied! 🎉`, 'success')
      onApplied()
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className={styles.browser}>
      <h2 className={styles.heading}>Choose a Theme Week</h2>
      <div className={styles.list}>
        {BUILT_IN_TEMPLATES.map(tpl => (
          <Card
            key={tpl.id}
            interactive
            className={[styles.card, selected === tpl.id ? styles.selectedCard : ''].join(' ')}
            onClick={() => setSelected(tpl.id)}
          >
            <div className={styles.cardName}>{tpl.name}</div>
            <div className={styles.cardDesc}>{tpl.description}</div>
          </Card>
        ))}
      </div>
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onApplied}>
          Cancel
        </Button>
        <Button variant="primary" disabled={!selected || applying} onClick={applyTemplate}>
          {applying ? 'Applying…' : 'Apply Template ✓'}
        </Button>
      </div>
    </div>
  )
}
