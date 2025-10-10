terraform {
  backend "s3" {
    bucket = "mycompany-terraform-state"
    key    = "frontend/terraform.tfstate"
    region = "us-west-2"
  }
}
