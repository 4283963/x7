const express = require('express');
const multer = require('multer');
const path = require('path');
const {
  storeFile,
  getFileMeta,
  listFiles,
  deleteFile,
  getDecryptedFile,
  getDecryptedFileStream,
  ensureDirs,
} = require('./storage');
const { authMiddleware, verifyToken } = require('./auth');

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, '..', 'storage', 'uploads'),
  limits: { fileSize: 50 * 1024 * 1024 },
});

router.post('/upload', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const meta = await storeFile(
      req.file.path,
      req.file.originalname,
      req.file.mimetype
    );

    res.json({
      id: meta.id,
      originalName: meta.originalName,
      mimeType: meta.mimeType,
      uploadedAt: meta.uploadedAt,
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to store file' });
  }
});

router.get('/files', authMiddleware, (req, res) => {
  try {
    const files = listFiles();
    res.json(files);
  } catch (err) {
    console.error('List files error:', err);
    res.status(500).json({ error: 'Failed to list files' });
  }
});

router.get('/files/:id', authMiddleware, (req, res) => {
  try {
    const meta = getFileMeta(req.params.id);
    if (!meta) {
      return res.status(404).json({ error: 'File not found' });
    }
    res.json(meta);
  } catch (err) {
    console.error('Get file meta error:', err);
    res.status(500).json({ error: 'Failed to get file info' });
  }
});

router.get('/files/:id/raw', async (req, res) => {
  const token = req.query.token;
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const result = verifyToken(token);
  if (!result.valid) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const scope = result.payload.scope;
  const fileId = req.params.id;

  if (scope !== 'all' && scope !== fileId) {
    return res.status(403).json({ error: 'Token does not grant access to this file' });
  }

  try {
    const meta = getFileMeta(fileId);
    if (!meta) {
      return res.status(404).json({ error: 'File not found' });
    }

    const stream = getDecryptedFileStream(fileId);
    if (!stream) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.setHeader('Content-Type', meta.mimeType);
    res.setHeader('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Range');

    stream.on('error', (err) => {
      console.error('Stream error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to serve file' });
      } else {
        res.end();
      }
    });

    stream.pipe(res);
  } catch (err) {
    console.error('Serve file error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to serve file' });
    }
  }
});

router.delete('/files/:id', authMiddleware, (req, res) => {
  try {
    const deleted = deleteFile(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'File not found' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Delete file error:', err);
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'art-vault' });
});

router.get('/user/info', authMiddleware, (req, res) => {
  try {
    const ip = req.headers['x-forwarded-for'] ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      (req.connection.socket && req.connection.socket.remoteAddress) ||
      'unknown';

    const cleanIp = Array.isArray(ip) ? ip[0] : ip;
    const formattedIp = cleanIp.includes('::ffff:')
      ? cleanIp.replace('::ffff:', '')
      : cleanIp;

    const payload = req.tokenPayload || {};
    const username = payload.username || `user-${(payload.jti || 'anon').substring(0, 8)}`;

    res.json({
      username,
      ip: formattedIp,
      scope: payload.scope,
      issuedAt: payload.iat,
      expiresAt: payload.exp,
    });
  } catch (err) {
    console.error('Get user info error:', err);
    res.status(500).json({ error: 'Failed to get user info' });
  }
});

module.exports = router;
