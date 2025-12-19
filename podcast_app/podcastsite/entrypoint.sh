#!/bin/bash

# Exit immediately if a command exits with a non-zero status
set -e

# -----------------------------------------------------------------------------
# 1. Setup Environment Variables (SECRET_KEY)
# -----------------------------------------------------------------------------
# Only generate key if .env exists but key is missing
if [ -f .env ]; then
    if ! grep -q "^SECRET_KEY=.\+" .env; then
        echo "SECRET_KEY is missing. Generating a new one..."
        NEW_KEY=$(python -c 'import secrets; print(secrets.token_urlsafe(50))')
        
        if grep -q "^SECRET_KEY=" .env; then
            sed -i "s|^SECRET_KEY=.*|SECRET_KEY=$NEW_KEY|" .env
        else
            echo "" >> .env
            echo "SECRET_KEY=$NEW_KEY" >> .env
        fi
        echo "New SECRET_KEY generated."
    fi
fi

# -----------------------------------------------------------------------------
# 2. Check Container Role
# -----------------------------------------------------------------------------
# We check the command passed to the container ("$@")
# If it contains "gunicorn", it's the Web container.

if [[ "$@" == *"gunicorn"* ]]; then
    echo "-----------------------------------------------------"
    echo "--> Role: WEB SERVER detected."
    echo "-----------------------------------------------------"

    # Create directories
    echo "Creating directory structure..."
    mkdir -p logs media static
    chmod -R 755 logs media static

    # Database Operations
    echo "Applying database migrations..."
    python manage.py migrate --noinput

    # Static Files
    echo "Collecting static files..."
    python manage.py collectstatic --noinput --clear

    # --- CRON SETUP ---
    echo "Setting up Cron jobs..."
    # 1. Remove existing jobs to avoid duplicates
    python manage.py crontab remove || true
    # 2. Add defined jobs
    python manage.py crontab add
    # 3. Start the cron service
    service cron start
    # -----------------------

else
    echo "-----------------------------------------------------"
    echo "--> Skipping migrations and static collection to avoid conflicts."
    echo "-----------------------------------------------------"
fi

# -----------------------------------------------------------------------------
# 3. Execute the Command
# -----------------------------------------------------------------------------
echo "Starting service: $@"
exec "$@"