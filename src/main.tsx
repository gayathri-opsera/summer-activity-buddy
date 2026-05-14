import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './app-shell/router'
import { logHealthToConsole } from './services/healthCheck'
import './design-system/tokens.css'
import './index.css'

// Run health check silently on startup
void logHealthToConsole()

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element not found')

createRoot(rootElement).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
