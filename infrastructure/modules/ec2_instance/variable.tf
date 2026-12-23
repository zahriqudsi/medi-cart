variable "name" {
  type = string
}

variable "instance_type" {
  type = string
}

variable "ami_value" {
  type    = string
  default = null
}

variable "vpc_cidr" {
  type = string
}

variable "subnet_cidr" {
  type = string
}