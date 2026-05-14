// MIT License — Summer Activity Buddy
import { useState } from 'react'
import { useStore } from '../../data-layer/store'
import styles from './OnboardingFlow.module.css'

const STEPS = [
  {
    emoji: '🌞',
    title: 'Welcome to Summer Activity Buddy!',
    description: 'Discover 100+ fun, screen-free activities to make this the best summer ever!',
  },
  {
    emoji: '📅',
    title: 'Plan your days',
    description:
      'Build a daily schedule packed with outdoor adventures, creative projects, and more.',
  },
  {
    emoji: '🏆',
    title: 'Earn badges',
    description:
      'Complete activities to unlock achievement badges and keep the fun going all summer!',
  },
  {
    emoji: '👨‍👩‍👧',
    title: 'Parents stay in control',
    description: 'A parental gate lets grown-ups manage settings and approve wishlist requests.',
  },
]

export function OnboardingFlow({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0)
  const setOnboardingComplete = useStore(s => s.setOnboardingComplete)

  const isLast = step === STEPS.length - 1

  const next = () => {
    if (isLast) {
      void setOnboardingComplete(true).then(onComplete)
    } else {
      setStep(s => s + 1)
    }
  }

  const skip = () => {
    void setOnboardingComplete(true).then(onComplete)
  }

  const { emoji, title, description } = STEPS[step]

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Welcome">
      <div className={styles.card}>
        <button className={styles.skip} onClick={skip} aria-label="Skip onboarding">
          Skip
        </button>

        <div className={styles.dots} role="tablist" aria-label="Step progress">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={[styles.dot, i === step ? styles.dotActive : ''].join(' ')}
              role="tab"
              aria-selected={i === step}
              aria-label={`Step ${i + 1} of ${STEPS.length}`}
            />
          ))}
        </div>

        <div className={styles.emoji} aria-hidden="true">
          {emoji}
        </div>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>

        <button className={styles.next} onClick={next}>
          {isLast ? "Let's go! 🚀" : 'Next →'}
        </button>
      </div>
    </div>
  )
}
