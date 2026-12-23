module "ec2_instance" {
  source = "./modules/ec2_instance"

  name          = var.name
  instance_type = var.instance_type
  ami_value     = var.ami_value
  vpc_cidr      = var.vpc_cidr
  subnet_cidr   = var.subnet_cidr
}