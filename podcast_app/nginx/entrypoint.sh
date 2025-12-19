#!/bin/sh

# 1. Install OpenSSL (if using Alpine image)
apk add --no-cache openssl

# 2. Setup Variables
export MAIN_DOMAIN
export DOMAINS_LIST

# 3. Substitute Variables in Nginx Config
# We ONLY substitute specific variables to avoid breaking $host, $uri, etc.
envsubst '${MAIN_DOMAIN} ${DOMAINS_LIST}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf

echo "Configuration applied for: $MAIN_DOMAIN"

# 4. CHECK SSL CERTIFICATES
SSL_PATH="/etc/letsencrypt/live/$MAIN_DOMAIN"
mkdir -p "$SSL_PATH"

if [ ! -f "$SSL_PATH/fullchain.pem" ]; then
    echo "⚠ No SSL certificate found. Generating self-signed dummy cert to allow Nginx start..."
    
    openssl req -x509 -nodes -newkey rsa:4096 \
    -keyout "$SSL_PATH/privkey.pem" \
    -out "$SSL_PATH/fullchain.pem" \
    -subj "/CN=localhost" \
    -days 1
    
    echo "✔ Dummy certificate created."
fi

# 5. Start Nginx in BACKGROUND
echo "Starting Nginx..."
nginx -g 'daemon off;' &
NGINX_PID=$!

# 6. Periodic Reload Loop
# This keeps the container alive and reloads Nginx every 6 hours
# to pick up new certificates renewed by Certbot
while true; do
    sleep 6h
    echo "Reloading Nginx configuration..."
    nginx -s reload
done