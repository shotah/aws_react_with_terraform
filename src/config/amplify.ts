import { Amplify } from 'aws-amplify'

// Get configuration from environment variables
const cognitoConfig = {
  userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID || '',
  userPoolClientId: import.meta.env.VITE_COGNITO_USER_POOL_CLIENT_ID || '',
  region: import.meta.env.VITE_AWS_REGION || 'us-west-2',
}

// Only configure Amplify if Cognito is configured
// In dev mode without Cognito, we'll use a bypass (see AuthContext)
if (cognitoConfig.userPoolId && cognitoConfig.userPoolClientId) {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: cognitoConfig.userPoolId,
        userPoolClientId: cognitoConfig.userPoolClientId,
        loginWith: {
          email: true,
        },
      },
    },
  })
} else if (import.meta.env.DEV || import.meta.env.MODE === 'development') {
  // Development mode without Cognito - will use bypass
  console.warn('⚠️ Cognito not configured - using development bypass')
}

export default Amplify
