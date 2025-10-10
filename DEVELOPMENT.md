# Development Guide

This document covers how to **develop**, **build**, and **deploy** the React frontend application.

---

## 🛠️ Local Development

### Prerequisites

Make sure you have:

- **Node.js** v20+
- **npm** (comes with Node)
- **AWS CLI** installed and configured (`aws configure`)
- **Terraform** installed (`terraform -v`)
- **Make** (available by default on macOS/Linux; use WSL or Git Bash on Windows)

---

### Install Dependencies

```bash
npm ci
```

---

### Run Locally

Start a local dev server with hot reload:

```bash
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173).

---

### Build for Production

Generate the optimized static build (output in `dist/`):

```bash
npm run build
```

To preview the built version locally:

```bash
npm run preview
```

---

## ☁️ Infrastructure (Terraform)

Infrastructure for hosting this app is managed with **Terraform**, located in the `/terraform` directory.  
It provisions:

- An **S3 bucket** for static hosting
- A **CloudFront distribution** for CDN delivery
- (Optional) **Route53 DNS** and **ACM certificate** for HTTPS

---

### Initialize Terraform

Run once before the first apply:

```bash
make init
```

### Preview Changes

```bash
make plan
```

### Apply Infrastructure

Create or update AWS resources:

```bash
make apply
```

### Destroy Infrastructure

Tear everything down (use with caution):

```bash
make destroy
```

---

## 🚀 Deployment Workflow

There are **two ways** to deploy:

### Option 1: Manual Deploy (Local)

Build and deploy your latest changes to AWS:

```bash
make build
make deploy
```

This will:

1. Build the React app (via Vite)
2. Upload the `dist/` folder to the S3 bucket
3. Invalidate the CloudFront cache

---

### Option 2: Automatic Deploy (GitHub Actions)

Any push to the `main` branch triggers the workflow:

```
.github/workflows/deploy.yml
```

That workflow will:

1. Install dependencies
2. Build the app
3. Sync `dist/` to S3
4. Invalidate CloudFront cache

Make sure the following GitHub Secrets are configured:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

---

## 🧩 Makefile Overview

| Command        | Description                                  |
| -------------- | -------------------------------------------- |
| `make build`   | Build the React app (`npm run build`)        |
| `make deploy`  | Sync `dist/` to S3 and invalidate CloudFront |
| `make init`    | Initialize Terraform backend                 |
| `make plan`    | Show Terraform changes                       |
| `make apply`   | Apply Terraform changes                      |
| `make destroy` | Tear down all infrastructure                 |

---

## 🧪 Environment Variables

Environment-specific values can be managed via:

- `.env` files (used by Vite)
- Terraform variables (`terraform/variables.tf`)
- Makefile overrides (`make deploy BUCKET_NAME=my-bucket-name`)

Example `.env`:

```
VITE_API_URL=https://api.example.com
VITE_ENV=prod
```

---

## 🧱 Project Structure

```
.
├── src/                  # React source code
├── public/               # Static assets
├── dist/                 # Build output
├── terraform/            # Infrastructure definitions
├── Makefile              # Build & deploy automation
└── .github/workflows/    # GitHub CI/CD config
```

---

## 🧹 Common Tasks

| Task                   | Command                              |
| ---------------------- | ------------------------------------ |
| Start local dev server | `npm run dev`                        |
| Run production build   | `npm run build`                      |
| Deploy manually        | `make deploy`                        |
| Rebuild infrastructure | `make apply`                         |
| View CloudFront domain | `terraform output cloudfront_domain` |

---

## 🧠 Tips

- Don’t edit files in `dist/` — it’s generated.
- Use feature branches → PRs → merge into `main` to trigger deployments.
- If your CloudFront content looks outdated, run:
  ```bash
  aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"
  ```
- Use `npm run preview` before deploying to test production output locally.

---

## 🧾 License

This project is licensed under the Apache License 2.0. See `LICENSE` for details.
