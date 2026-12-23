data "aws_region" "current" {}

data "aws_caller_identity" "current" {}

# Identity of the server. Only EC2 can use this role.
resource "aws_iam_role" "server" {
  name = "${var.name}-server-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRole"
      Principal = { Service = "ec2.amazonaws.com" }
    }]
  })
}

# Lets Systems Manager run deployments on the server, so no SSH port is needed.
resource "aws_iam_role_policy_attachment" "ssm" {
  role       = aws_iam_role.server.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

# Database password, created by hand so it is never stored in the code or the state.
resource "aws_iam_role_policy" "read_db_password" {
  name = "read-db-password"
  role = aws_iam_role.server.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "ssm:GetParameter"
      Resource = "arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter/medicart/db-password"
    }]
  })
}

resource "aws_iam_instance_profile" "server" {
  name = "${var.name}-server-profile"
  role = aws_iam_role.server.name
}
