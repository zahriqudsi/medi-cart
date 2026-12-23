variable "region" {
  description = "AWS region"
  type        = string
  default     = "ap-south-1"
}

variable "name" {
  description = "Name tag for the server and its resources"
  type        = string
  default     = "medicart"
}

variable "environment" {
  description = "Environment tag for the server and its resources"
  type        = string
  default     = "production"
}

variable "instance_type" {
  description = "EC2 instance size"
  type        = string
  default     = "t3.micro"
}

variable "ami_value" {
  description = "AMI ID. Leave null to use the latest Ubuntu 24.04"
  type        = string
  default     = null
}

variable "vpc_cidr" {
  description = "Private IP address range for the MediCart network"
  type        = string
  default     = "10.0.0.0/16"

  validation {
    condition     = can(cidrhost(var.vpc_cidr, 0))
    error_message = "vpc_cidr must be an IP range such as 10.0.0.0/16."
  }
}

variable "subnet_cidr" {
  description = "IP address range for the public subnet, inside vpc_cidr"
  type        = string
  default     = "10.0.1.0/24"

  validation {
    condition     = can(cidrhost(var.subnet_cidr, 0))
    error_message = "subnet_cidr must be an IP range such as 10.0.1.0/24."
  }
}
