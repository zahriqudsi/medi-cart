#!/bin/bash
# Runs once as root, when the server starts for the first time.
set -e
export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get install -y docker.io docker-compose-v2
snap install aws-cli --classic
systemctl enable --now docker
