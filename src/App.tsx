import { useState } from 'react'
import { useAuth } from './contexts/AuthContext'
import { Login } from './components/Login'
import { SignUp } from './components/SignUp'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const { user, loading, signOut, isAuthenticated } = useAuth()
  const [showSignUp, setShowSignUp] = useState(false)
  const [count, setCount] = useState(0)

  // Development mode indicator
  const isDevMode = import.meta.env.DEV || import.meta.env.MODE === 'development'
  const hasCognitoConfig = !!(
    import.meta.env.VITE_COGNITO_USER_POOL_ID && import.meta.env.VITE_COGNITO_USER_POOL_CLIENT_ID
  )
  const isDevBypass = isDevMode && !hasCognitoConfig

  if (loading) {
    return (
      <div className="loading-container">
        <p>Loading...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return showSignUp ? (
      <SignUp onSwitchToLogin={() => setShowSignUp(false)} />
    ) : (
      <div>
        <Login />
        <div className="auth-switch">
          <p>
            Don't have an account?{' '}
            <button onClick={() => setShowSignUp(true)} className="link-button">
              Sign up
            </button>
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      {isDevBypass && (
        <div
          style={{
            background: '#fff3cd',
            border: '1px solid #ffc107',
            padding: '0.5rem',
            textAlign: 'center',
            fontSize: '0.875rem',
            color: '#856404',
          }}
        >
          ⚠️ <strong>DEV MODE:</strong> Authentication bypassed (Cognito not configured)
        </div>
      )}
      <div className="header">
        <div>
          <a href="https://vite.dev" target="_blank">
            <img src={viteLogo} className="logo" alt="Vite logo" />
          </a>
          <a href="https://react.dev" target="_blank">
            <img src={reactLogo} className="logo react" alt="React logo" />
          </a>
        </div>
        <div className="user-info">
          <span>Welcome, {user?.username || 'User'}!</span>
          <button onClick={signOut} className="sign-out-button">
            Sign Out
          </button>
        </div>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount(count => count + 1)}>count is {count}</button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">Click on the Vite and React logos to learn more</p>
    </>
  )
}

export default App
