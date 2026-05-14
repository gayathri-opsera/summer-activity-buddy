// MIT License — Summer Activity Buddy
import { Component, type ReactNode, type ErrorInfo } from 'react'
import styles from './ErrorBoundary.module.css'

interface Props {
  children: ReactNode
}
interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      const isDev = import.meta.env.DEV
      return (
        <div className={styles.container} role="alert">
          <span className={styles.emoji}>😅</span>
          <h2>Oops! Something went wrong</h2>
          <p>Don&apos;t worry — your activities are safe!</p>
          {isDev && (
            <pre className={styles.devError}>
              {this.state.error.message}
              {'\n'}
              {this.state.error.stack}
            </pre>
          )}
          <button className={styles.retryBtn} onClick={() => this.setState({ error: null })}>
            Try Again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
