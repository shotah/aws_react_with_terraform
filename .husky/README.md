# Git Hooks Documentation

This directory contains Git hooks managed by [Husky](https://typicode.github.io/husky/).

## 🎣 Active Hooks

### `pre-commit`

**Runs before every commit**

- ✨ Auto-formats code with Prettier
- 🔍 Lints and auto-fixes with ESLint
- ⚡ Only runs on staged files (via lint-staged)

**What gets checked:**

- TypeScript/TSX files: Prettier + ESLint
- CSS/JSON/Markdown: Prettier

### `pre-push`

**Runs before pushing to remote**

- 🔎 Type checks all TypeScript files
- 🧪 Runs tests (when added)

**Purpose:** Catch issues before they reach CI/CD

### `commit-msg`

**Validates commit messages (currently disabled)**

Uncomment to enforce [Conventional Commits](https://www.conventionalcommits.org/):

- `feat: add new feature`
- `fix: resolve bug`
- `docs: update README`

## 📝 Configuration

### lint-staged

Configured in `package.json`:

```json
"lint-staged": {
  "*.{ts,tsx}": ["prettier --write", "eslint --fix"],
  "*.{css,md,json}": ["prettier --write"]
}
```

## 🔧 Manual Commands

Run the same checks manually:

```bash
# Format all files
npm run format

# Check formatting
npm run format:check

# Lint code
npm run lint

# Lint and auto-fix
npm run lint:fix

# Type check
npm run type-check

# Run tests
npm test
```

## 🚫 Bypassing Hooks

**Not recommended**, but sometimes necessary:

```bash
# Skip pre-commit hook
git commit --no-verify -m "emergency fix"

# Skip pre-push hook
git push --no-verify
```

## ➕ Adding More Hooks

Create a new file in `.husky/`:

```bash
npx husky add .husky/pre-rebase "npm run type-check"
```

## 🔄 Reinstalling Hooks

If hooks aren't working:

```bash
npm run prepare
```

Or manually:

```bash
npx husky install
```

## 📚 Learn More

- [Husky Documentation](https://typicode.github.io/husky/)
- [lint-staged](https://github.com/okonet/lint-staged)
- [Conventional Commits](https://www.conventionalcommits.org/)
