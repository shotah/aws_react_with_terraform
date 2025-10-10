# React Frontend on AWS (Terraform + Vite + GitHub Actions)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)

This project is a **React + TypeScript** single-page application (SPA) built with **Vite**, deployed to **AWS S3 + CloudFront**, and managed with **Terraform** and a **Makefile**.

---

## 🚀 Overview

**Tech Stack:**

- ⚛️ React 19 + TypeScript + Vite (frontend)
- 🧪 Vitest + React Testing Library (testing)
- ☁️ AWS S3 for hosting
- 🌎 AWS CloudFront for CDN
- 🧱 Terraform for infrastructure-as-code
- 🧰 Makefile for local automation
- 🎣 Husky + lint-staged (pre-commit hooks)
- 🤖 GitHub Actions for CI/CD

---

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** 18+ and npm
- **AWS CLI** [installed](https://aws.amazon.com/cli/) and configured (`aws configure`)
- **Terraform** 1.0+ ([download](https://www.terraform.io/downloads))
- **Make** (pre-installed on macOS/Linux; use WSL or Git Bash on Windows)
- An **AWS account** with appropriate permissions (S3, CloudFront, IAM)

> **💰 Cost Note**: This setup uses AWS Free Tier eligible services where possible. CloudFront and S3 may incur minimal charges depending on traffic.

---

## 🧭 Quick Start

### Clone the Repository

```bash
git clone https://github.com/shotah/aws_react_with_terraform.git
cd aws_react_with_terraform
```

### Install Dependencies

```bash
npm ci
```

> **Note**: This automatically sets up Git hooks for code quality checks (Prettier, ESLint, TypeScript).

### Start Local Development

```bash
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173).

---

## ☁️ Infrastructure Setup

Terraform files are located in `/terraform`.  
They create:

- S3 bucket for static file hosting
- CloudFront distribution for content delivery
- CloudFront Origin Access Identity for secure S3 access

### Configure Your Settings

**Option 1: Using .env file (Recommended)**

```bash
# Copy the example file
cp .env.example .env

# Edit .env with your settings
# BUCKET_NAME=your-unique-bucket-name-12345
# REGION=us-west-2
```

**Option 2: Edit the Makefile directly**

```bash
# In Makefile, change:
BUCKET_NAME=myapp-frontend-prod  # Change to your unique bucket name
```

### Initialize and Deploy Infrastructure

```bash
make init
make plan   # Review what will be created
make apply  # Create AWS resources
```

After deployment, Terraform will output:

- **S3 bucket name**
- **CloudFront domain** (your site URL)

---

## 🧰 Makefile Commands

Run `make help` or just `make` to see all available commands.

### Quick Reference

| Command         | Description                                  |
| --------------- | -------------------------------------------- |
| `make help`     | Show all available commands                  |
| `make install`  | Install npm dependencies                     |
| `make dev`      | Start development server                     |
| `make test`     | Run all tests                                |
| `make lint`     | Run ESLint                                   |
| `make validate` | Run all checks (lint + format + type + test) |
| `make build`    | Build the React app for production           |
| `make init`     | Initialize Terraform                         |
| `make plan`     | Show planned Terraform changes               |
| `make apply`    | Apply Terraform changes and show outputs     |
| `make deploy`   | Build and deploy to AWS                      |
| `make destroy`  | Remove infrastructure                        |

See [Makefile](makefile) for the complete list of 25+ commands.

---

## 🤖 Deployment (GitHub Actions)

On push to `main`, the workflow `.github/workflows/deploy.yml` runs automatically to build and deploy your app.

### Required Secrets

Set the following in **GitHub → Settings → Secrets and variables → Actions**:

| Secret                       | Description                                                   |
| ---------------------------- | ------------------------------------------------------------- |
| `AWS_ACCESS_KEY_ID`          | Your AWS access key with S3/CloudFront permissions            |
| `AWS_SECRET_ACCESS_KEY`      | Your AWS secret key                                           |
| `AWS_REGION`                 | AWS region (e.g., `us-west-2`)                                |
| `S3_BUCKET`                  | Your S3 bucket name                                           |
| `CLOUDFRONT_DISTRIBUTION_ID` | CloudFront distribution ID (optional, for cache invalidation) |

> **🔒 Security Tip**: Create an IAM user with minimal permissions (S3 write, CloudFront invalidation only) for CI/CD use.

---

## 🧩 Project Structure

```
.
├── src/                  # React source code
├── public/               # Static assets
├── dist/                 # Build output
├── terraform/            # Infrastructure definitions
├── Makefile              # Build & deploy automation
├── .github/workflows/    # CI/CD configuration
└── DEVELOPMENT.md        # Full development & deployment guide
```

---

## 🧱 Local Deploy (Optional)

If you prefer to deploy manually:

```bash
make build
make deploy
```

This builds the Vite project and syncs `dist/` to S3, then invalidates CloudFront cache.

---

## 🔧 Configuration

### AWS Region

Default: `us-west-2` (configurable in `terraform/variables.tf` or Makefile)

### S3 Bucket Naming

Your bucket name must be globally unique. Update `BUCKET_NAME` in the Makefile before deploying.

### Getting Your CloudFront URL

After running `make apply`, get your site URL:

```bash
cd terraform && terraform output cloudfront_domain
```

Visit `https://<cloudfront-domain>` to see your deployed site.

---

## 🐛 Troubleshooting

| Problem                            | Solution                                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **CloudFront showing old content** | Run `make deploy` to invalidate cache, or manually: `aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"` |
| **S3 bucket name already taken**   | Change `BUCKET_NAME` in Makefile to a unique name                                                                               |
| **Permission denied errors**       | Verify AWS CLI is configured: `aws sts get-caller-identity`                                                                     |
| **Terraform state locked**         | Wait for other operations to complete, or force unlock if stuck                                                                 |
| **Build fails**                    | Run `npm ci` to ensure clean dependencies                                                                                       |

---

## 🧪 Testing

Run all tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Run tests with UI:

```bash
npm run test:ui
```

Generate coverage report:

```bash
npm run test:coverage
```

Run linter:

```bash
npm run lint
```

Preview production build locally:

```bash
npm run build
npm run preview
```

---

## 🧾 License

This project is licensed under the **Apache License 2.0**. See [LICENSE](LICENSE) for details.

---

## 🙌 Credits

Built with ❤️ using:

- [Vite](https://vitejs.dev/) - Lightning-fast build tool
- [React](https://react.dev/) - UI framework
- [Terraform](https://www.terraform.io/) - Infrastructure as code
- [AWS](https://aws.amazon.com/) - Cloud hosting

---

## 📚 Additional Resources

- [📖 DEVELOPMENT.md](DEVELOPMENT.md) - Complete development guide
- [🤝 CONTRIBUTING.md](CONTRIBUTING.md) - How to contribute
- [🔒 SECURITY.md](SECURITY.md) - Security policy
- [⚡ QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Command cheat sheet
- [🧪 src/test/README.md](src/test/README.md) - Testing guide
- [☁️ terraform/README.md](terraform/README.md) - Infrastructure docs
- [📝 CHANGELOG.md](CHANGELOG.md) - Version history

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

---

## 🔒 Security

For security concerns, please review our [Security Policy](SECURITY.md) and report vulnerabilities responsibly.
