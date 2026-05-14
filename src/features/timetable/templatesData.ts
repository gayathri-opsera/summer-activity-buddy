// MIT License — Summer Activity Buddy
import type { Template } from '../../data-layer/db'

/** 5 pre-built thematic weekly templates */
export const BUILT_IN_TEMPLATES: Template[] = [
  {
    id: 'tpl-outdoor-monday',
    name: '🌲 Outdoor Monday',
    description: 'A nature-filled day of outdoor exploration and active play',
    isBuiltIn: true,
    days: [
      {
        dayIndex: 0, // Monday
        label: 'Outdoor Monday',
        items: [
          { activityId: 'act-001', slotStart: 9 * 60, slotDuration: 30 },
          { activityId: 'act-002', slotStart: 10 * 60, slotDuration: 30 },
          { activityId: 'act-004', slotStart: 14 * 60, slotDuration: 60 },
        ],
      },
    ],
  },
  {
    id: 'tpl-science-tuesday',
    name: '🔬 Science Tuesday',
    description: 'Experiments and STEM discovery activities',
    isBuiltIn: true,
    days: [
      {
        dayIndex: 1,
        label: 'Science Tuesday',
        items: [
          { activityId: 'act-027', slotStart: 9 * 60, slotDuration: 30 },
          { activityId: 'act-028', slotStart: 10 * 60, slotDuration: 30 },
          { activityId: 'act-033', slotStart: 14 * 60, slotDuration: 60 },
        ],
      },
    ],
  },
  {
    id: 'tpl-art-wednesday',
    name: '🎨 Art Wednesday',
    description: 'A creative day full of crafts and art projects',
    isBuiltIn: true,
    days: [
      {
        dayIndex: 2,
        label: 'Art Wednesday',
        items: [
          { activityId: 'act-013', slotStart: 9 * 60, slotDuration: 30 },
          { activityId: 'act-020', slotStart: 10 * 60, slotDuration: 30 },
          { activityId: 'act-017', slotStart: 14 * 60, slotDuration: 60 },
        ],
      },
    ],
  },
  {
    id: 'tpl-movement-thursday',
    name: '🤸 Movement Thursday',
    description: 'Active movement and outdoor games',
    isBuiltIn: true,
    days: [
      {
        dayIndex: 3,
        label: 'Movement Thursday',
        items: [
          { activityId: 'act-040', slotStart: 9 * 60, slotDuration: 20 },
          { activityId: 'act-041', slotStart: 10 * 60, slotDuration: 20 },
          { activityId: 'act-011', slotStart: 14 * 60, slotDuration: 45 },
        ],
      },
    ],
  },
  {
    id: 'tpl-free-friday',
    name: '🌟 Free Choice Friday',
    description: 'Kids choose their favorite activities',
    isBuiltIn: true,
    days: [
      {
        dayIndex: 4,
        label: 'Free Choice Friday',
        items: [
          { activityId: 'act-051', slotStart: 9 * 60, slotDuration: 30 },
          { activityId: 'act-062', slotStart: 11 * 60, slotDuration: 60 },
          { activityId: 'act-070', slotStart: 14 * 60, slotDuration: 30 },
        ],
      },
    ],
  },
]

/** Recurring items that appear every day */
export const RECURRING_ITEMS = [
  { activityId: 'act-060', slotStart: 8 * 60 + 30, slotDuration: 10, label: '🧘 Morning stretch' },
]
