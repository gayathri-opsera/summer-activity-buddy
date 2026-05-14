// MIT License — Summer Activity Buddy
import { useEffect, useState } from 'react'
import styles from './Mascot.module.css'

export type MascotState =
  | 'greeting'
  | 'empty-schedule'
  | 'browsing'
  | 'celebrating'
  | 'streak'
  | 'badge-earned'
  | 'morning'
  | 'afternoon'
  | 'offline'
  | 'wishlist-tip'

const DIALOGUES: Record<MascotState, string[]> = {
  greeting: ['Hi there! 🌞', 'Ready for fun?', "Let's go explore!"],
  'empty-schedule': ['Add an activity!', 'Your day awaits 🎉', "What's first today?"],
  browsing: ['Great choice! 📚', 'Try something new!', "You'll love this!"],
  celebrating: ['You did it! 🎉', 'Amazing work! ⭐', 'So proud of you!'],
  streak: ['On a roll! 🔥', 'Keep it up! 💪', "You're on fire!"],
  'badge-earned': ['New badge! 🏅', 'Badge unlocked! ✨', 'Awesome! Level up!'],
  morning: ['Good morning! ☀️', 'Rise and shine!', 'New day, new fun!'],
  afternoon: ['Afternoon fun! 🌤️', 'Keep going! 🙌', 'Almost done!'],
  offline: ['All offline! 📴', 'Still works! 😊', 'No WiFi needed!'],
  'wishlist-tip': ['Make a wish! ⭐', 'Pick your faves!', 'Tell a parent! 💝'],
}

function getTimeBasedState(): MascotState {
  const h = new Date().getHours()
  return h < 12 ? 'morning' : 'afternoon'
}

interface MascotProps {
  mascotState?: MascotState
}

export function Mascot({ mascotState }: MascotProps) {
  const state = mascotState ?? getTimeBasedState()
  const options = DIALOGUES[state]
  const [dialogue, setDialogue] = useState(
    () => options[Math.floor(Math.random() * options.length)]
  )

  useEffect(() => {
    const nextOptions = DIALOGUES[state]
    const timer = setTimeout(() => {
      setDialogue(nextOptions[Math.floor(Math.random() * nextOptions.length)])
    }, 0)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <div className={styles.mascot} aria-label={`Mascot says: ${dialogue}`}>
      <div className={styles.bubble} aria-live="polite">
        {dialogue}
      </div>
      <div className={styles.character} aria-hidden="true">
        {/* Inline SVG mascot — fully offline */}
        <svg viewBox="0 0 80 80" width="80" height="80" xmlns="http://www.w3.org/2000/svg">
          <circle cx="40" cy="35" r="28" fill="#fde68a" stroke="#f59e0b" strokeWidth="3" />
          <circle cx="30" cy="30" r="5" fill="#1c1917" />
          <circle cx="50" cy="30" r="5" fill="#1c1917" />
          <circle cx="31" cy="28" r="2" fill="white" />
          <circle cx="51" cy="28" r="2" fill="white" />
          <path
            d="M28 44 Q40 54 52 44"
            stroke="#1c1917"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx="40" cy="62" rx="20" ry="14" fill="#10b981" />
          <rect x="22" y="62" width="10" height="18" rx="5" fill="#10b981" />
          <rect x="48" y="62" width="10" height="18" rx="5" fill="#10b981" />
        </svg>
      </div>
    </div>
  )
}
