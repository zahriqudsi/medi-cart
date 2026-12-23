#!/bin/bash
set -euo pipefail
export IMAGE_TAG="$1"
cloud-init status --wait
mkdir -p /opt/medicart
cd /opt/medicart
curl -fsSL -o compose.yaml "https://raw.githubusercontent.com/zahriqudsi/medi-cart/$IMAGE_TAG/deploy/compose.yaml"
DB_PASSWORD=$(/snap/bin/aws ssm get-parameter --region ap-south-1 --name /medicart/db-password --with-decryption --query Parameter.Value --output text)
export DB_PASSWORD
docker compose pull
docker compose up -d --wait
docker image prune -af