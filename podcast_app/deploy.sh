#!/bin/bash

# Exit immediately if a command exits with a non-zero status
set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

LOG_FILE="deployment.log"

echo "Deployment started at $(date)" > "$LOG_FILE"

# -----------------------------------------------------------------------------
# 1. Utilities
# -----------------------------------------------------------------------------
if ! command -v docker &> /dev/null; then
    echo -e "${BLUE}Installing Docker...${NC}"
    curl -fsSL https://get.docker.com | sh >> "$LOG_FILE" 2>&1
fi

if ! command -v dos2unix &> /dev/null; then
    echo -e "${BLUE}Installing dos2unix...${NC}"
    apt-get update -qq && apt-get install -y dos2unix -qq >> "$LOG_FILE" 2>&1
fi

echo -e "${BLUE}Fixing line endings...${NC}"
find . -type f -name "*.sh" -exec dos2unix {} \; >> "$LOG_FILE" 2>&1

# -----------------------------------------------------------------------------
# 2. Configuration
# -----------------------------------------------------------------------------
if [ -f .env ]; then
    echo -e "${GREEN}Existing configuration found.${NC}"
    read -p "Do you want to keep the current .env configuration? (y/n): " KEEP_CONFIG
else
    KEEP_CONFIG="n"
fi

if [[ "$KEEP_CONFIG" != "y" ]]; then
    echo -e "${BLUE}Creating new configuration...${NC}"
    
    # Clean up old containers
    docker compose down -v 2>/dev/null || true
    
    read -p "Enter Server Public IP (e.g. 192.168.1.5 or yourdomain.com): " SERVER_IP
    SERVER_IP=$(echo "$SERVER_IP" | xargs)

    # Generate Secrets
    DB_PASS=$(openssl rand -hex 16)
    SECRET_KEY=$(openssl rand -base64 48)
    
    # Write .env
    cat > .env <<EOF
SECRET_KEY="${SECRET_KEY}"
DEBUG=True
ALLOWED_HOSTS="localhost,127.0.0.1,0.0.0.0,${SERVER_IP}"
POSTGRES_DB=podcast_db
POSTGRES_USER=podcast_user
POSTGRES_PASSWORD="${DB_PASS}"
POSTGRES_HOST=podcast_db
POSTGRES_PORT=5432
EOF
    echo -e "${GREEN}Configuration saved.${NC}"
fi

# Load env vars for the script
set -a
source .env
set +a

# -----------------------------------------------------------------------------
# 3. Deploy
# -----------------------------------------------------------------------------
echo -e "${BLUE}Building and Starting Containers...${NC}"

# Ensure entrypoint is executable
chmod +x podcastsite/entrypoint.sh 2>/dev/null

docker compose --env-file .env up -d --build >> "$LOG_FILE" 2>&1

echo -e "${GREEN}Deployment Finished!${NC}"
echo "-----------------------------------------------------"
echo "Backend is running on: http://${SERVER_IP:-localhost}:8000"
echo "Admin Panel:           http://${SERVER_IP:-localhost}:8000/admin"
echo "-----------------------------------------------------"
echo "NOTE: Ensure port 8000 is open in your server firewall."