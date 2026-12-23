output "public_ip" {
  description = "Fixed public address of the MediCart server"
  value       = module.ec2_instance.public_ip
}

output "instance_id" {
  description = "EC2 instance ID, used by the deployment to reach the server through SSM"
  value       = module.ec2_instance.instance_id
}

output "deploy_role_arn" {
  description = "IAM role GitHub Actions assumes to deploy. Save it as the AWS_ROLE_ARN variable in GitHub"
  value       = aws_iam_role.deploy.arn
}
