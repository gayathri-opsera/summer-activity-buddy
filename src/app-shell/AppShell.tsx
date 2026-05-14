import { Outlet } from 'react-router-dom'
import styles from './AppShell.module.css'

export function AppShell() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <h1>🌞 Summer Activity Buddy</h1>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <p>Screen-free fun for kids!</p>
      </footer>
    </div>
  )
}
