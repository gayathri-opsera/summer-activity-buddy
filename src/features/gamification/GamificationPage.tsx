// MIT License — Summer Activity Buddy
import { useStore } from '../../data-layer/store'
import { useShallow } from 'zustand/react/shallow'
import { BADGE_DEFINITIONS } from './badges'
import { Card } from '../../design-system'
import { EmptyState } from '../../design-system'
import styles from './GamificationPage.module.css'

export function GamificationPage() {
  const badgeProgress = useStore(useShallow(s => s.badgeProgress))

  const earned = badgeProgress.filter(b => b.earnedAt)
  const inProgress = badgeProgress.filter(b => !b.earnedAt && b.progress > 0)

  // Badges with no progress record yet
  const lockedIds = new Set(badgeProgress.map(b => b.id))
  const locked = BADGE_DEFINITIONS.filter(d => !lockedIds.has(d.id))

  return (
    <div className={styles.page}>
      <h2 className={styles.heading}>🏆 My Badges</h2>

      {earned.length === 0 && inProgress.length === 0 && locked.length === 0 ? (
        <EmptyState
          emoji="🌱"
          title="No badges yet"
          description="Complete activities to earn your first badge!"
        />
      ) : (
        <>
          {earned.length > 0 && (
            <section aria-label="Earned badges">
              <h3 className={styles.sectionTitle}>Earned 🎉</h3>
              <div className={styles.grid}>
                {earned.map(b => (
                  <Card key={b.id} className={styles.badge}>
                    <span className={styles.badgeIcon}>{b.definition.iconRef}</span>
                    <div className={styles.badgeName}>{b.definition.title}</div>
                    <div className={styles.badgeDesc}>{b.definition.description}</div>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {inProgress.length > 0 && (
            <section aria-label="Badges in progress">
              <h3 className={styles.sectionTitle}>In Progress</h3>
              <div className={styles.grid}>
                {inProgress.map(b => (
                  <Card key={b.id} className={styles.badge}>
                    <span className={styles.badgeIcon}>{b.definition.iconRef}</span>
                    <div className={styles.badgeName}>{b.definition.title}</div>
                    <div className={styles.badgeDesc}>{b.definition.description}</div>
                    <div
                      className={styles.progressBar}
                      role="progressbar"
                      aria-valuenow={b.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${b.progress}% complete`}
                    >
                      <div className={styles.progressFill} style={{ width: `${b.progress}%` }} />
                    </div>
                    <div className={styles.progressLabel}>{b.progress}%</div>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {locked.length > 0 && (
            <section aria-label="Locked badges">
              <h3 className={styles.sectionTitle}>Locked 🔒</h3>
              <div className={styles.grid}>
                {locked.map(def => (
                  <Card key={def.id} className={[styles.badge, styles.locked].join(' ')}>
                    <span className={styles.badgeIcon} aria-hidden="true">
                      🔒
                    </span>
                    <div className={styles.badgeName}>{def.title}</div>
                    <div className={styles.badgeDesc}>{def.description}</div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
