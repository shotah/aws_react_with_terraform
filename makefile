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
BUCKET_NAME?=myapp-frontend-prod
REGION?=us-west-2

# Distribution ID: Uses .env if set, otherwise tries to get from Terraform output
CLOUDFRONT_DISTRIBUTION_ID?=$(shell cd terraform && terraform output -raw cloudfront_distribution_id 2>/dev/null || echo "")
DISTRIBUTION_ID=$(CLOUDFRONT_DISTRIBUTION_ID)

# ==== COMMANDS ====

.PHONY: all init plan apply build deploy invalidate destroy clean outputs

all: build deploy

# Terraform
init:
	cd terraform && terraform init

plan:
	cd terraform && terraform plan -var="bucket_name=$(BUCKET_NAME)" -var="region=$(REGION)"

apply:
	cd terraform && terraform apply -auto-approve -var="bucket_name=$(BUCKET_NAME)" -var="region=$(REGION)"
	@echo ""
	@echo "==== Deployment Information ===="
	@make outputs

destroy:
	cd terraform && terraform destroy -auto-approve -var="bucket_name=$(BUCKET_NAME)" -var="region=$(REGION)"

outputs:
	@echo "S3 Bucket: $$(cd terraform && terraform output -raw s3_bucket_name)"
	@echo "CloudFront Domain: $$(cd terraform && terraform output -raw cloudfront_domain)"
	@echo "CloudFront Distribution ID: $$(cd terraform && terraform output -raw cloudfront_distribution_id)"
	@echo ""
	@echo "Your site is available at: https://$$(cd terraform && terraform output -raw cloudfront_domain)"

# React + Vite
build:
	npm ci
	npm run build

# AWS Deploy
deploy: build
	@echo "Deploying to S3 bucket: $(BUCKET_NAME)"
	aws s3 sync dist/ s3://$(BUCKET_NAME) --delete
	@echo ""
ifneq ($(DISTRIBUTION_ID),)
	@echo "Invalidating CloudFront cache (Distribution ID: $(DISTRIBUTION_ID))"
	aws cloudfront create-invalidation --distribution-id $(DISTRIBUTION_ID) --paths "/*"
else
	@echo "Warning: CloudFront distribution ID not found. Run 'make apply' first or set DISTRIBUTION_ID manually."
endif

clean:
	rm -rf dist node_modules
