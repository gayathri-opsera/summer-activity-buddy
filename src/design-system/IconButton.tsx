// MIT License — Summer Activity Buddy
import type { ButtonHTMLAttributes } from 'react'
import styles from './IconButton.module.css'

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string // required accessible label
  icon: string // emoji or SVG string
  variant?: 'primary' | 'ghost'
}

export function IconButton({
  label,
  icon,
  variant = 'ghost',
  className = '',
  ...rest
}: IconButtonProps) {
  return (
    <button
      aria-label={label}
      className={[styles.btn, styles[variant], className].filter(Boolean).join(' ')}
      {...rest}
    >
      <span aria-hidden="true">{icon}</span>
    </button>
  )
}
