# Pre-Commit Setup Guide

This project uses **Husky** + **lint-staged** for automated code quality checks before commits.

## 🎯 What Gets Checked

### On Every Commit (`pre-commit`)

✅ **Prettier** - Auto-formats your code  
✅ **ESLint** - Lints and auto-fixes issues  
✅ **Only staged files** - Fast and efficient

### Before Every Push (`pre-push`)

✅ **TypeScript** - Type checks entire codebase  
✅ **Tests** - Runs test suite (when added)

---

## 🚀 Installation (Already Done!)

The hooks are automatically installed when you run:

```bash
npm install
```

This is handled by the `prepare` script in `package.json`.

---

## 🧪 Testing the Hooks

### Test Pre-Commit Hook

```bash
# 1. Make a change to a file
echo "const test = 'hello'" >> src/test.ts

# 2. Stage it
git add src/test.ts

# 3. Try to commit
git commit -m "test: checking pre-commit hooks"

# You'll see:
# ✔ Running tasks for staged files...
# ✔ prettier --write
# ✔ eslint --fix
```

### Test Pre-Push Hook

```bash
# Try to push (will run type-check)
git push

# You'll see TypeScript checking all files
```

---

## 📝 What Each Hook Does

### Pre-Commit (`.husky/pre-commit`)

```bash
npx lint-staged
```

Runs **lint-staged** which is configured in `package.json`:

```json
"lint-staged": {
  "*.{ts,tsx}": ["prettier --write", "eslint --fix"],
  "*.{css,md,json}": ["prettier --write"]
}
```

### Pre-Push (`.husky/pre-push`)

```bash
npm run type-check
# npm test (uncomment when tests are added)
```

---

## 🔧 Configuration Files

| File                           | Purpose                               |
| ------------------------------ | ------------------------------------- |
| `.husky/pre-commit`            | Runs on every commit                  |
| `.husky/pre-push`              | Runs before push                      |
| `.husky/commit-msg`            | (Optional) Validates commit messages  |
| `package.json` → `lint-staged` | Defines what tools run on which files |
| `.prettierrc`                  | Prettier formatting rules             |
| `eslint.config.js`             | ESLint linting rules                  |

---

## 🚫 Bypassing Hooks (Emergency Only!)

Sometimes you need to commit without running hooks:

```bash
# Skip pre-commit
git commit -m "emergency fix" --no-verify

# Skip pre-push
git push --no-verify
```

⚠️ **Warning:** Only use this in emergencies. CI/CD will still catch issues!

---

## ➕ Adding Tests to Pre-Commit

When you add a testing framework (like Vitest), update `.husky/pre-push`:

```bash
# Uncomment this line:
npm test
```

Example with Vitest:

```bash
# 1. Install Vitest
npm install -D vitest @testing-library/react @testing-library/jest-dom

# 2. Add test script in package.json
"test": "vitest run"

# 3. Uncomment in .husky/pre-push
npm test
```

---

## 🎨 Customizing What Gets Checked

Edit `lint-staged` in `package.json`:

```json
"lint-staged": {
  "*.{ts,tsx}": [
    "prettier --write",
    "eslint --fix",
    "vitest related --run"  // Add this to run related tests
  ],
  "*.{css,md,json}": [
    "prettier --write"
  ],
  "*.tf": [  // Add Terraform files
    "terraform fmt"
  ]
}
```

---

## 🔍 Manual Commands

Run the same checks manually without committing:

```bash
# Format all files
npm run format

# Check if files are formatted
npm run format:check

# Lint all files
npm run lint

# Lint and auto-fix
npm run lint:fix

# Type check
npm run type-check

# Run tests
npm test
```

---

## 🐛 Troubleshooting

### Hooks not running?

```bash
# Reinstall hooks
npm run prepare

# Or manually
npx husky install
```

### Hooks running on wrong files?

Check your `.gitignore` and `lint-staged` configuration.

### Want to disable hooks temporarily?

```bash
# Set environment variable
export HUSKY=0
git commit -m "commit without hooks"

# Or use --no-verify
git commit -m "commit" --no-verify
```

---

## 📊 Comparison with Python pre-commit

| Python pre-commit            | JavaScript (Husky + lint-staged) |
| ---------------------------- | -------------------------------- |
| `.pre-commit-config.yaml`    | `package.json` → `lint-staged`   |
| `pre-commit install`         | `npm run prepare` (automatic)    |
| `pre-commit run --all-files` | `npx lint-staged`                |
| Language agnostic            | JavaScript ecosystem native      |
| External dependencies        | npm packages only                |

---

## 📚 Learn More

- [Husky Documentation](https://typicode.github.io/husky/)
- [lint-staged GitHub](https://github.com/okonet/lint-staged)
- [Prettier](https://prettier.io/)
- [ESLint](https://eslint.org/)

---

## ✅ Summary

Your commits are now protected by:

1. ✨ Auto-formatting with Prettier
2. 🔍 Linting with ESLint
3. 🔎 Type checking before push
4. 🧪 Tests (when you add them)

Happy coding! 🎉
