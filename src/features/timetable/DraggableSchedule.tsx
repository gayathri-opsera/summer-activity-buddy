// MIT License — Summer Activity Buddy
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useStore } from '../../data-layer/store'
import { useShallow } from 'zustand/react/shallow'
import { db } from '../../data-layer/db'
import type { ScheduleItem } from '../../data-layer/db'
import { logAction } from '../../services/auditService'
import styles from './DraggableSchedule.module.css'

interface SortableItemProps {
  item: ScheduleItem
  activityTitle: string
  activityIcon: string
}

function SortableItem({ item, activityTitle, activityIcon }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    boxShadow: isDragging ? '0 8px 24px rgba(0,0,0,0.18)' : undefined,
    zIndex: isDragging ? 999 : undefined,
    position: 'relative' as const,
  }

  return (
    <div ref={setNodeRef} style={style} className={styles.item}>
      <button
        className={styles.dragHandle}
        aria-label="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        ⠿
      </button>
      <span className={styles.icon}>{activityIcon}</span>
      <span className={styles.title}>{activityTitle}</span>
    </div>
  )
}

interface DraggableScheduleProps {
  dayKey: string
}

export function DraggableSchedule({ dayKey }: DraggableScheduleProps) {
  const { scheduleItems, activities, updateScheduleItem } = useStore(
    useShallow(s => ({
      scheduleItems: s.scheduleItems
        .filter(si => si.dayKey === dayKey)
        .sort((a, b) => a.order - b.order),
      activities: s.activities,
      updateScheduleItem: s.updateScheduleItem,
    }))
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = scheduleItems.findIndex(i => i.id === active.id)
    const newIndex = scheduleItems.findIndex(i => i.id === over.id)
    const reordered = arrayMove(scheduleItems, oldIndex, newIndex)

    const start = performance.now()
    await db.transaction('rw', db.scheduleItems, async () => {
      for (let i = 0; i < reordered.length; i++) {
        await db.scheduleItems.update(reordered[i].id, { order: i })
      }
    })
    const elapsed = performance.now() - start
    if (elapsed > 100) console.warn(`[DnD] reorder took ${elapsed.toFixed(0)}ms`)

    // Sync store
    for (let i = 0; i < reordered.length; i++) {
      await updateScheduleItem(reordered[i].id, { order: i })
    }

    await logAction('schedule_reorder', 'scheduleItem', { dayKey, count: reordered.length })
  }

  if (scheduleItems.length === 0) {
    return <p className={styles.empty}>No items to reorder</p>
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={scheduleItems.map(i => i.id)} strategy={verticalListSortingStrategy}>
        <div className={styles.list} aria-label="Drag to reorder activities">
          {scheduleItems.map(item => {
            const act = activities.find(a => a.id === item.activityId)
            return (
              <SortableItem
                key={item.id}
                item={item}
                activityTitle={act?.title ?? 'Activity'}
                activityIcon={act?.iconRef ?? '📌'}
              />
            )
          })}
        </div>
      </SortableContext>
    </DndContext>
  )
}
