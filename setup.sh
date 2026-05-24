#!/bin/bash

set -e

echo "=== Private Gallery Setup ==="
echo ""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ ! -f "$SCRIPT_DIR/.encryption-key" ]; then
    echo "Generating encryption key..."
    node -e "
        const crypto = require('crypto');
        const key = crypto.randomBytes(32);
        require('fs').writeFileSync('$SCRIPT_DIR/.encryption-key', key.toString('hex'));
    "
    echo "Encryption key saved to .encryption-key"
else
    echo "Encryption key already exists."
fi

if [ ! -f "$SCRIPT_DIR/.jwt-secret" ]; then
    echo "Generating JWT secret..."
    node -e "
        const crypto = require('crypto');
        const secret = crypto.randomBytes(64);
        require('fs').writeFileSync('$SCRIPT_DIR/.jwt-secret', secret.toString('hex'));
    "
    echo "JWT secret saved to .jwt-secret"
else
    echo "JWT secret already exists."
fi

echo ""
echo "=== Installing dependencies ==="

echo ""
echo "Installing art-vault dependencies..."
cd "$SCRIPT_DIR/art-vault"
npm install

echo ""
echo "Installing art-keygen dependencies..."
cd "$SCRIPT_DIR/art-keygen"
npm install

echo ""
echo "Installing art-gallery dependencies..."
cd "$SCRIPT_DIR/art-gallery"
npm install

echo ""
echo "=== Setup Complete ==="
echo ""
echo "To start the services:"
echo ""
echo "  1. Start art-vault (backend):"
echo "     cd art-vault && npm start"
echo ""
echo "  2. Start art-gallery (frontend) in another terminal:"
echo "     cd art-gallery && npm run dev"
echo ""
echo "  3. Generate an access token:"
echo "     cd art-keygen && npm start -- generate"
echo ""
echo "Or use Docker Compose:"
echo "     docker-compose up -d"
echo ""
