import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

describe('App', () => {
  it('renders the app with Vite and React logos', () => {
    render(<App />)

    // Check for the heading
    const heading = screen.getByRole('heading', { name: /vite \+ react/i })
    expect(heading).toBeInTheDocument()
  })

  it('displays the initial count', () => {
    render(<App />)

    // Check for the button with count
    const button = screen.getByRole('button', { name: /count is 0/i })
    expect(button).toBeInTheDocument()
  })

  it('increments count when button is clicked', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Find the button
    const button = screen.getByRole('button', { name: /count is 0/i })

    // Click the button
    await user.click(button)

    // Check that the count increased
    expect(screen.getByRole('button', { name: /count is 1/i })).toBeInTheDocument()
  })

  it('increments count multiple times', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Find the button
    const button = screen.getByRole('button', { name: /count is 0/i })

    // Click the button 3 times
    await user.click(button)
    await user.click(button)
    await user.click(button)

    // Check that the count is 3
    expect(screen.getByRole('button', { name: /count is 3/i })).toBeInTheDocument()
  })

  it('displays the Vite logo with correct alt text', () => {
    render(<App />)

    const viteLogo = screen.getByAltText(/vite logo/i)
    expect(viteLogo).toBeInTheDocument()
    expect(viteLogo).toHaveAttribute('src')
    expect(viteLogo.tagName).toBe('IMG')
  })

  it('displays the React logo with correct alt text', () => {
    render(<App />)

    const reactLogo = screen.getByAltText(/react logo/i)
    expect(reactLogo).toBeInTheDocument()
  })

  it('displays the "read the docs" message', () => {
    render(<App />)

    const message = screen.getByText(/click on the vite and react logos to learn more/i)
    expect(message).toBeInTheDocument()
  })

  it('displays the HMR message', () => {
    render(<App />)

    const hmrMessage = screen.getByText(/edit/i)
    expect(hmrMessage).toHaveTextContent(/App\.tsx/)
  })
})
