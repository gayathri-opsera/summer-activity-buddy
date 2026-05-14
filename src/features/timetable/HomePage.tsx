import { Link } from 'react-router-dom'
import styles from './HomePage.module.css'

const features = [
  { path: '/timetable', emoji: '📅', label: 'Timetable', color: '#10b981' },
  { path: '/library', emoji: '📚', label: 'Activity Library', color: '#6366f1' },
  { path: '/gamification', emoji: '🏆', label: 'Rewards', color: '#f59e0b' },
  { path: '/print', emoji: '🖨️', label: 'Print Activities', color: '#ec4899' },
  { path: '/parent', emoji: '👨‍👩‍👧', label: 'Parent Zone', color: '#0ea5e9' },
]

export function HomePage() {
  return (
    <div className={styles.home}>
      <div className={styles.hero}>
        <span className={styles.heroEmoji}>☀️</span>
        <h2 className={styles.heroTitle}>What would you like to do today?</h2>
        <p className={styles.heroSubtitle}>Choose a fun, screen-free activity!</p>
      </div>
      <nav className={styles.grid}>
        {features.map(({ path, emoji, label, color }) => (
          <Link
            key={path}
            to={path}
            className={styles.card}
            style={{ '--card-color': color } as React.CSSProperties}
          >
            <span className={styles.cardEmoji}>{emoji}</span>
            <span className={styles.cardLabel}>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}
