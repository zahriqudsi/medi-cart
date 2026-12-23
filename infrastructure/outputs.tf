output "public_ip" {
  description = "Fixed public address of the MediCart server"
  value       = module.ec2_instance.public_ip
}

output "instance_id" {
  description = "EC2 instance ID, used by the deployment to reach the server through SSM"
  value       = module.ec2_instance.instance_id
}
