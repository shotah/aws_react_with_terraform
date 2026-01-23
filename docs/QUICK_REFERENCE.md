# Quick Reference Guide

A cheat sheet for common tasks in this project.

---

## 🚀 Local Development

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage

# Run linter
npm run lint

# Lint and auto-fix
npm run lint:fix

# Format code
npm run format

# Check formatting
npm run format:check

# Type check
npm run type-check
```

---

## ☁️ AWS Deployment

```bash
# Show all available commands
make help

# First time setup
make install         # Install npm dependencies
make setup-env       # Create .env file

# Validate CloudFormation template
make validate-cfn

# Preview changes
make plan

# Deploy infrastructure
make apply

# See deployment info
make outputs

# Deploy code (includes build)
make deploy

# Deploy without rebuilding
make deploy-only

# Just invalidate CloudFront cache
make invalidate

# Clean up everything
make destroy
```

---

## 📦 Common Commands

### Install Dependencies

```bash
npm ci
```

### Update Dependencies

```bash
npm update
npm audit fix
```

### Clean Build

```bash
make clean
npm ci
npm run build
```

---

## 🔧 CloudFormation Commands

### Using AWS CLI:

```bash
# Validate template
aws cloudformation validate-template --template-body file://template.yaml

# Create stack
aws cloudformation create-stack \
  --stack-name react-frontend-stack \
  --template-body file://template.yaml \
  --parameters ParameterKey=BucketName,ParameterValue=myapp-frontend-prod

# Update stack
aws cloudformation update-stack \
  --stack-name react-frontend-stack \
  --template-body file://template.yaml \
  --parameters ParameterKey=BucketName,ParameterValue=myapp-frontend-prod

# Show outputs
aws cloudformation describe-stacks \
  --stack-name react-frontend-stack \
  --query 'Stacks[0].Outputs'

# Delete stack
aws cloudformation delete-stack --stack-name react-frontend-stack
```

---

## 🌐 AWS CLI Commands

### S3

```bash
# List files in bucket
aws s3 ls s3://YOUR-BUCKET-NAME

# Sync local files to S3
aws s3 sync dist/ s3://YOUR-BUCKET-NAME --delete

# Remove all files
aws s3 rm s3://YOUR-BUCKET-NAME --recursive
```

### CloudFront

```bash
# Invalidate cache
aws cloudfront create-invalidation \
  --distribution-id YOUR-DIST-ID \
  --paths "/*"

# List distributions
aws cloudfront list-distributions

# Get distribution config
aws cloudfront get-distribution --id YOUR-DIST-ID
```

---

## 🐛 Troubleshooting

### Clear everything and start fresh

```bash
make clean
rm -rf node_modules package-lock.json
npm install
npm run build
```

### CloudFormation stack issues

```bash
# Check stack status
aws cloudformation describe-stacks --stack-name react-frontend-stack

# View stack events (for debugging)
aws cloudformation describe-stack-events --stack-name react-frontend-stack

# If stack is stuck, you may need to delete and recreate
# (use with caution - this will destroy resources!)
```

### AWS credentials not working

```bash
# Verify credentials
aws sts get-caller-identity

# Reconfigure
aws configure
```

---

## 📁 Project Structure

```
.
├── src/                      # React source code
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # Entry point
│   └── assets/              # Images, fonts, etc.
├── public/                  # Static assets (copied as-is)
├── dist/                    # Build output (gitignored)
├── template.yaml            # CloudFormation template (SAM CLI pattern)
├── .github/                 # GitHub Actions & templates
│   └── workflows/
│       └── deploy.yml      # CI/CD pipeline
├── Makefile                 # Build automation
├── package.json             # Dependencies & scripts
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript config
└── eslint.config.js        # Linting rules
```

---

## 🔑 Environment Variables

### Setup (One-time)

```bash
# Copy the example file
cp .env.example .env

# Edit .env with your values
```

### For Makefile & AWS

```bash
BUCKET_NAME=your-unique-bucket-name
STACK_NAME=react-frontend-stack
REGION=us-west-2
CLOUDFRONT_DISTRIBUTION_ID=E1234567890ABC
```

### For Vite (React App)

```bash
VITE_API_URL=https://api.example.com
VITE_ENV=production
VITE_DEBUG=false
```

Access in code:

```typescript
const apiUrl = import.meta.env.VITE_API_URL
```

### For GitHub Actions (Repository Secrets)

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION`
- `S3_BUCKET`
- `CLOUDFRONT_DISTRIBUTION_ID`

---

## 📊 Useful Outputs

### After `make apply`:

```bash
S3 Bucket: myapp-frontend-prod
CloudFront Domain: d111111abcdef8.cloudfront.net
CloudFront Distribution ID: E1234567890ABC
Your site is available at: https://d111111abcdef8.cloudfront.net
```

### After `make deploy`:

```bash
Deploying to S3 bucket: myapp-frontend-prod
Invalidating CloudFront cache (Distribution ID: E1234567890ABC)
```

---

## 🎯 Pre-Deployment Checklist

- [ ] Created `.env` file from `.env.example`
- [ ] Set unique `BUCKET_NAME` and `STACK_NAME` in `.env` or Makefile
- [ ] All tests pass
- [ ] Linter has no errors (`npm run lint`)
- [ ] Build succeeds (`npm run build`)
- [ ] CloudFormation template validated (`make validate-cfn`)
- [ ] Plan reviewed (`make plan`)
- [ ] AWS credentials configured (`aws configure`)
- [ ] GitHub secrets configured (for CI/CD)

---

## 📚 Documentation Index

- [README.md](../README.md) - Project overview
- [DEVELOPMENT.md](DEVELOPMENT.md) - Development guide
- [CONTRIBUTING.md](CONTRIBUTING.md) - How to contribute
- [SECURITY.md](SECURITY.md) - Security policy
- [CHANGELOG.md](CHANGELOG.md) - Version history
- [template.yaml](../template.yaml) - CloudFormation infrastructure template

---

## 🆘 Getting Help

1. Check the [Troubleshooting](#-troubleshooting) section above
2. Review the [DEVELOPMENT.md](DEVELOPMENT.md) guide
3. Search existing [GitHub Issues](https://github.com/shotah/aws_react_with_terraform/issues)
4. Create a new issue using the templates

---

**Pro Tip**: Bookmark this page for quick access! 🔖
