// MIT License — Summer Activity Buddy
import { useEffect, useState } from 'react'
import styles from './Toast.module.css'

export type ToastVariant = 'info' | 'success' | 'warning' | 'error'

export interface ToastProps {
  message: string
  variant?: ToastVariant
  duration?: number // ms, default 5000
  onDismiss?: () => void
}

const ICONS: Record<ToastVariant, string> = {
  info: 'ℹ️',
  success: '✅',
  warning: '⚠️',
  error: '❌',
}

export function Toast({ message, variant = 'info', duration = 5000, onDismiss }: ToastProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false)
      onDismiss?.()
    }, duration)
    return () => clearTimeout(t)
  }, [duration, onDismiss])

  if (!visible) return null

  return (
    <div className={[styles.toast, styles[variant]].join(' ')} role="status" aria-live="polite">
      <span aria-hidden="true">{ICONS[variant]}</span>
      <span className={styles.message}>{message}</span>
      <button
        className={styles.close}
        onClick={() => {
          setVisible(false)
          onDismiss?.()
        }}
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  )
}

/** Container that manages a queue of toasts */
export interface ToastItem {
  id: string
  message: string
  variant?: ToastVariant
}

export function ToastContainer({
  toasts,
  onRemove,
}: {
  toasts: ToastItem[]
  onRemove: (id: string) => void
}) {
  return (
    <div className={styles.container} aria-label="Notifications">
      {toasts.map(t => (
        <Toast
          key={t.id}
          message={t.message}
          variant={t.variant}
          onDismiss={() => onRemove(t.id)}
        />
      ))}
    </div>
  )
}
