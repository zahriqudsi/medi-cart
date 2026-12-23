data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
  }
}


resource "aws_security_group" "this" {
  name        = "${var.name}-sg"
  description = "MediCart web server: HTTP in, all traffic out"
  vpc_id      = aws_vpc.this.id

  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "web" {
  ami                    = coalesce(var.ami_value, data.aws_ami.ubuntu.id)
  instance_type          = var.instance_type
  subnet_id              = aws_subnet.public.id
  vpc_security_group_ids = [aws_security_group.this.id]
  iam_instance_profile   = aws_iam_instance_profile.server.name
  user_data              = file("${path.module}/setup.sh")
  root_block_device {
    encrypted = true
  }
  metadata_options {
    http_tokens = "required"
  }
  lifecycle {
    ignore_changes = [
      ami,
    ]
  }

  # setup.sh downloads Docker at first start, so the internet route must exist first.
  depends_on = [aws_route_table_association.public]

  tags = {
    Name = var.name
  }
}

# Fixed address, so the site keeps the same IP after a restart.
resource "aws_eip" "web" {
  domain   = "vpc"
  instance = aws_instance.web.id

  # A public address only works once the network has an internet gateway.
  depends_on = [aws_internet_gateway.this]

  tags = {
    Name = "${var.name}-ip"
  }
}
