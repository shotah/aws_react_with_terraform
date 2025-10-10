# Contributing Guide

Thank you for considering contributing to this project! This guide will help you get started.

---

## 🚀 Getting Started

### 1. Fork and Clone

```bash
# Fork the repository on GitHub, then clone your fork
git clone https://github.com/YOUR_USERNAME/aws_react_with_terraform.git
cd aws_react_with_terraform

# Add the upstream remote
git remote add upstream https://github.com/shotah/aws_react_with_terraform.git
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Create a Branch

```bash
git checkout -b feature/your-feature-name
```

---

## 💻 Development Workflow

### Running Locally

```bash
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173) with hot reload enabled.

### Code Quality

Before committing, ensure your code passes all checks:

```bash
# Run linter
npm run lint

# Build to check for TypeScript errors
npm run build

# Preview production build
npm run preview
```

---

## 📝 Code Standards

### TypeScript

- Use TypeScript for all new code
- Avoid using `any` types
- Export types and interfaces from component files when needed

### React

- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks

### File Organization

- Split large files into smaller, well-named components
- Group related files in directories
- Use index files for cleaner imports

### Naming Conventions

- Components: PascalCase (e.g., `UserProfile.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useAuth.ts`)
- Utilities: camelCase (e.g., `formatDate.ts`)
- Constants: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)

---

## 🧪 Testing

Currently, this project doesn't have formal tests, but when adding them:

- Write unit tests for utilities and hooks
- Write integration tests for critical user flows
- Aim for meaningful coverage, not just high percentages

---

## 📦 Commits

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) format:

```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**

```
feat(auth): add user login functionality
fix(deploy): correct CloudFront invalidation path
docs(readme): update installation instructions
chore(deps): update react to v19
```

---

## 🔄 Pull Request Process

### 1. Update Your Branch

```bash
git fetch upstream
git rebase upstream/main
```

### 2. Push Your Changes

```bash
git push origin feature/your-feature-name
```

### 3. Create Pull Request

- Go to the repository on GitHub
- Click "New Pull Request"
- Select your branch
- Fill out the PR template with:
  - Clear description of changes
  - Related issue numbers (if applicable)
  - Screenshots (for UI changes)
  - Testing notes

### 4. Code Review

- Address reviewer feedback promptly
- Keep the PR scope focused
- Ensure CI/CD checks pass

---

## 🏗️ Infrastructure Changes

If modifying Terraform configurations:

1. **Test locally first**:

   ```bash
   make plan
   ```

2. **Document changes** in the PR description

3. **Consider backwards compatibility** - avoid breaking existing deployments

4. **Update documentation** if configuration options change

---

## 🐛 Reporting Issues

### Before Opening an Issue

- Search existing issues to avoid duplicates
- Verify the issue in the latest version
- Collect relevant information

### Issue Template

```markdown
**Description:**
A clear description of the issue

**Steps to Reproduce:**

1. Step one
2. Step two
3. ...

**Expected Behavior:**
What should happen

**Actual Behavior:**
What actually happens

**Environment:**

- OS: [e.g., macOS 13.0]
- Node version: [e.g., 20.0.0]
- Browser: [e.g., Chrome 120]

**Additional Context:**
Screenshots, logs, etc.
```

---

## 💡 Feature Requests

We welcome feature suggestions! When proposing a feature:

1. Check if it already exists or has been suggested
2. Clearly describe the use case
3. Explain why it would benefit the project
4. Consider offering to implement it

---

## 📄 License

By contributing, you agree that your contributions will be licensed under the Apache License 2.0.

---

## 🙏 Thank You!

Your contributions make this project better for everyone. We appreciate your time and effort!
