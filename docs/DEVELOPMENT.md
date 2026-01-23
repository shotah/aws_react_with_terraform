# Development Guide

Complete guide for developing, testing, building, and deploying this React + AWS application.

---

## 📋 Table of Contents

- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Makefile Commands](#️-makefile-commands)
- [Testing](#-testing)
- [Code Quality](#-code-quality)
- [Build & Deploy](#-build--deploy)
- [Pre-commit Hooks](#-pre-commit-hooks)
- [Infrastructure](#️-infrastructure-terraform)
- [Troubleshooting](#-troubleshooting)

---

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **AWS CLI** [installed](https://aws.amazon.com/cli/) and configured (`aws configure`)
- **Terraform** 1.0+ ([download](https://www.terraform.io/downloads))
- **Make** (pre-installed on macOS/Linux; use WSL or Git Bash on Windows)
- **Git** for version control

---

## 🚀 Quick Start

```bash
# 1. Clone and install
git clone https://github.com/shotah/aws_react_with_terraform.git
cd aws_react_with_terraform
make install

# 2. Setup environment
make setup-env
# Edit .env with your unique bucket name

# 3. Start developing
make dev
```

---

## 🛠️ Makefile Commands

Run `make help` to see all available commands. Here are the most common:

### Development

```bash
make dev              # Start dev server with hot reload
make install          # Install npm dependencies
```

### Testing

```bash
make test             # Run all tests
make test-watch       # Run tests in watch mode
make test-ui          # Visual test runner (http://localhost:51204)
make test-coverage    # Generate coverage report
```

### Code Quality

```bash
make lint             # Run ESLint
make lint-fix         # Auto-fix linting issues
make format           # Format code with Prettier
make type-check       # TypeScript type checking
make validate         # Run ALL checks (recommended before commit)
```

### Build & Preview

```bash
make build            # Build for production
make preview          # Preview production build locally
make clean            # Remove build artifacts
```

### Infrastructure (Terraform)

```bash
make init             # Initialize Terraform
make plan             # Show planned changes
make apply            # Deploy infrastructure
make outputs          # Show deployment info
make destroy          # Remove all infrastructure
```

### Deployment

```bash
make deploy           # Build and deploy to AWS
make deploy-only      # Deploy without rebuilding
make invalidate       # Clear CloudFront cache
```

### Utility

```bash
make setup-env        # Create .env from example
make check-env        # Verify environment variables
make check-aws        # Verify AWS credentials
```

---

## 🧪 Testing

This project uses **Vitest** + **React Testing Library**.

### Running Tests

```bash
# Run once
npm test

# Watch mode (re-runs on change)
npm run test:watch

# Visual UI mode
npm run test:ui

# Generate coverage
npm run test:coverage
```

### Test Structure

Tests are located in `src/test/`:

```
src/test/
├── setup.ts          # Global test configuration
├── App.test.tsx      # Component tests
└── README.md         # Detailed testing guide
```

**Note:** Tests are excluded from production builds via `tsconfig.app.json`.

### Writing Tests

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

describe('MyComponent', () => {
  it('handles user interaction', async () => {
    const user = userEvent.setup()
    render(<MyComponent />)

    await user.click(screen.getByRole('button'))

    expect(screen.getByText(/success/i)).toBeInTheDocument()
  })
})
```

See [src/test/README.md](src/test/README.md) for comprehensive testing documentation.

---

## 🎨 Code Quality

### ESLint

```bash
npm run lint          # Check for issues
npm run lint:fix      # Auto-fix issues
```

Config: `eslint.config.js`

### Prettier

```bash
npm run format        # Format all files
npm run format:check  # Check formatting
```

Config: `.prettierrc`

### TypeScript

```bash
npm run type-check    # Type check without building
```

Config: `tsconfig.json`, `tsconfig.app.json`

### Run Everything

```bash
make validate         # Runs: lint + format-check + type-check + test
```

---

## 🏗️ Build & Deploy

### Local Build

```bash
# Build for production
npm run build

# Preview locally
npm run preview
# Opens http://localhost:4173
```

Build output goes to `dist/` directory.

### Production Deployment

```bash
# Full deployment (recommended)
make deploy

# Or step by step:
make build            # Build React app
make deploy-only      # Upload to S3 + invalidate cache
```

### Environment Configuration

Create `.env` from `.env.example`:

```bash
make setup-env
```

Required variables:

- `BUCKET_NAME` - Your unique S3 bucket name
- `REGION` - AWS region (default: us-west-2)
- `CLOUDFRONT_DISTRIBUTION_ID` - Auto-detected from Terraform

---

## 🎣 Pre-commit Hooks

This project uses **Husky** + **lint-staged** for automatic code quality checks.

### What Runs Automatically

**On Every Commit:**

- ✨ Prettier formats staged files
- 🔍 ESLint fixes staged files

**Before Every Push:**

- 🔎 TypeScript type check
- 🧪 Full test suite

### Manual Control

```bash
# Skip hooks (emergency only!)
git commit --no-verify -m "emergency fix"
git push --no-verify
```

### Reinstall Hooks

```bash
npm run prepare
```

---

## ☁️ Infrastructure (Terraform)

Infrastructure is managed with Terraform in the `terraform/` directory.

### What Gets Created

- S3 bucket (with blocked public access)
- CloudFront distribution
- CloudFront Origin Access Identity (OAI)
- S3 bucket policy (OAI access only)

### Terraform Workflow

```bash
# Initialize (first time only)
make init

# Preview changes
make plan

# Apply changes
make apply

# View outputs
make outputs

# Destroy everything
make destroy
```

### Configuration

Variables are in `terraform/variables.tf`:

- `region` - AWS region (default: us-west-2)
- `bucket_name` - S3 bucket name (required, must be globally unique)

Pass via Makefile or `.env`:

```bash
# Via Makefile
make apply BUCKET_NAME=my-unique-bucket

# Via .env
BUCKET_NAME=my-unique-bucket
make apply
```

See [template.yaml](../template.yaml) for detailed infrastructure configuration.

---

## 🐛 Troubleshooting

### Build Fails

```bash
make clean
make install
make build
```

### Tests Fail

```bash
# Clear coverage and rebuild
rm -rf coverage
npm run test:coverage
```

### AWS Deployment Issues

```bash
# Check AWS credentials
make check-aws
aws sts get-caller-identity

# Check environment variables
make check-env

# Verify infrastructure
make outputs
```

### CloudFront Shows Old Content

```bash
# Invalidate cache
make invalidate

# Or manually
aws cloudfront create-invalidation \
  --distribution-id YOUR_ID \
  --paths "/*"
```

### Terraform State Locked

```bash
cd terraform
terraform force-unlock LOCK_ID
```

### Pre-commit Hooks Not Working

```bash
npm run prepare
```

---

## 📚 Additional Resources

- [src/test/README.md](../src/test/README.md) - Testing guide
- [template.yaml](../template.yaml) - CloudFormation infrastructure template
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Command cheat sheet

---

## 🧾 License

This project is licensed under the Apache License 2.0. See `LICENSE` for details.
