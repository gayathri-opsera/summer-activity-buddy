// MIT License — Summer Activity Buddy
import styles from './LoadingSkeleton.module.css'

export interface LoadingSkeletonProps {
  lines?: number
  height?: string
}

export function LoadingSkeleton({ lines = 3, height = '80px' }: LoadingSkeletonProps) {
  return (
    <div className={styles.container} aria-busy="true" aria-label="Loading…">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={styles.block} style={{ height }} />
      ))}
    </div>
  )
}
