const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PROJECT_ROOT = path.join(__dirname, '..');
const KEY_FILE = path.join(PROJECT_ROOT, '.encryption-key');

if (fs.existsSync(KEY_FILE)) {
  console.log('Encryption key already exists.');
  process.exit(0);
}

const key = crypto.randomBytes(32);
fs.writeFileSync(KEY_FILE, key.toString('hex'));
console.log('Encryption key generated successfully.');
console.log('Key file:', KEY_FILE);
