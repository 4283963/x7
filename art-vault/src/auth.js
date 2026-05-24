const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const JWT_SECRET_PATH = path.join(__dirname, '..', '..', '.jwt-secret');

function loadJwtSecret() {
  if (!fs.existsSync(JWT_SECRET_PATH)) {
    throw new Error(
      'JWT secret not found. Run "art-keygen init" to create one.'
    );
  }
  return fs.readFileSync(JWT_SECRET_PATH, 'utf8').trim();
}

function generateJwtSecret() {
  return require('crypto').randomBytes(64).toString('hex');
}

function verifyToken(token) {
  try {
    const secret = loadJwtSecret();
    const decoded = jwt.verify(token, secret, {
      clockTolerance: 30,
      ignoreExpiration: false,
      ignoreNotBefore: false,
    });
    return { valid: true, payload: decoded };
  } catch (err) {
    return { valid: false, error: err.message };
  }
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.substring(7)
    : null;

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const result = verifyToken(token);
  if (!result.valid) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  req.tokenPayload = result.payload;
  next();
}

module.exports = {
  loadJwtSecret,
  generateJwtSecret,
  verifyToken,
  authMiddleware,
  JWT_SECRET_PATH,
};
