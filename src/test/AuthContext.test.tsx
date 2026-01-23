/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { ReactNode } from 'react'
import * as amplifyAuth from 'aws-amplify/auth'

// Mock AWS Amplify BEFORE importing AuthContext
vi.mock('aws-amplify/auth', () => ({
  getCurrentUser: vi.fn(),
  signIn: vi.fn(),
  signUp: vi.fn(),
  confirmSignUp: vi.fn(),
  signOut: vi.fn(),
}))

// Import AFTER mocks are set up
// Note: Environment variables are set in vitest.config.ts
// This ensures dev bypass is disabled in tests
import { AuthProvider, useAuth } from '../contexts/AuthContext'

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Ensure dev bypass is disabled - re-stub to override any cached values
    vi.stubGlobal('import.meta', {
      env: {
        DEV: false,
        MODE: 'test',
        VITE_COGNITO_USER_POOL_ID: 'test-pool-id',
        VITE_COGNITO_USER_POOL_CLIENT_ID: 'test-client-id',
        VITE_AWS_REGION: 'us-west-2',
      },
    })
  })

  describe('Initial State', () => {
    it('starts in loading state', async () => {
      vi.mocked(amplifyAuth.getCurrentUser).mockImplementation(
        () => new Promise(() => {}) // Never resolves
      )

      const { result } = renderHook(() => useAuth(), { wrapper })

      // Initially loading
      expect(result.current.loading).toBe(true)

      // Wait a bit to ensure it stays loading
      await new Promise(resolve => setTimeout(resolve, 10))
      expect(result.current.loading).toBe(true)
    })

    it('loads user when authenticated', async () => {
      const mockUser = {
        username: 'test@example.com',
        userId: 'user-123',
        signInDetails: { loginId: 'test@example.com' },
      }

      vi.mocked(amplifyAuth.getCurrentUser).mockResolvedValue(mockUser as any)

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.user).toEqual({
        username: 'test@example.com',
        userId: 'user-123',
        signInDetails: { loginId: 'test@example.com' },
      })
      expect(result.current.isAuthenticated).toBe(true)
    })

    it('handles no authenticated user', async () => {
      vi.mocked(amplifyAuth.getCurrentUser).mockRejectedValue(new Error('Not authenticated'))

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.user).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
    })
  })

  describe('Sign In', () => {
    it('signs in successfully', async () => {
      const mockUser = {
        username: 'test@example.com',
        userId: 'user-123',
      }

      // First call (initial check) - not authenticated
      vi.mocked(amplifyAuth.getCurrentUser)
        .mockRejectedValueOnce(new Error('Not authenticated'))
        // After sign in, getCurrentUser should return the user
        .mockResolvedValueOnce(mockUser as any)

      vi.mocked(amplifyAuth.signIn).mockResolvedValue({} as any)

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      await act(async () => {
        await result.current.signIn('test@example.com', 'password123')
      })

      expect(amplifyAuth.signIn).toHaveBeenCalledWith({
        username: 'test@example.com',
        password: 'password123',
      })

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true)
      })
    })

    it('handles sign in errors', async () => {
      vi.mocked(amplifyAuth.getCurrentUser).mockRejectedValue(new Error('Not authenticated'))
      vi.mocked(amplifyAuth.signIn).mockRejectedValue(new Error('Invalid credentials'))

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      await expect(result.current.signIn('test@example.com', 'wrongpassword')).rejects.toThrow(
        'Invalid credentials'
      )
    })
  })

  describe('Sign Up', () => {
    it('signs up successfully', async () => {
      vi.mocked(amplifyAuth.getCurrentUser).mockRejectedValue(new Error('Not authenticated'))
      vi.mocked(amplifyAuth.signUp).mockResolvedValue({
        userId: 'new-user-123',
      } as any)

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      let signUpResult: any
      await act(async () => {
        signUpResult = await result.current.signUp(
          'newuser@example.com',
          'password123',
          'newuser@example.com',
          'New User'
        )
      })

      expect(amplifyAuth.signUp).toHaveBeenCalledWith({
        username: 'newuser@example.com',
        password: 'password123',
        options: {
          userAttributes: {
            email: 'newuser@example.com',
            name: 'New User',
          },
          autoSignIn: {
            enabled: true,
          },
        },
      })
      expect(signUpResult.userId).toBe('new-user-123')
    })
  })

  describe('Confirm Sign Up', () => {
    it('confirms sign up successfully', async () => {
      vi.mocked(amplifyAuth.getCurrentUser).mockRejectedValue(new Error('Not authenticated'))
      vi.mocked(amplifyAuth.confirmSignUp).mockResolvedValue(undefined)

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      await act(async () => {
        await result.current.confirmSignUp('test@example.com', '123456')
      })

      expect(amplifyAuth.confirmSignUp).toHaveBeenCalledWith({
        username: 'test@example.com',
        confirmationCode: '123456',
      })
    })
  })

  describe('Sign Out', () => {
    it('signs out successfully', async () => {
      const mockUser = {
        username: 'test@example.com',
        userId: 'user-123',
      }

      vi.mocked(amplifyAuth.getCurrentUser).mockResolvedValue(mockUser as any)
      vi.mocked(amplifyAuth.signOut).mockResolvedValue(undefined)

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true)
      })

      await act(async () => {
        await result.current.signOut()
      })

      expect(amplifyAuth.signOut).toHaveBeenCalled()
      expect(result.current.user).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
    })
  })
})
