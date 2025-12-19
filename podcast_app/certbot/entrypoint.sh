#!/bin/sh

# Wait for Nginx to start
echo "Waiting for Nginx to start..."
sleep 10

# FIX: Convert spaces to commas for Certbot
# Input: "example.com www.example.com" -> Output: "example.com,www.example.com"
DOMAINS_COMMA_SEPARATED=$(echo "$DOMAINS_LIST" | tr ' ' ',')

echo "Requesting certificates for: $DOMAINS_COMMA_SEPARATED"

# Request certificates
certbot certonly \
  --webroot \
  --webroot-path "/var/www/certbot" \
  --email "${CERT_EMAIL}" \
  --agree-tos \
  --no-eff-email \
  --rsa-key-size "${RSA_KEY_SIZE}" \
  --expand \
  -d "${DOMAINS_COMMA_SEPARATED}" \
  --non-interactive \
  || echo "Certbot failed or certs already exist. Check logs."

# Renewal loop
while true; do
  sleep 12h
  certbot renew --webroot --webroot-path "/var/www/certbot"
done