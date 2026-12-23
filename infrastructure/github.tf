# Lets AWS trust short-lived login tokens from GitHub Actions,
# so no long-lived AWS access keys are stored in GitHub.
resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

# The identity the pipeline uses to deploy.
resource "aws_iam_role" "deploy" {
  name = "${var.name}-github-deploy"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRoleWithWebIdentity"
      Principal = { Federated = aws_iam_openid_connect_provider.github.arn }
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          # Only jobs in this repository's production environment may use the role.
          # The numbers are the owner and repository IDs, which GitHub includes for
          # repositories created after 15 July 2026.
          "token.actions.githubusercontent.com:sub" = "repo:zahriqudsi@47501336/medi-cart@1496731997:environment:production"
        }
      }
    }]
  })
}

# The pipeline may only run shell commands on the MediCart server, and read their results.
resource "aws_iam_role_policy" "deploy" {
  name = "run-deployment-on-server"
  role = aws_iam_role.deploy.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = "ssm:SendCommand"
        Resource = [
          module.ec2_instance.instance_arn,
          # Owned by AWS, so the ARN has no account number.
          "arn:aws:ssm:${var.region}::document/AWS-RunShellScript",
        ]
      },
      {
        # This action cannot be limited to one server.
        Effect   = "Allow"
        Action   = "ssm:GetCommandInvocation"
        Resource = "*"
      },
    ]
  })
}
