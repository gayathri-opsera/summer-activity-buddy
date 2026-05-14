import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { HomePage } from './HomePage'

describe('HomePage', () => {
  it('renders the welcome heading', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )
    expect(screen.getByText(/what would you like to do today/i)).toBeInTheDocument()
  })

  it('renders all five feature links', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )
    expect(screen.getByText('Timetable')).toBeInTheDocument()
    expect(screen.getByText('Activity Library')).toBeInTheDocument()
    expect(screen.getByText('Rewards')).toBeInTheDocument()
    expect(screen.getByText('Print Activities')).toBeInTheDocument()
    expect(screen.getByText('Parent Zone')).toBeInTheDocument()
  })

  it('links navigate to correct paths', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )
    const timetableLink = screen.getByText('Timetable').closest('a')
    expect(timetableLink).toHaveAttribute('href', '/timetable')
  })
})
