.SILENT: # Disable echo of commands
ifneq ("$(wildcard .env)", "")
# Import .env file if it exists
# MAKE SURE THIS IS SPACES AND NOT A TAB
    include .env
endif

SHELL := /bin/bash
export

# ==== CONFIGURATION ====
# These defaults can be overridden by creating a .env file (see .env.example)
export BUCKET_NAME?=myapp-frontend-prod
export REGION?=us-west-2
export CLOUDFRONT_DISTRIBUTION_ID?=

# Get distribution ID from Terraform (only when needed)
define get_distribution_id
$(shell cd terraform 2>nul && terraform output -raw cloudfront_distribution_id 2>nul || echo "")
endef

# ==== PHONY TARGETS ====

.PHONY: help all install dev test test-watch test-ui test-coverage \
        lint lint-fix format format-check type-check validate \
        build clean preview \
        init validate-tf format-tf plan apply destroy outputs deploy deploy-only invalidate \
        setup-env check-env check-aws

# ==== HELP ====

.DEFAULT_GOAL := help

help: ## Show this help message
	@echo.
	@echo ========================================
	@echo AWS React with Terraform - Makefile
	@echo ========================================
	@echo.
	@echo DEVELOPMENT:
	@echo   install             Install npm dependencies
	@echo   dev                 Start development server
	@echo.
	@echo TESTING:
	@echo   test                Run all tests
	@echo   test-watch          Run tests in watch mode
	@echo   test-ui             Run tests with UI ^(http://localhost:51204^)
	@echo   test-coverage       Generate test coverage report
	@echo.
	@echo CODE QUALITY:
	@echo   lint                Run ESLint
	@echo   lint-fix            Run ESLint and auto-fix issues
	@echo   format              Format code with Prettier
	@echo   format-check        Check code formatting
	@echo   type-check          Run TypeScript type checking
	@echo   validate            Run all checks ^(lint + format + type + test^)
	@echo.
	@echo BUILD:
	@echo   build               Build the React app for production
	@echo   preview             Preview production build locally
	@echo   clean               Remove build artifacts and dependencies
	@echo.
	@echo INFRASTRUCTURE ^(Terraform^):
	@echo   init                Initialize Terraform
	@echo   validate-tf         Validate Terraform configuration
	@echo   format-tf           Format Terraform files
	@echo   plan                Show planned Terraform changes
	@echo   apply               Apply Terraform changes and show outputs
	@echo   outputs             Show Terraform outputs ^(URLs, IDs, etc.^)
	@echo   destroy             Destroy all infrastructure ^(use with caution^)
	@echo.
	@echo DEPLOYMENT:
	@echo   deploy              Build and deploy to AWS ^(includes build^)
	@echo   deploy-only         Deploy to AWS without rebuilding
	@echo   invalidate          Invalidate CloudFront cache only
	@echo.
	@echo UTILITY:
	@echo   setup-env           Create .env file from .env.example
	@echo   check-env           Verify environment variables are set
	@echo   check-aws           Verify AWS credentials are configured
	@echo.
	@echo EXAMPLES:
	@echo   make install        # First time setup
	@echo   make dev            # Start local dev server
	@echo   make validate       # Run all quality checks
	@echo   make apply          # Deploy infrastructure
	@echo   make deploy         # Deploy application
	@echo.
	@echo ========================================
	@echo.

# ==== DEVELOPMENT ====

all: build deploy ## Build and deploy (default for 'make all')

install: ## Install npm dependencies
	npm ci

dev: ## Start development server
	npm run dev

# ==== TESTING ====

test: ## Run all tests
	npm test

test-watch: ## Run tests in watch mode
	npm run test:watch

test-ui: ## Run tests with UI
	npm run test:ui

test-coverage: ## Generate test coverage report
	npm run test:coverage

# ==== CODE QUALITY ====

lint: ## Run ESLint
	npm run lint

lint-fix: ## Run ESLint and auto-fix issues
	npm run lint:fix

format: ## Format code with Prettier
	npm run format

format-check: ## Check code formatting
	npm run format:check

type-check: ## Run TypeScript type checking
	npm run type-check

validate: lint format-check type-check test ## Run all quality checks (lint, format, type-check, test)
	@echo.
	@echo [SUCCESS] All checks passed!

# ==== BUILD ====

build: ## Build the React app for production
	npm run build

preview: ## Preview production build locally
	npm run preview

clean: ## Remove build artifacts and dependencies
	rm -rf dist node_modules coverage

# ==== INFRASTRUCTURE (Terraform) ====

init: ## Initialize Terraform
	cd terraform && terraform init

validate-tf: ## Validate Terraform configuration
	@echo Validating Terraform configuration...
	cd terraform && terraform fmt -check
	cd terraform && terraform validate
	@echo [SUCCESS] Terraform configuration is valid!

format-tf: ## Format Terraform files
	@echo Formatting Terraform files...
	cd terraform && terraform fmt -recursive
	@echo [SUCCESS] Terraform files formatted!

plan: check-env ## Show planned Terraform changes
	cd terraform && terraform plan -var="bucket_name=$(BUCKET_NAME)" -var="region=$(REGION)"

apply: check-env ## Apply Terraform changes and show outputs
	cd terraform && terraform apply -auto-approve -var="bucket_name=$(BUCKET_NAME)" -var="region=$(REGION)"
	@echo.
	@echo ==== Deployment Information ====
	@make outputs

outputs: ## Show Terraform outputs (bucket name, CloudFront domain, etc.)
	@echo Infrastructure Details:
	@echo   S3 Bucket: $$(cd terraform && terraform output -raw s3_bucket_name)
	@echo   CloudFront Domain: $$(cd terraform && terraform output -raw cloudfront_domain)
	@echo   CloudFront Distribution ID: $$(cd terraform && terraform output -raw cloudfront_distribution_id)
	@echo.
	@echo Your site is available at: https://$$(cd terraform && terraform output -raw cloudfront_domain)

destroy: ## Destroy all infrastructure (use with caution!)
	@echo WARNING: This will destroy all infrastructure!
	@echo Press Ctrl+C to cancel, or wait 5 seconds to continue...
	@timeout /t 5 /nobreak >nul 2>&1 || sleep 5
	cd terraform && terraform destroy -auto-approve -var="bucket_name=$(BUCKET_NAME)" -var="region=$(REGION)"

# ==== DEPLOYMENT ====

deploy: build deploy-only ## Build and deploy to AWS

deploy-only: check-aws check-env ## Deploy to AWS without rebuilding
	@echo Deploying to S3 bucket: $(BUCKET_NAME)
	aws s3 sync dist/ s3://$(BUCKET_NAME) --delete
	@echo.
	@set "DIST_ID=$(CLOUDFRONT_DISTRIBUTION_ID)" & \
	if "!DIST_ID!"=="" set "DIST_ID=$(get_distribution_id)" & \
	if not "!DIST_ID!"=="" ( \
		echo Invalidating CloudFront cache ^(Distribution ID: !DIST_ID!^) & \
		aws cloudfront create-invalidation --distribution-id !DIST_ID! --paths "/*" & \
		echo [SUCCESS] Deployment complete! \
	) else ( \
		echo [WARNING] CloudFront distribution ID not found. Run 'make apply' first or set CLOUDFRONT_DISTRIBUTION_ID in .env \
	)

invalidate: check-aws ## Invalidate CloudFront cache only
	@set "DIST_ID=$(CLOUDFRONT_DISTRIBUTION_ID)" & \
	if "!DIST_ID!"=="" set "DIST_ID=$(get_distribution_id)" & \
	if not "!DIST_ID!"=="" ( \
		echo Invalidating CloudFront cache... & \
		aws cloudfront create-invalidation --distribution-id !DIST_ID! --paths "/*" & \
		echo [SUCCESS] Cache invalidated! \
	) else ( \
		echo [ERROR] CloudFront distribution ID not found. Set CLOUDFRONT_DISTRIBUTION_ID in .env or run 'make apply' first. & \
		exit 1 \
	)

# ==== UTILITY ====

setup-env: ## Create .env file from .env.example
	@if exist .env ( \
		echo [INFO] .env file already exists. Skipping... \
	) else ( \
		copy .env.example .env >nul && \
		echo [SUCCESS] Created .env file from .env.example && \
		echo Please edit .env and set your configuration values. \
	)

check-env: ## Verify environment variables are set
	@if "$(BUCKET_NAME)"=="" ( \
		echo [ERROR] BUCKET_NAME is not set. Run 'make setup-env' and edit .env && \
		exit 1 \
	)

check-aws: ## Verify AWS credentials are configured
	@aws sts get-caller-identity >nul 2>&1 || ( \
		echo [ERROR] AWS credentials not configured. Run 'aws configure' && \
		exit 1 \
	)
