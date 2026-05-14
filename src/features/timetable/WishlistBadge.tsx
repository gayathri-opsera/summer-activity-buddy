// MIT License — Summer Activity Buddy
import { useStore } from '../../data-layer/store'
import styles from './WishlistBadge.module.css'

export function WishlistBadge() {
  const count = useStore(s => s.wishlistItems.filter(w => w.status === 'pending').length)
  if (count === 0) return null
  return (
    <span className={styles.badge} aria-label={`${count} wishlist items awaiting approval`}>
      {count}
    </span>
  )
}
