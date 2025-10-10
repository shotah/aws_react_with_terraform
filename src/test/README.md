# Test Documentation

This directory contains all tests for the application.

## 🧪 Test Framework

We use **Vitest** + **React Testing Library** for testing:

- **Vitest**: Fast, Vite-native test framework (like Jest but better for Vite)
- **React Testing Library**: User-centric component testing
- **jsdom**: Browser environment simulation

## 📁 Structure

```
src/test/
├── setup.ts          # Test setup and global configuration
├── App.test.tsx      # Tests for App component
└── README.md         # This file
```

## 🚀 Running Tests

### Run All Tests

```bash
npm test
```

### Watch Mode (re-runs on file change)

```bash
npm run test:watch
```

### UI Mode (visual test runner)

```bash
npm run test:ui
```

Then open: http://localhost:51204/**vitest**/

### Coverage Report

```bash
npm run test:coverage
```

Generates coverage in `coverage/` directory.

## ✍️ Writing Tests

### Basic Component Test

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import MyComponent from '../MyComponent'

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />)

    // Query by role (preferred)
    const heading = screen.getByRole('heading', { name: /my component/i })
    expect(heading).toBeInTheDocument()
  })
})
```

### Testing User Interactions

```tsx
import userEvent from '@testing-library/user-event'

it('handles button click', async () => {
  const user = userEvent.setup()
  render(<MyComponent />)

  const button = screen.getByRole('button')
  await user.click(button)

  expect(screen.getByText(/clicked/i)).toBeInTheDocument()
})
```

### Testing Forms

```tsx
it('handles form submission', async () => {
  const user = userEvent.setup()
  render(<LoginForm />)

  // Type into inputs
  await user.type(screen.getByLabelText(/username/i), 'testuser')
  await user.type(screen.getByLabelText(/password/i), 'password123')

  // Submit form
  await user.click(screen.getByRole('button', { name: /submit/i }))

  // Check result
  expect(screen.getByText(/welcome/i)).toBeInTheDocument()
})
```

### Testing Async Operations

```tsx
import { waitFor } from '@testing-library/react'

it('loads data asynchronously', async () => {
  render(<DataComponent />)

  // Wait for element to appear
  await waitFor(() => {
    expect(screen.getByText(/data loaded/i)).toBeInTheDocument()
  })
})
```

### Mocking

```tsx
import { vi } from 'vitest'

it('calls API', async () => {
  // Mock fetch
  global.fetch = vi.fn(() =>
    Promise.resolve({
      json: () => Promise.resolve({ data: 'test' }),
    })
  )

  render(<MyComponent />)

  await waitFor(() => {
    expect(fetch).toHaveBeenCalledWith('/api/data')
  })
})
```

## 📚 Query Priority

Use queries in this order (most to least preferred):

1. **`getByRole`** - Best for accessibility

   ```tsx
   screen.getByRole('button', { name: /submit/i })
   ```

2. **`getByLabelText`** - Good for form fields

   ```tsx
   screen.getByLabelText(/username/i)
   ```

3. **`getByPlaceholderText`** - For inputs with placeholders

   ```tsx
   screen.getByPlaceholderText(/enter email/i)
   ```

4. **`getByText`** - For non-interactive content

   ```tsx
   screen.getByText(/welcome/i)
   ```

5. **`getByTestId`** - Last resort
   ```tsx
   screen.getByTestId('custom-element')
   ```

## 🎯 Best Practices

### ✅ Do

- Test user behavior, not implementation
- Use semantic queries (`getByRole`, `getByLabelText`)
- Test accessibility (screen readers can find elements)
- Keep tests focused and simple
- Use descriptive test names

### ❌ Don't

- Test implementation details
- Rely on CSS classes or IDs
- Test external libraries
- Make tests too complex
- Duplicate coverage

## 📊 Coverage Goals

Aim for:

- **Statements**: 80%+
- **Branches**: 75%+
- **Functions**: 80%+
- **Lines**: 80%+

**Focus on meaningful coverage**, not just numbers!

## 🔍 Debugging Tests

### See What's Rendered

```tsx
import { screen } from '@testing-library/react'

screen.debug() // Prints current DOM
```

### Filter Output

```tsx
screen.debug(screen.getByRole('button')) // Only show button
```

### Use the UI

```bash
npm run test:ui
```

Much easier to debug visually!

## 🔧 Configuration

### `vitest.config.ts`

- Global test configuration
- Environment setup (jsdom)
- Coverage settings

### `src/test/setup.ts`

- Global test utilities
- Custom matchers
- Cleanup after each test

## 📝 Example Test Patterns

### Testing Props

```tsx
it('renders with custom props', () => {
  render(<Button variant="primary">Click me</Button>)
  const button = screen.getByRole('button')
  expect(button).toHaveClass('btn-primary')
})
```

### Testing Conditional Rendering

```tsx
it('shows error when provided', () => {
  render(<Form error="Invalid input" />)
  expect(screen.getByText(/invalid input/i)).toBeInTheDocument()
})

it('does not show error when not provided', () => {
  render(<Form />)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
```

### Testing Lists

```tsx
it('renders all items', () => {
  const items = ['Apple', 'Banana', 'Orange']
  render(<ItemList items={items} />)

  items.forEach(item => {
    expect(screen.getByText(item)).toBeInTheDocument()
  })
})
```

## 🚨 Common Mistakes

### ❌ Querying Too Early

```tsx
// BAD: Element might not be rendered yet
const element = screen.getByText(/loaded/i)
```

```tsx
// GOOD: Wait for element
await waitFor(() => {
  expect(screen.getByText(/loaded/i)).toBeInTheDocument()
})
```

### ❌ Not Using userEvent

```tsx
// BAD: fireEvent doesn't simulate real user interactions
fireEvent.click(button)
```

```tsx
// GOOD: userEvent simulates real browser behavior
const user = userEvent.setup()
await user.click(button)
```

### ❌ Testing Implementation

```tsx
// BAD: Tests internal state
expect(component.state.count).toBe(1)
```

```tsx
// GOOD: Tests what user sees
expect(screen.getByText(/count: 1/i)).toBeInTheDocument()
```

## 📚 Learn More

- [Vitest Docs](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Library Queries](https://testing-library.com/docs/queries/about)
- [Common Mistakes](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

Happy Testing! 🧪
