# Terraform Infrastructure

This directory contains the Terraform configuration for deploying the React frontend to AWS.

---

## 📋 What Gets Created

- **S3 Bucket**: For hosting static files (with public access blocked)
- **CloudFront Distribution**: CDN for fast global delivery
- **CloudFront OAI**: Secure access from CloudFront to S3
- **S3 Bucket Policy**: Allows CloudFront OAI to read objects

---

## 🚀 Quick Start

### 1. Initialize Terraform

```bash
terraform init
```

### 2. Create a Variables File

Copy the example and customize:

```bash
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars`:

```hcl
region = "us-west-2"
bucket_name = "your-unique-bucket-name-here"
```

> **Important**: The bucket name must be globally unique across all AWS accounts.

### 3. Plan Your Changes

```bash
terraform plan -var-file="terraform.tfvars"
```

### 4. Apply Configuration

```bash
terraform apply -var-file="terraform.tfvars"
```

### 5. Get Outputs

```bash
terraform output
```

This will show:

- S3 bucket name
- CloudFront domain (your site URL)
- CloudFront distribution ID (for cache invalidation)

---

## 📁 File Structure

```
terraform/
├── main.tf              # Main infrastructure resources
├── variables.tf         # Input variable definitions
├── backend.tf           # Terraform backend configuration
├── terraform.tfvars.example  # Example variables file
└── README.md           # This file
```

---

## 🔧 Configuration

### Variables

| Variable      | Description    | Default     | Required |
| ------------- | -------------- | ----------- | -------- |
| `region`      | AWS region     | `us-west-2` | No       |
| `bucket_name` | S3 bucket name | -           | Yes      |

### Backend Configuration

By default, Terraform state is stored locally. For production use, consider:

1. **S3 Backend** (recommended for teams):

   ```hcl
   terraform {
     backend "s3" {
       bucket = "my-terraform-state-bucket"
       key    = "frontend/terraform.tfstate"
       region = "us-west-2"
     }
   }
   ```

2. **Terraform Cloud** (recommended for automation):
   ```hcl
   terraform {
     cloud {
       organization = "my-org"
       workspaces {
         name = "frontend-prod"
       }
     }
   }
   ```

---

## 📊 Outputs

After applying, you'll get:

- **cloudfront_domain**: Your site's URL (e.g., `d111111abcdef8.cloudfront.net`)
- **s3_bucket_name**: The S3 bucket name
- **cloudfront_distribution_id**: Used for cache invalidation

---

## 🔐 Security Best Practices

1. **S3 Access**: Bucket is NOT publicly accessible - only CloudFront can read it
2. **HTTPS**: CloudFront enforces HTTPS with `redirect-to-https`
3. **State Files**: Never commit `*.tfstate` files (they may contain secrets)
4. **Variables**: Never commit `terraform.tfvars` (use `.tfvars.example` instead)

---

## 💰 Cost Estimation

### Free Tier Eligible

- S3: 5GB storage, 20,000 GET requests/month
- CloudFront: 1TB data transfer out/month (first 12 months)

### After Free Tier

Typical costs for a small site:

- S3: ~$0.01-0.10/month
- CloudFront: ~$1-5/month (depends on traffic)

Use [AWS Pricing Calculator](https://calculator.aws/) for detailed estimates.

---

## 🧹 Cleanup

To destroy all resources:

```bash
terraform destroy -var-file="terraform.tfvars"
```

> **Warning**: This will permanently delete your S3 bucket and CloudFront distribution.

---

## 🐛 Troubleshooting

### "Bucket name already exists"

S3 bucket names are globally unique. Choose a different name in your `terraform.tfvars`.

### "Access Denied" errors

Verify your AWS credentials:

```bash
aws sts get-caller-identity
```

Ensure your IAM user/role has these permissions:

- `s3:*`
- `cloudfront:*`
- `iam:*` (for OAI creation)

### State is locked

If Terraform operations fail, the state may be locked. Wait a few minutes or:

```bash
terraform force-unlock LOCK_ID
```

### CloudFront takes time to deploy

CloudFront distributions can take 15-30 minutes to deploy. Be patient during `terraform apply`.

---

## 📚 Learn More

- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [S3 Static Website Hosting](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html)
- [CloudFront Documentation](https://docs.aws.amazon.com/cloudfront/)
