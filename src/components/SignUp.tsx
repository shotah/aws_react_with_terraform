import { useState, type FormEvent } from 'react'
import { useAuth } from '../contexts/AuthContext'
import './SignUp.css'

interface SignUpProps {
  onSwitchToLogin?: () => void
}

export function SignUp({ onSwitchToLogin }: SignUpProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [confirmationCode, setConfirmationCode] = useState('')
  const [username, setUsername] = useState('')
  const { signUp, confirmSignUp } = useAuth()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long')
      return
    }

    setLoading(true)

    try {
      const result = await signUp(email, password, email, name)
      setUsername(result.userId || email)
      setSuccess(true)
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('An error occurred during sign up')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      await confirmSignUp(username, confirmationCode)
      setSuccess(false)
      setConfirmationCode('')
      // User will be auto-signed in after confirmation
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Invalid confirmation code')
      }
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="signup-container">
        <form onSubmit={handleConfirm} className="signup-form">
          <h2>Confirm Your Email</h2>
          <p>We've sent a confirmation code to {email}. Please enter it below.</p>
          {error && <div className="error-message">{error}</div>}
          <div className="form-group">
            <label htmlFor="confirmationCode">Confirmation Code</label>
            <input
              id="confirmationCode"
              type="text"
              value={confirmationCode}
              onChange={e => setConfirmationCode(e.target.value)}
              required
              placeholder="Enter 6-digit code"
              disabled={loading}
            />
          </div>
          <button type="submit" disabled={loading} className="submit-button">
            {loading ? 'Confirming...' : 'Confirm'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSuccess(false)
              setConfirmationCode('')
              setError(null)
            }}
            className="cancel-button"
          >
            Back to Sign Up
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="signup-container">
      <form onSubmit={handleSubmit} className="signup-form">
        <h2>Sign Up</h2>
        {error && <div className="error-message">{error}</div>}
        <div className="form-group">
          <label htmlFor="name">Name (Optional)</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            autoComplete="name"
            disabled={loading}
          />
        </div>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="email"
            disabled={loading}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            disabled={loading}
          />
          <small>Must be at least 8 characters with uppercase, lowercase, number, and symbol</small>
        </div>
        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            disabled={loading}
          />
        </div>
        <button type="submit" disabled={loading} className="submit-button">
          {loading ? 'Signing up...' : 'Sign Up'}
        </button>
        {onSwitchToLogin && (
          <div className="auth-switch">
            <p>
              Already have an account?{' '}
              <button type="button" onClick={onSwitchToLogin} className="link-button">
                Sign in
              </button>
            </p>
          </div>
        )}
      </form>
    </div>
  )
}
