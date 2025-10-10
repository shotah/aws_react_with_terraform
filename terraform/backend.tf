terraform {
  required_version = ">= 1.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Backend configuration
  # By default, state is stored locally in terraform.tfstate
  # For production, uncomment the S3 backend below:
  #
  # backend "s3" {
  #   bucket = "mycompany-terraform-state"
  #   key    = "frontend/terraform.tfstate"
  #   region = "us-west-2"
  #   encrypt = true
  #   dynamodb_table = "terraform-locks"
  # }
}
