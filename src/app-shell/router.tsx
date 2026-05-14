import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from './AppShell'
import { HomePage } from '../features/timetable/HomePage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'timetable',
        lazy: () =>
          import('../features/timetable/TimetablePage').then(m => ({ Component: m.TimetablePage })),
      },
      {
        path: 'library',
        lazy: () =>
          import('../features/library/LibraryPage').then(m => ({ Component: m.LibraryPage })),
      },
      {
        path: 'gamification',
        lazy: () =>
          import('../features/gamification/GamificationPage').then(m => ({
            Component: m.GamificationPage,
          })),
      },
      {
        path: 'print',
        lazy: () => import('../features/print/PrintPage').then(m => ({ Component: m.PrintPage })),
      },
      {
        path: 'parent',
        lazy: () =>
          import('../features/parent/ParentPage').then(m => ({ Component: m.ParentPage })),
      },
      {
        path: 'settings',
        lazy: () =>
          import('../features/settings/SettingsPage').then(m => ({ Component: m.SettingsPage })),
      },
    ],
  },
])
