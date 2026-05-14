// MIT License — Summer Activity Buddy
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore, useIsParentMode } from '../../data-layer/store'
import { useShallow } from 'zustand/react/shallow'
import { ParentalGate } from './ParentalGate'
import { WishlistView } from '../timetable/WishlistView'
import { TemplateBrowser } from '../timetable/TemplateBrowser'
import { Card } from '../../design-system'
import styles from './ParentPage.module.css'

export function ParentPage() {
  const isParent = useIsParentMode()
  const setMode = useStore(useShallow(s => s.setMode))
  const [showGate, setShowGate] = useState(!isParent)
  const [activeTab, setActiveTab] = useState<'wishlist' | 'templates' | 'settings'>('wishlist')

  if (showGate && !isParent) {
    return (
      <ParentalGate onSuccess={() => setShowGate(false)} onCancel={() => window.history.back()} />
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.heading}>👨‍👩‍👧 Parent Zone</h2>
        <button
          className={styles.exitBtn}
          onClick={() => {
            setMode('child')
            setShowGate(true)
          }}
        >
          Exit parent mode
        </button>
      </div>

      <div className={styles.tabs} role="tablist">
        {(['wishlist', 'templates', 'settings'] as const).map(tab => (
          <button
            key={tab}
            role="tab"
            aria-selected={activeTab === tab}
            className={[styles.tab, activeTab === tab ? styles.tabActive : ''].join(' ')}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'wishlist' && '⭐ Wishlist'}
            {tab === 'templates' && '📋 Templates'}
            {tab === 'settings' && '⚙️ Settings'}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {activeTab === 'wishlist' && <WishlistView />}
        {activeTab === 'templates' && (
          <TemplateBrowser
            weekStartDay={new Date().toISOString().split('T')[0]}
            onApplied={() => setActiveTab('wishlist')}
          />
        )}
        {activeTab === 'settings' && (
          <Card className={styles.settingsCard}>
            <p className={styles.hint}>Manage your app data and preferences.</p>
            <Link to="/settings" className={styles.link}>
              Go to Settings →
            </Link>
          </Card>
        )}
      </div>
    </div>
  )
}
