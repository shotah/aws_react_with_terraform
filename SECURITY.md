# Security Policy

## 🔒 Supported Versions

We release patches for security vulnerabilities. Currently supported versions:

| Version | Supported          |
| ------- | ------------------ |
| main    | :white_check_mark: |

## 🐛 Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to the repository owner or through GitHub's private security advisory feature:

1. Go to the repository's **Security** tab
2. Click **Report a vulnerability**
3. Fill out the form with details

### What to Include

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if you have one)

### Response Time

- We aim to acknowledge reports within **48 hours**
- We will send updates on the status every **5 business days**
- If the issue is confirmed, we will release a patch as soon as possible

## 🔐 Security Best Practices

### AWS Credentials

- **Never** commit AWS credentials to the repository
- Use IAM roles with minimal required permissions
- Rotate credentials regularly
- Use AWS Secrets Manager or Parameter Store for secrets

### Terraform State

- **Never** commit `*.tfstate` files (they may contain sensitive data)
- Use remote state (S3 + DynamoDB) for production
- Enable state file encryption
- Restrict access to state files

### GitHub Secrets

For CI/CD, use GitHub Secrets:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- Never log or expose these in workflow runs

### Environment Variables

- Use `.env` files for local development (gitignored)
- Never commit `.env` files
- Use different credentials for dev/staging/production

### Dependencies

- Regularly update dependencies (`npm audit`)
- Review security advisories
- Use `npm ci` in CI/CD for reproducible builds

### CloudFront & S3

- S3 buckets should NOT be publicly accessible
- Use CloudFront OAI for S3 access
- Enable CloudFront logging for security monitoring
- Use HTTPS only (`redirect-to-https`)

## 🛡️ Known Security Considerations

### Current Setup

This template uses:

- ✅ S3 with blocked public access
- ✅ CloudFront OAI for secure S3 access
- ✅ HTTPS enforcement
- ✅ No hardcoded credentials
- ⚠️ Local Terraform state (consider remote state for production)

### Recommended Enhancements

For production deployments:

1. **Use remote Terraform state**:

   ```hcl
   terraform {
     backend "s3" {
       bucket         = "my-tf-state"
       key            = "frontend/terraform.tfstate"
       region         = "us-west-2"
       encrypt        = true
       dynamodb_table = "terraform-locks"
     }
   }
   ```

2. **Enable CloudFront logging**:

   ```hcl
   logging_config {
     bucket = aws_s3_bucket.logs.bucket_domain_name
     prefix = "cloudfront/"
   }
   ```

3. **Add WAF for DDoS protection**:

   ```hcl
   web_acl_id = aws_wafv2_web_acl.cloudfront.arn
   ```

4. **Use custom domain with ACM certificate**:
   ```hcl
   aliases = ["www.example.com"]
   viewer_certificate {
     acm_certificate_arn = aws_acm_certificate.cert.arn
     ssl_support_method  = "sni-only"
   }
   ```

## 📚 Resources

- [AWS Security Best Practices](https://aws.amazon.com/security/best-practices/)
- [Terraform Security](https://www.terraform.io/docs/cloud/guides/recommended-practices/index.html)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [GitHub Security Advisories](https://docs.github.com/en/code-security/security-advisories)

## 📧 Contact

For security concerns, contact: [Your email or security contact]

---

Thank you for helping keep this project secure! 🙏
