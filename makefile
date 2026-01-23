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
export STACK_NAME?=react-frontend-stack
export REGION?=us-west-2
export CLOUDFRONT_DISTRIBUTION_ID?=
export ALLOWED_IP_RANGES?=
export ALLOWED_EMAIL_DOMAINS?=

# Get distribution ID from CloudFormation stack (only when needed)
define get_distribution_id
$(shell aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionId`].OutputValue' --output text 2>nul || echo "")
endef

# ==== PHONY TARGETS ====

.PHONY: help all install dev test test-watch test-ui test-coverage \
        lint lint-fix format format-check type-check validate \
        build clean preview \
        validate-cfn plan apply destroy outputs deploy deploy-only invalidate \
        setup-env check-env check-aws

# ==== HELP ====

.DEFAULT_GOAL := help

help: ## Show this help message
	@echo.
	@echo ========================================
	@echo AWS React with CloudFormation - Makefile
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
	@echo INFRASTRUCTURE ^(CloudFormation^):
	@echo   validate-cfn        Validate CloudFormation template
	@echo   plan                Show what will be created/updated
	@echo   apply               Deploy CloudFormation stack and show outputs
	@echo   outputs             Show stack outputs ^(URLs, IDs, etc.^)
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

# ==== INFRASTRUCTURE (CloudFormation) ====

validate-cfn: check-aws ## Validate CloudFormation template
	@echo Validating CloudFormation template...
	aws cloudformation validate-template \
		--template-body file://template.yaml \
		--region $(REGION)
	@echo [SUCCESS] CloudFormation template is valid!

plan: check-env check-aws ## Show what will be created/updated
	@echo Checking if stack exists...
	@aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) >nul 2>&1 && \
		echo Stack exists - will UPDATE existing stack || \
		echo Stack does not exist - will CREATE new stack
	@echo.
	@echo Stack Name: $(STACK_NAME)
	@echo Bucket Name: $(BUCKET_NAME)
	@echo Region: $(REGION)
	@echo.
	@echo Resources to be created/updated:
	@echo   - S3 Bucket: $(BUCKET_NAME)
	@echo   - CloudFront Origin Access Identity
	@echo   - CloudFront Distribution
	@echo   - S3 Bucket Policy

apply: check-env check-aws validate-cfn ## Deploy CloudFormation stack and show outputs
	@echo Deploying CloudFormation stack: $(STACK_NAME)
	@set "PARAMS=ParameterKey=BucketName,ParameterValue=$(BUCKET_NAME)" && \
	if not "$(ALLOWED_IP_RANGES)"=="" ( \
		set "PARAMS=!PARAMS! ParameterKey=AllowedIPRanges,ParameterValue=$(ALLOWED_IP_RANGES)" \
	) && \
	if not "$(ALLOWED_EMAIL_DOMAINS)"=="" ( \
		set "PARAMS=!PARAMS! ParameterKey=AllowedEmailDomains,ParameterValue=$(ALLOWED_EMAIL_DOMAINS)" \
	) && \
	aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) >nul 2>&1 && \
		(echo Stack exists - updating... && \
		aws cloudformation update-stack \
			--stack-name $(STACK_NAME) \
			--template-body file://template.yaml \
			--parameters !PARAMS! \
			--region $(REGION) \
			--capabilities CAPABILITY_IAM && \
		echo Waiting for stack update to complete... && \
		aws cloudformation wait stack-update-complete --stack-name $(STACK_NAME) --region $(REGION)) || \
		(echo Stack does not exist - creating... && \
		aws cloudformation create-stack \
			--stack-name $(STACK_NAME) \
			--template-body file://template.yaml \
			--parameters !PARAMS! \
			--region $(REGION) \
			--capabilities CAPABILITY_IAM && \
		echo Waiting for stack creation to complete... && \
		echo This may take 15-30 minutes for CloudFront distribution... && \
		aws cloudformation wait stack-create-complete --stack-name $(STACK_NAME) --region $(REGION))
	@echo.
	@echo ==== Deployment Information ====
	@make outputs

outputs: check-aws ## Show stack outputs (bucket name, CloudFront domain, etc.)
	@echo Infrastructure Details:
	@echo   S3 Bucket: $$(aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`S3BucketName`].OutputValue' --output text)
	@echo   CloudFront Domain: $$(aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDomain`].OutputValue' --output text)
	@echo   CloudFront Distribution ID: $$(aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionId`].OutputValue' --output text)
	@echo.
	@echo Cognito Configuration:
	@echo   User Pool ID: $$(aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`CognitoUserPoolId`].OutputValue' --output text)
	@echo   User Pool Client ID: $$(aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`CognitoUserPoolClientId`].OutputValue' --output text)
	@echo   Region: $$(aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`CognitoRegion`].OutputValue' --output text)
	@echo.
	@echo Add these to your .env file:
	@echo   VITE_COGNITO_USER_POOL_ID=$$(aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`CognitoUserPoolId`].OutputValue' --output text)
	@echo   VITE_COGNITO_USER_POOL_CLIENT_ID=$$(aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`CognitoUserPoolClientId`].OutputValue' --output text)
	@echo   VITE_AWS_REGION=$$(aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`CognitoRegion`].OutputValue' --output text)
	@echo.
	@echo Your site is available at: $$(aws cloudformation describe-stacks --stack-name $(STACK_NAME) --region $(REGION) --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontURL`].OutputValue' --output text)

destroy: check-aws ## Destroy all infrastructure (use with caution!)
	@echo WARNING: This will destroy all infrastructure!
	@echo Press Ctrl+C to cancel, or wait 5 seconds to continue...
	@timeout /t 5 /nobreak >nul 2>&1 || sleep 5
	@aws cloudformation delete-stack --stack-name $(STACK_NAME) --region $(REGION)
	@echo Waiting for stack deletion to complete...
	@aws cloudformation wait stack-delete-complete --stack-name $(STACK_NAME) --region $(REGION)
	@echo [SUCCESS] Stack deleted!

# ==== DEPLOYMENT ====

deploy: build deploy-only ## Build and deploy to AWS

deploy-only: check-aws check-env ## Deploy to AWS without rebuilding
	@echo Deploying to S3 bucket: $(BUCKET_NAME)
	aws s3 sync dist/ s3://$(BUCKET_NAME) --delete --region $(REGION)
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
