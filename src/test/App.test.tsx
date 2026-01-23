/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

// Mock image imports
vi.mock('/vite.svg', () => ({ default: '/vite.svg' }))
vi.mock('../assets/react.svg', () => ({ default: '/react.svg' }))

// Mock the auth context
vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

import { useAuth } from '../contexts/AuthContext'

describe('App', () => {
  const mockSignOut = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Loading State', () => {
    it('shows loading message while checking authentication', () => {
      vi.mocked(useAuth).mockReturnValue({
        user: null,
        loading: true,
        isAuthenticated: false,
        signIn: vi.fn(),
        signUp: vi.fn(),
        confirmSignUp: vi.fn(),
        signOut: mockSignOut,
        refreshUser: vi.fn(),
      } as any)

      render(<App />)

      expect(screen.getByText(/loading/i)).toBeInTheDocument()
    })
  })

  describe('Unauthenticated State', () => {
    beforeEach(() => {
      vi.mocked(useAuth).mockReturnValue({
        user: null,
        loading: false,
        isAuthenticated: false,
        signIn: vi.fn(),
        signUp: vi.fn(),
        confirmSignUp: vi.fn(),
        signOut: mockSignOut,
        refreshUser: vi.fn(),
      } as any)
    })

    it('shows login form when not authenticated', () => {
      render(<App />)

      expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument()
      expect(screen.getByText(/don't have an account/i)).toBeInTheDocument()
    })

    it('allows switching to sign up', async () => {
      const user = userEvent.setup()
      render(<App />)

      const signUpLink = screen.getByRole('button', { name: /sign up/i })
      await user.click(signUpLink)

      expect(screen.getByRole('heading', { name: /sign up/i })).toBeInTheDocument()
    })
  })

  describe('Authenticated State', () => {
    beforeEach(() => {
      vi.mocked(useAuth).mockReturnValue({
        user: {
          username: 'test@example.com',
          userId: 'user-123',
        },
        loading: false,
        isAuthenticated: true,
        signIn: vi.fn(),
        signUp: vi.fn(),
        confirmSignUp: vi.fn(),
        signOut: mockSignOut,
        refreshUser: vi.fn(),
      } as any)
    })

    it('renders the app with Vite and React logos when authenticated', () => {
      render(<App />)

      const heading = screen.getByRole('heading', { name: /vite \+ react/i })
      expect(heading).toBeInTheDocument()
    })

    it('displays welcome message with username', () => {
      render(<App />)

      expect(screen.getByText(/welcome, test@example.com/i)).toBeInTheDocument()
    })

    it('displays sign out button', () => {
      render(<App />)

      const signOutButton = screen.getByRole('button', { name: /sign out/i })
      expect(signOutButton).toBeInTheDocument()
    })

    it('signs out when sign out button is clicked', async () => {
      const user = userEvent.setup()
      render(<App />)

      const signOutButton = screen.getByRole('button', { name: /sign out/i })
      await user.click(signOutButton)

      expect(mockSignOut).toHaveBeenCalled()
    })

    it('displays the initial count', () => {
      render(<App />)

      const button = screen.getByRole('button', { name: /count is 0/i })
      expect(button).toBeInTheDocument()
    })

    it('increments count when button is clicked', async () => {
      const user = userEvent.setup()
      render(<App />)

      const button = screen.getByRole('button', { name: /count is 0/i })
      await user.click(button)

      expect(screen.getByRole('button', { name: /count is 1/i })).toBeInTheDocument()
    })

    it('increments count multiple times', async () => {
      const user = userEvent.setup()
      render(<App />)

      const button = screen.getByRole('button', { name: /count is 0/i })

      await user.click(button)
      await user.click(button)
      await user.click(button)

      expect(screen.getByRole('button', { name: /count is 3/i })).toBeInTheDocument()
    })

    it('displays the Vite logo with correct alt text', () => {
      render(<App />)

      const viteLogo = screen.getByAltText(/vite logo/i)
      expect(viteLogo).toBeInTheDocument()
      expect(viteLogo).toHaveAttribute('src')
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
  })

  describe('Development Mode', () => {
    it('shows dev mode warning when bypass is active', () => {
      // Mock dev mode - clear Cognito config
      vi.stubEnv('VITE_COGNITO_USER_POOL_ID', '')
      vi.stubEnv('VITE_COGNITO_USER_POOL_CLIENT_ID', '')
      // Mock import.meta.env.DEV to be true
      vi.stubGlobal('import.meta', {
        env: {
          DEV: true,
          MODE: 'development',
          VITE_COGNITO_USER_POOL_ID: '',
          VITE_COGNITO_USER_POOL_CLIENT_ID: '',
        },
      })

      vi.mocked(useAuth).mockReturnValue({
        user: {
          username: 'dev-user@localhost',
          userId: 'dev-user-id',
        },
        loading: false,
        isAuthenticated: true,
        signIn: vi.fn(),
        signUp: vi.fn(),
        confirmSignUp: vi.fn(),
        signOut: mockSignOut,
        refreshUser: vi.fn(),
      } as any)

      render(<App />)

      expect(screen.getByText(/dev mode/i)).toBeInTheDocument()
      expect(screen.getByText(/authentication bypassed/i)).toBeInTheDocument()
    })
  })
})
