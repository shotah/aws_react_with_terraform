/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SignUp } from '../components/SignUp'

// Mock the auth context
vi.mock('../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

import { useAuth } from '../contexts/AuthContext'

describe('SignUp', () => {
  const mockSignUp = vi.fn()
  const mockConfirmSignUp = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: false,
      isAuthenticated: false,
      signIn: vi.fn(),
      signUp: mockSignUp,
      confirmSignUp: mockConfirmSignUp,
      signOut: vi.fn(),
      refreshUser: vi.fn(),
    } as any)
  })

  describe('Sign Up Form', () => {
    it('renders sign up form', () => {
      render(<SignUp />)

      expect(screen.getByRole('heading', { name: /sign up/i })).toBeInTheDocument()
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
      const passwordInputs = screen.getAllByLabelText(/password/i)
      expect(passwordInputs).toHaveLength(2)
      expect(passwordInputs[0]).toBeInTheDocument()
      expect(passwordInputs[1]).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument()
    })

    it('allows user to enter sign up information', async () => {
      const user = userEvent.setup()
      render(<SignUp />)

      const nameInput = screen.getByLabelText(/name/i)
      const emailInput = screen.getByLabelText(/email/i)
      const passwordInputs = screen.getAllByLabelText(/password/i)
      const passwordInput = passwordInputs[0]
      const confirmPasswordInput = passwordInputs[1]

      await user.type(nameInput, 'John Doe')
      await user.type(emailInput, 'john@example.com')
      await user.type(passwordInput, 'SecurePass123!')
      await user.type(confirmPasswordInput, 'SecurePass123!')

      expect(nameInput).toHaveValue('John Doe')
      expect(emailInput).toHaveValue('john@example.com')
      expect(passwordInput).toHaveValue('SecurePass123!')
      expect(confirmPasswordInput).toHaveValue('SecurePass123!')
    })

    it('submits form with user information', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ userId: 'user-123' })

      render(<SignUp />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      const passwordInputs = screen.getAllByLabelText(/password/i)
      await user.type(passwordInputs[0], 'Password123!')
      await user.type(passwordInputs[1], 'Password123!')
      await user.click(screen.getByRole('button', { name: /sign up/i }))

      await waitFor(() => {
        // Name can be empty string or undefined - both are valid
        expect(mockSignUp).toHaveBeenCalled()
        const call = mockSignUp.mock.calls[0]
        expect(call[0]).toBe('test@example.com')
        expect(call[1]).toBe('Password123!')
        expect(call[2]).toBe('test@example.com')
        // Name is optional - empty string when field is empty
        expect(call[3] === '' || call[3] === undefined).toBe(true)
      })
    })

    it('shows error when passwords do not match', async () => {
      const user = userEvent.setup()
      render(<SignUp />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      const passwordInputs = screen.getAllByLabelText(/password/i)
      await user.type(passwordInputs[0], 'Password123!')
      await user.type(passwordInputs[1], 'DifferentPass!')
      await user.click(screen.getByRole('button', { name: /sign up/i }))

      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
      })

      expect(mockSignUp).not.toHaveBeenCalled()
    })

    it('shows error when password is too short', async () => {
      const user = userEvent.setup()
      render(<SignUp />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      const passwordInputs = screen.getAllByLabelText(/password/i)
      await user.type(passwordInputs[0], 'Short1!')
      await user.type(passwordInputs[1], 'Short1!')
      await user.click(screen.getByRole('button', { name: /sign up/i }))

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument()
      })

      expect(mockSignUp).not.toHaveBeenCalled()
    })

    it('shows error message on sign up failure', async () => {
      const user = userEvent.setup()
      const errorMessage = 'Email already exists'
      mockSignUp.mockRejectedValue(new Error(errorMessage))

      render(<SignUp />)

      await user.type(screen.getByLabelText(/email/i), 'existing@example.com')
      const passwordInputs = screen.getAllByLabelText(/password/i)
      await user.type(passwordInputs[0], 'Password123!')
      await user.type(passwordInputs[1], 'Password123!')
      await user.click(screen.getByRole('button', { name: /sign up/i }))

      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument()
      })
    })
  })

  describe('Confirmation Flow', () => {
    it('shows confirmation form after successful sign up', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ userId: 'user-123' })

      render(<SignUp />)

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      const passwordInputs = screen.getAllByLabelText(/password/i)
      await user.type(passwordInputs[0], 'Password123!')
      await user.type(passwordInputs[1], 'Password123!')
      await user.click(screen.getByRole('button', { name: /sign up/i }))

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /confirm your email/i })).toBeInTheDocument()
        expect(screen.getByText(/we've sent a confirmation code/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/confirmation code/i)).toBeInTheDocument()
      })
    })

    it('allows user to enter confirmation code', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ userId: 'user-123' })

      render(<SignUp />)

      // Complete sign up
      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      const passwordInputs = screen.getAllByLabelText(/password/i)
      await user.type(passwordInputs[0], 'Password123!')
      await user.type(passwordInputs[1], 'Password123!')
      await user.click(screen.getByRole('button', { name: /sign up/i }))

      // Wait for confirmation form
      await waitFor(() => {
        expect(screen.getByLabelText(/confirmation code/i)).toBeInTheDocument()
      })

      // Enter confirmation code
      const codeInput = screen.getByLabelText(/confirmation code/i)
      await user.type(codeInput, '123456')

      expect(codeInput).toHaveValue('123456')
    })

    it('submits confirmation code', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ userId: 'user-123' })
      mockConfirmSignUp.mockResolvedValue(undefined)

      render(<SignUp />)

      // Complete sign up
      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      const passwordInputs = screen.getAllByLabelText(/password/i)
      await user.type(passwordInputs[0], 'Password123!')
      await user.type(passwordInputs[1], 'Password123!')
      await user.click(screen.getByRole('button', { name: /sign up/i }))

      // Wait for confirmation form
      await waitFor(() => {
        expect(screen.getByLabelText(/confirmation code/i)).toBeInTheDocument()
      })

      // Submit confirmation
      await user.type(screen.getByLabelText(/confirmation code/i), '123456')
      await user.click(screen.getByRole('button', { name: /confirm/i }))

      await waitFor(() => {
        expect(mockConfirmSignUp).toHaveBeenCalledWith('user-123', '123456')
      })
    })

    it('allows going back from confirmation to sign up', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ userId: 'user-123' })

      render(<SignUp />)

      // Complete sign up
      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      const passwordInputs = screen.getAllByLabelText(/password/i)
      await user.type(passwordInputs[0], 'Password123!')
      await user.type(passwordInputs[1], 'Password123!')
      await user.click(screen.getByRole('button', { name: /sign up/i }))

      // Wait for confirmation form
      await waitFor(() => {
        expect(screen.getByLabelText(/confirmation code/i)).toBeInTheDocument()
      })

      // Go back
      await user.click(screen.getByRole('button', { name: /back to sign up/i }))

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /sign up/i })).toBeInTheDocument()
        expect(screen.queryByLabelText(/confirmation code/i)).not.toBeInTheDocument()
      })
    })

    it('shows error on invalid confirmation code', async () => {
      const user = userEvent.setup()
      mockSignUp.mockResolvedValue({ userId: 'user-123' })
      mockConfirmSignUp.mockRejectedValue(new Error('Invalid confirmation code'))

      render(<SignUp />)

      // Complete sign up
      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      const passwordInputs = screen.getAllByLabelText(/password/i)
      await user.type(passwordInputs[0], 'Password123!')
      await user.type(passwordInputs[1], 'Password123!')
      await user.click(screen.getByRole('button', { name: /sign up/i }))

      // Wait for confirmation form
      await waitFor(() => {
        expect(screen.getByLabelText(/confirmation code/i)).toBeInTheDocument()
      })

      // Submit invalid code
      await user.type(screen.getByLabelText(/confirmation code/i), '000000')
      await user.click(screen.getByRole('button', { name: /confirm/i }))

      await waitFor(() => {
        expect(screen.getByText(/invalid confirmation code/i)).toBeInTheDocument()
      })
    })
  })
})
