#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const PROJECT_ROOT = path.join(__dirname, '..');
const JWT_SECRET_FILE = path.join(PROJECT_ROOT, '..', '.jwt-secret');

function loadOrCreateSecret() {
  if (fs.existsSync(JWT_SECRET_FILE)) {
    return fs.readFileSync(JWT_SECRET_FILE, 'utf8').trim();
  }
  return null;
}

function saveSecret(secret) {
  fs.writeFileSync(JWT_SECRET_FILE, secret, { mode: 0o600 });
}

function generateSecret() {
  return crypto.randomBytes(64).toString('hex');
}

function generateToken(options) {
  const secret = loadOrCreateSecret();
  if (!secret) {
    console.error('Error: No JWT secret found. Run "art-keygen init" first.');
    process.exit(1);
  }

  const payload = {
    scope: options.scope || 'all',
    iat: Math.floor(Date.now() / 1000),
  };

  if (options.username) {
    payload.username = options.username;
  }

  if (options.jti) {
    payload.jti = options.jti;
  } else {
    const crypto = require('crypto');
    payload.jti = crypto.randomBytes(8).toString('hex');
  }

  const signOptions = {};
  if (options.expiresIn) {
    signOptions.expiresIn = options.expiresIn;
  }

  const token = jwt.sign(payload, secret, signOptions);
  return token;
}

function printUsage() {
  console.log(`
art-keygen - Private Art Gallery Token Generator

Usage:
  art-keygen init                    Initialize JWT secret
  art-keygen generate [options]      Generate a temporary access token
  art-keygen verify <token>          Verify a token and show its payload
  art-keygen help                    Show this help message

Options for generate:
  --scope=<file-id|all>              Token scope: specific file ID or "all" (default: all)
  --expires=<duration>               Token expiration (default: 1h)
                                     Examples: 30m, 1h, 24h, 7d, 30d
  --username=<name>                  Username to embed in token for watermark
  --copy                             Copy token to clipboard
  --qr                               Display token as QR code (requires qrcode package)
  --show-secret                      Show the JWT secret (dangerous!)

Examples:
  art-keygen init
  art-keygen generate
  art-keygen generate --expires=24h --username=alice
  art-keygen generate --scope=abc123 --expires=30m
  art-keygen generate --scope=all --expires=7d --copy
  art-keygen verify eyJhbGci...
`);
}

function parseArgs(args) {
  const options = {};
  const positional = [];

  for (const arg of args) {
    if (arg.startsWith('--')) {
      const [key, value] = arg.substring(2).split('=');
      if (value !== undefined) {
        options[key] = value;
      } else {
        options[key] = true;
      }
    } else {
      positional.push(arg);
    }
  }

  return { options, positional };
}

async function copyToClipboard(text) {
  const { exec } = require('child_process');
  return new Promise((resolve, reject) => {
    const platform = process.platform;
    let cmd;
    if (platform === 'darwin') {
      cmd = `pbcopy`;
    } else if (platform === 'linux') {
      cmd = `xclip -selection clipboard`;
    } else if (platform === 'win32') {
      cmd = `clip`;
    } else {
      reject(new Error('Clipboard not supported on this platform'));
      return;
    }

    const proc = exec(cmd, (err) => {
      if (err) reject(err);
      else resolve();
    });
    proc.stdin.write(text);
    proc.stdin.end();
  });
}

async function main() {
  const { options, positional } = parseArgs(process.argv.slice(2));
  const command = positional[0] || 'help';

  switch (command) {
    case 'init': {
      const existing = loadOrCreateSecret();
      if (existing) {
        console.log('JWT secret already exists.');
        if (options.force) {
          const newSecret = generateSecret();
          saveSecret(newSecret);
          console.log('New JWT secret generated and saved.');
        } else {
          console.log('Use --force to overwrite.');
        }
      } else {
        const secret = generateSecret();
        saveSecret(secret);
        console.log('JWT secret generated and saved.');
        console.log('Secret file:', JWT_SECRET_FILE);
      }
      break;
    }

    case 'generate': {
      const genOptions = {
        scope: options.scope || 'all',
        expiresIn: options.expires || '1h',
        username: options.username,
      };

      const token = generateToken(genOptions);

      console.log('=== Access Token Generated ===');
      console.log('');
      console.log(token);
      console.log('');
      console.log('Scope:', genOptions.scope);
      console.log('Expires:', genOptions.expiresIn);
      if (genOptions.username) {
        console.log('Username:', genOptions.username);
      }
      console.log('');
      console.log('Use this token in the gallery frontend or as:');
      console.log('  Authorization: Bearer ' + token.substring(0, 20) + '...');
      console.log('');
      console.log('For direct image access:');
      console.log('  /api/files/<file-id>/raw?token=' + token.substring(0, 20) + '...');

      if (options.copy) {
        try {
          await copyToClipboard(token);
          console.log('');
          console.log('Token copied to clipboard!');
        } catch (err) {
          console.log('');
          console.log('Failed to copy to clipboard:', err.message);
        }
      }

      if (options['show-secret']) {
        const secret = loadOrCreateSecret();
        console.log('');
        console.log('WARNING: JWT Secret (keep this private!):');
        console.log(secret);
      }

      break;
    }

    case 'verify': {
      const token = positional[1];
      if (!token) {
        console.error('Error: Please provide a token to verify.');
        console.error('Usage: art-keygen verify <token>');
        process.exit(1);
      }

      const secret = loadOrCreateSecret();
      if (!secret) {
        console.error('Error: No JWT secret found. Run "art-keygen init" first.');
        process.exit(1);
      }

      try {
        const decoded = jwt.verify(token, secret);
        console.log('Token is valid.');
        console.log('Payload:');
        console.log(JSON.stringify(decoded, null, 2));
      } catch (err) {
        console.log('Token is invalid:', err.message);
        process.exit(1);
      }
      break;
    }

    case 'help':
    case '--help':
    case '-h': {
      printUsage();
      break;
    }

    default: {
      console.error(`Unknown command: ${command}`);
      console.error('Run "art-keygen help" for usage information.');
      process.exit(1);
    }
  }
}

main().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
