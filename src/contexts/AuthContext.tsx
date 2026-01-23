import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import {
  getCurrentUser,
  signIn,
  signUp,
  confirmSignUp,
  signOut,
  type SignInOutput,
  type SignUpOutput,
} from 'aws-amplify/auth'

interface User {
  username: string
  userId: string
  signInDetails?: {
    loginId?: string
  }
}

interface AuthContextType {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  signIn: (username: string, password: string) => Promise<SignInOutput>
  signUp: (
    username: string,
    password: string,
    email: string,
    name?: string
  ) => Promise<SignUpOutput>
  confirmSignUp: (username: string, confirmationCode: string) => Promise<void>
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Helper function to check if dev bypass should be enabled
// Checked at runtime to allow proper testing
const isDevBypassEnabled = () => {
  const isDevMode = import.meta.env.DEV || import.meta.env.MODE === 'development'
  const hasCognitoConfig = !!(
    import.meta.env.VITE_COGNITO_USER_POOL_ID && import.meta.env.VITE_COGNITO_USER_POOL_CLIENT_ID
  )
  return isDevMode && !hasCognitoConfig
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const checkUser = async () => {
    // Development bypass: Auto-login with mock user if Cognito not configured
    if (isDevBypassEnabled()) {
      setUser({
        username: 'dev-user@localhost',
        userId: 'dev-user-id',
        signInDetails: { loginId: 'dev-bypass' },
      })
      setLoading(false)
      return
    }

    try {
      const currentUser = await getCurrentUser()
      setUser({
        username: currentUser.username,
        userId: currentUser.userId,
        signInDetails: currentUser.signInDetails,
      })
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkUser()
  }, [])

  const handleSignIn = async (username: string, password: string) => {
    // Dev bypass: Allow any credentials
    if (isDevBypassEnabled()) {
      await checkUser()
      return {} as SignInOutput
    }
    const result = await signIn({ username, password })
    await checkUser()
    return result
  }

  const handleSignUp = async (username: string, password: string, email: string, name?: string) => {
    // Dev bypass: Auto-succeed
    if (isDevBypassEnabled()) {
      await checkUser()
      return { userId: 'dev-user-id' } as SignUpOutput
    }
    const result = await signUp({
      username: email,
      password,
      options: {
        userAttributes: {
          email,
          ...(name && { name }),
        },
        autoSignIn: {
          enabled: true,
        },
      },
    })
    return result
  }

  const handleConfirmSignUp = async (username: string, confirmationCode: string) => {
    // Dev bypass: Auto-succeed
    if (isDevBypassEnabled()) {
      await checkUser()
      return
    }
    await confirmSignUp({ username, confirmationCode })
  }

  const handleSignOut = async () => {
    // Dev bypass: Just clear user
    if (isDevBypassEnabled()) {
      setUser(null)
      return
    }
    await signOut()
    setUser(null)
  }

  const refreshUser = async () => {
    await checkUser()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        signIn: handleSignIn,
        signUp: handleSignUp,
        confirmSignUp: handleConfirmSignUp,
        signOut: handleSignOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
