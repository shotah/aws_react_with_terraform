import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
    env: {
      // Set test environment variables to disable dev bypass
      VITE_COGNITO_USER_POOL_ID: 'test-pool-id',
      VITE_COGNITO_USER_POOL_CLIENT_ID: 'test-client-id',
      VITE_AWS_REGION: 'us-west-2',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/test/', '**/*.config.ts', '**/*.config.js', 'dist/'],
    },
  },
})
