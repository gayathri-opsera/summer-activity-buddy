// MIT License — Summer Activity Buddy
import { useState, useCallback } from 'react'

import { useStore } from '../../data-layer/store'
import { logAction } from '../../services/auditService'
import styles from './ParentalGate.module.css'

const IDLE_TTL = 10 * 60 * 1000 // 10 min
const ABSOLUTE_TTL = 30 * 60 * 1000 // 30 min

function generateQuestion(): { a: number; b: number; op: '+' | '-'; answer: number } {
  const a = Math.floor(Math.random() * 10) + 3
  const b = Math.floor(Math.random() * 10) + 1
  const useAdd = Math.random() > 0.4
  if (useAdd) {
    return { a, b, op: '+', answer: a + b }
  }
  const bigger = Math.max(a, b)
  const smaller = Math.min(a, b)
  return { a: bigger, b: smaller, op: '-', answer: bigger - smaller }
}

interface ParentalGateProps {
  onSuccess: () => void
  onCancel: () => void
}

export function ParentalGate({ onSuccess, onCancel }: ParentalGateProps) {
  const [question] = useState(generateQuestion)
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)
  const setMode = useStore(s => s.setMode)

  const handleSubmit = useCallback(async () => {
    if (parseInt(input, 10) === question.answer) {
      const expiry = Date.now() + Math.min(IDLE_TTL, ABSOLUTE_TTL)
      setMode('parent', expiry)
      await logAction('parent_mode_enter', 'auth', { method: 'math_gate' })
      onSuccess()
    } else {
      setError(true)
      setInput('')
    }
  }, [input, question.answer, setMode, onSuccess])

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Parent verification"
    >
      <div className={styles.card}>
        <h2 className={styles.title}>👨‍👩‍👧 Parent Check</h2>
        <p className={styles.subtitle}>Solve this to enter parent mode:</p>
        <p className={styles.question} aria-live="polite">
          What is {question.a} {question.op} {question.b}?
        </p>
        <input
          type="number"
          className={styles.input}
          value={input}
          onChange={e => {
            setInput(e.target.value)
            setError(false)
          }}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          aria-label="Your answer"
          autoFocus
          inputMode="numeric"
        />
        {error && (
          <p className={styles.error} role="alert">
            Try again! 🤔
          </p>
        )}
        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onCancel}>
            Cancel
          </button>
          <button className={styles.submitBtn} onClick={handleSubmit} disabled={!input}>
            Check ✓
          </button>
        </div>
      </div>
    </div>
  )
}
