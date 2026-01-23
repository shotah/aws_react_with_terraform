# Contributing Guide

Thank you for contributing! This guide will help you get started quickly.

---

## 🚀 Quick Start

```bash
# 1. Fork and clone
git clone https://github.com/YOUR_USERNAME/aws_react_with_terraform.git
cd aws_react_with_terraform

# 2. Install dependencies
make install

# 3. Create a branch
git checkout -b feature/your-feature-name

# 4. Start developing
make dev
```

---

## 💻 Development Workflow

### Before You Commit

**Pre-commit hooks run automatically**, but you can also run these manually:

```bash
make validate    # Runs: lint + format + type-check + test
```

### Code Standards

- Use **TypeScript** for all code
- Follow **ESLint** rules (auto-fixed on commit)
- Use **Prettier** for formatting (auto-formatted on commit)
- Write **tests** for new features

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(component): add new button component
fix(api): resolve data fetching issue
docs(readme): update installation steps
test(utils): add tests for formatDate
```

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

---

## 🔄 Pull Request Process

1. **Keep PRs focused** - One feature/fix per PR
2. **Update tests** - Add/update tests for your changes
3. **Run checks** - Ensure `make validate` passes
4. **Update docs** - Update README/docs if needed
5. **Add description** - Clearly explain what and why

### PR Template

```markdown
## Changes

- Added X feature
- Fixed Y bug

## Testing

- Added tests for X
- Verified Y manually

## Screenshots (if applicable)

[Add screenshots for UI changes]
```

---

## 🧪 Testing

```bash
# Run tests
make test

# Watch mode while developing
make test-watch

# Check coverage
make test-coverage
```

See [DEVELOPMENT.md](DEVELOPMENT.md#testing) for detailed testing guide.

---

## 📝 Code Style

### React Components

```tsx
// Good: Functional component with TypeScript
interface ButtonProps {
  label: string
  onClick: () => void
}

export function Button({ label, onClick }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>
}
```

### File Naming

- Components: `PascalCase.tsx` (e.g., `UserProfile.tsx`)
- Utilities: `camelCase.ts` (e.g., `formatDate.ts`)
- Tests: `*.test.tsx` (e.g., `Button.test.tsx`)

### Keep Files Small

Split large files into smaller, focused modules. See [user rules](#) - we prefer many well-named files.

---

## 🏗️ Project Structure

```
src/
├── test/              # Tests (excluded from build)
├── App.tsx            # Main app component
├── main.tsx           # Entry point
└── assets/            # Images, fonts, etc.
```

---

## 📚 Resources

- [DEVELOPMENT.md](DEVELOPMENT.md) - Complete development guide
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Command cheat sheet
- [src/test/README.md](../src/test/README.md) - Testing documentation

---

## 🐛 Reporting Issues

### Before Opening an Issue

- Search existing issues
- Check if it's reproducible
- Collect error messages/logs

### Issue Template

```markdown
**Description**: Clear description of the issue

**Steps to Reproduce**:

1. Step one
2. Step two

**Expected**: What should happen
**Actual**: What actually happens

**Environment**:

- OS: macOS/Windows/Linux
- Node version: X.X.X
- Browser: Chrome/Safari/etc.
```

---

## 💡 Feature Requests

1. Check if it already exists or has been suggested
2. Describe the use case clearly
3. Explain why it would benefit the project
4. Consider offering to implement it

---

## ❓ Questions

- Check [DEVELOPMENT.md](DEVELOPMENT.md) for development questions
- Open a [GitHub Discussion](https://github.com/shotah/aws_react_with_terraform/discussions) for general questions
- Open an issue for bugs only

---

## 🙏 Thank You!

Your contributions make this project better. We appreciate your time and effort!
