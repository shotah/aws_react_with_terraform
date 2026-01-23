# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Initial project setup with React 19 + TypeScript + Vite
- Terraform configuration for AWS S3 + CloudFront deployment
- GitHub Actions workflow for CI/CD
- Comprehensive documentation (README, DEVELOPMENT, CONTRIBUTING, SECURITY)
- Makefile for local automation with `.env` support
- ESLint and Prettier configuration
- VS Code workspace settings
- Issue and PR templates
- **Unit testing with Vitest + React Testing Library**
- **Pre-commit hooks with Husky + lint-staged**
- Test coverage reporting
- Visual test UI (`npm run test:ui`)

### Infrastructure

- S3 bucket with blocked public access
- CloudFront distribution with OAI
- Automatic HTTPS enforcement
- SPA routing support (404/403 redirects to index.html)
- Automatic CloudFront distribution ID retrieval

### Testing

- 8 comprehensive tests for App component
- Vitest configuration with jsdom environment
- React Testing Library setup
- Test coverage tracking with v8
- Watch mode and UI mode support

### Pre-commit Hooks

- Auto-format with Prettier on every commit
- Auto-fix with ESLint on every commit
- Type checking before every push
- Full test suite runs before every push

### Documentation

- **README.md** - Project overview and quick start
- **DEVELOPMENT.md** - Complete development guide (testing, building, deploying, hooks, makefile)
- **CONTRIBUTING.md** - Simplified contribution guide
- **SECURITY.md** - Security policy and best practices
- **QUICK_REFERENCE.md** - Command cheat sheet
- **CHANGELOG.md** - Version history
- **template.yaml** - CloudFormation infrastructure template
- **src/test/README.md** - Testing documentation
- **.env.example** - Environment variable template

---

## Release History

<!-- Future releases will be documented here -->

<!-- Example format:
## [1.0.0] - 2024-01-15
### Added
- Feature X
- Feature Y

### Changed
- Updated dependency Z

### Fixed
- Bug in component A

### Removed
- Deprecated feature B
-->
