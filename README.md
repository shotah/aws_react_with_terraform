# React Frontend on AWS (CloudFormation + Vite + GitHub Actions)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)

This project is a **React + TypeScript** single-page application (SPA) built with **Vite**, deployed to **AWS S3 + CloudFront**, and managed with **CloudFormation** and a **Makefile**.

---

## 🚀 Overview

**Tech Stack:**

- ⚛️ React 19 + TypeScript + Vite (frontend)
- 🧪 Vitest + React Testing Library (testing)
- 🔐 AWS Cognito for authentication
- ☁️ AWS S3 for hosting
- 🌎 AWS CloudFront for CDN
- 🛡️ AWS WAF for IP restrictions (optional)
- ☁️ CloudFormation for infrastructure-as-code
- 🧰 Makefile for local automation
- 🎣 Husky + lint-staged (pre-commit hooks)
- 🤖 GitHub Actions for CI/CD

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph "User Browser"
        UI[React App<br/>Vite + TypeScript]
    end

    subgraph "AWS CloudFront CDN"
        CF[CloudFront Distribution]
        WAF[AWS WAF<br/>IP Restrictions]
        CF --> WAF
    end

    subgraph "AWS Storage"
        S3[S3 Bucket<br/>Static Files]
        OAI[Origin Access Identity]
    end

    subgraph "AWS Cognito"
        UP[User Pool]
        UPC[User Pool Client]
    end

    subgraph "Backend APIs"
        API[Python Lambda APIs<br/>SAM CLI]
        AGW[API Gateway]
    end

    UI -->|HTTPS| CF
    WAF -->|Allowed IPs| CF
    CF -->|OAI| S3
    CF -.->|OAI| OAI
    OAI --> S3

    UI -->|Authenticate| UP
    UP -->|Tokens| UI
    UI -->|API Calls<br/>with JWT| AGW
    AGW --> API

    style UI fill:#61dafb
    style CF fill:#ff9900
    style S3 fill:#569a31
    style UP fill:#ff9900
    style API fill:#3776ab
```

---

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** 18+ and npm
- **AWS CLI** [installed](https://aws.amazon.com/cli/) and configured (`aws configure`)
- **Make** (pre-installed on macOS/Linux; use WSL or Git Bash on Windows)
- An **AWS account** with appropriate permissions (S3, CloudFront, Cognito, WAF, IAM, CloudFormation)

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

> **💡 Development Mode**: If Cognito is not configured, the app will automatically bypass authentication in development mode. You'll see a warning banner indicating dev mode. This **never works in production builds**.

---

## ☁️ Infrastructure Setup

CloudFormation template is located at `template.yaml` (following SAM CLI pattern).  
It creates:

- **S3 bucket** for static file hosting
- **CloudFront distribution** for content delivery
- **CloudFront Origin Access Identity** for secure S3 access
- **Cognito User Pool** for authentication
- **Cognito User Pool Client** for web app
- **AWS WAF** (optional) for IP-based access restrictions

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

### Validate and Deploy Infrastructure

```bash
make validate-cfn  # Validate CloudFormation template
make plan         # Review what will be created
make apply        # Create AWS resources
```

After deployment, CloudFormation will output:

- **S3 bucket name**
- **CloudFront domain** (your site URL)
- **Cognito User Pool ID** (for authentication)
- **Cognito User Pool Client ID** (for authentication)
- **AWS Region** (for configuration)

Add the Cognito values to your `.env` file (see Configuration section below).

---

## 🧰 Makefile Commands

Run `make help` or just `make` to see all available commands.

### Quick Reference

| Command             | Description                                  |
| ------------------- | -------------------------------------------- |
| `make help`         | Show all available commands                  |
| `make install`      | Install npm dependencies                     |
| `make dev`          | Start development server                     |
| `make test`         | Run all tests                                |
| `make lint`         | Run ESLint                                   |
| `make validate`     | Run all checks (lint + format + type + test) |
| `make build`        | Build the React app for production           |
| `make validate-cfn` | Validate CloudFormation template             |
| `make plan`         | Show what will be created/updated            |
| `make apply`        | Deploy CloudFormation stack and show outputs |
| `make deploy`       | Build and deploy to AWS                      |
| `make destroy`      | Remove infrastructure                        |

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
├── src/                      # React source code
│   ├── components/          # React components (Login, SignUp)
│   ├── contexts/            # React contexts (AuthContext)
│   └── config/              # Configuration (Amplify)
├── public/                  # Static assets
├── dist/                    # Build output
├── template.yaml            # CloudFormation template (SAM CLI pattern)
├── Makefile                 # Build & deploy automation
├── .github/workflows/       # CI/CD configuration
└── docs/                    # Documentation
    ├── DEVELOPMENT.md       # Full development & deployment guide
    ├── QUICK_REFERENCE.md   # Command cheat sheet
    └── ...                  # Other documentation files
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

Default: `us-west-2` (configurable in Makefile or `.env` file)

### S3 Bucket Naming

Your bucket name must be globally unique. Update `BUCKET_NAME` in the Makefile before deploying.

### Authentication (Cognito)

After deploying infrastructure (`make apply`), get your Cognito configuration:

```bash
make outputs
```

Add these values to your `.env` file:

```bash
VITE_COGNITO_USER_POOL_ID=your-pool-id
VITE_COGNITO_USER_POOL_CLIENT_ID=your-client-id
VITE_AWS_REGION=us-west-2
```

**Development Mode**: If you leave Cognito config empty, the app will automatically bypass authentication in development mode only. This allows you to develop locally without setting up Cognito first.

### Access Restrictions (Optional)

For internal apps, you can restrict access by IP/subnet ranges:

```bash
# In .env file:
ALLOWED_IP_RANGES=10.0.0.0/8,172.16.0.0/12,192.168.0.0/16
```

Or deploy with IP restrictions:

```bash
make apply ALLOWED_IP_RANGES="10.0.0.0/8,172.16.0.0/12"
```

This creates AWS WAF rules that block all IPs not in the whitelist.

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant ReactApp
    participant Amplify
    participant Cognito
    participant API as Python Lambda APIs

    Note over User,API: Sign Up Flow
    User->>ReactApp: Enter email/password
    ReactApp->>Amplify: signUp(email, password)
    Amplify->>Cognito: Create user
    Cognito-->>Amplify: User created (needs confirmation)
    Amplify-->>ReactApp: Confirmation required
    ReactApp->>User: Show confirmation code input
    User->>ReactApp: Enter confirmation code
    ReactApp->>Amplify: confirmSignUp(code)
    Amplify->>Cognito: Verify code
    Cognito-->>Amplify: User confirmed
    Amplify-->>ReactApp: Auto-sign in
    ReactApp->>User: Show authenticated app

    Note over User,API: Sign In Flow
    User->>ReactApp: Enter email/password
    ReactApp->>Amplify: signIn(email, password)
    Amplify->>Cognito: Authenticate
    Cognito-->>Amplify: JWT Tokens (ID, Access, Refresh)
    Amplify-->>ReactApp: User authenticated
    ReactApp->>User: Show authenticated app

    Note over User,API: API Call Flow
    User->>ReactApp: Trigger API action
    ReactApp->>Amplify: fetchAuthSession()
    Amplify->>Cognito: Get current tokens
    Cognito-->>Amplify: JWT Tokens
    Amplify-->>ReactApp: Session with tokens
    ReactApp->>API: HTTP Request<br/>Authorization: Bearer <JWT>
    API->>Cognito: Validate JWT token
    Cognito-->>API: Token valid
    API->>API: Process request
    API-->>ReactApp: Response
    ReactApp->>User: Update UI
```

### Getting Your CloudFront URL

After running `make apply`, get your site URL:

```bash
make outputs
```

Or use AWS CLI:

```bash
aws cloudformation describe-stacks --stack-name react-frontend-stack --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontURL`].OutputValue' --output text
```

Visit the URL shown to see your deployed site.

### Website to API Communication

```mermaid
sequenceDiagram
    participant User
    participant ReactApp
    participant Amplify
    participant Cognito
    participant API as Python Lambda API
    participant DynamoDB as AWS Services

    Note over User,DynamoDB: Authenticated API Request Flow

    User->>ReactApp: User action (e.g., fetch data)
    ReactApp->>Amplify: fetchAuthSession()
    Amplify->>Cognito: Get current user session
    Cognito-->>Amplify: JWT Tokens (ID, Access)
    Amplify-->>ReactApp: Auth session with tokens

    ReactApp->>API: GET/POST Request<br/>Headers:<br/>Authorization: Bearer <AccessToken><br/>Content-Type: application/json
    API->>Cognito: Verify JWT token
    Cognito-->>API: Token valid + User claims

    alt Token Valid
        API->>DynamoDB: Query/Update data
        DynamoDB-->>API: Data response
        API-->>ReactApp: 200 OK + JSON data
        ReactApp->>User: Update UI with data
    else Token Invalid/Expired
        API-->>ReactApp: 401 Unauthorized
        ReactApp->>Amplify: Refresh token
        Amplify->>Cognito: Refresh access token
        Cognito-->>Amplify: New access token
        Amplify-->>ReactApp: Updated session
        ReactApp->>API: Retry request with new token
        API->>Cognito: Verify new token
        Cognito-->>API: Token valid
        API->>DynamoDB: Query/Update data
        DynamoDB-->>API: Data response
        API-->>ReactApp: 200 OK + JSON data
        ReactApp->>User: Update UI with data
    end

    Note over User,DynamoDB: Token Refresh (Automatic)
    ReactApp->>Amplify: Token expired, auto-refresh
    Amplify->>Cognito: Refresh access token
    Cognito-->>Amplify: New access token
    Amplify-->>ReactApp: Updated session
```

---

## 🐛 Troubleshooting

| Problem                            | Solution                                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **CloudFront showing old content** | Run `make deploy` to invalidate cache, or manually: `aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"` |
| **S3 bucket name already taken**   | Change `BUCKET_NAME` in Makefile to a unique name                                                                               |
| **Permission denied errors**       | Verify AWS CLI is configured: `aws sts get-caller-identity`                                                                     |
| **Stack update fails**             | Check stack events: `aws cloudformation describe-stack-events --stack-name react-frontend-stack`                                |
| **Build fails**                    | Run `npm ci` to ensure clean dependencies                                                                                       |
| **Can't login in dev mode**        | Leave Cognito config empty in `.env` for dev bypass, or configure Cognito after `make apply`                                    |
| **Authentication errors**          | Verify Cognito values in `.env` match `make outputs`, restart dev server                                                        |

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
- [AWS Amplify](https://aws.amazon.com/amplify/) - Authentication & AWS integration
- [AWS Cognito](https://aws.amazon.com/cognito/) - User authentication
- [AWS CloudFormation](https://aws.amazon.com/cloudformation/) - Infrastructure as code
- [AWS](https://aws.amazon.com/) - Cloud hosting

---

## 📚 Additional Resources

- [📖 docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) - Complete development guide
- [🤝 docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) - How to contribute
- [🔒 docs/SECURITY.md](docs/SECURITY.md) - Security policy
- [⚡ docs/QUICK_REFERENCE.md](docs/QUICK_REFERENCE.md) - Command cheat sheet
- [🧪 src/test/README.md](src/test/README.md) - Testing guide
- [☁️ template.yaml](template.yaml) - CloudFormation infrastructure template
- [📝 docs/CHANGELOG.md](docs/CHANGELOG.md) - Version history

---

## 🤝 Contributing

Contributions are welcome! Please read [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

---

## 🔒 Security

For security concerns, please review our [Security Policy](docs/SECURITY.md) and report vulnerabilities responsibly.
