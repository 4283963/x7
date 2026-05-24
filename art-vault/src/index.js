const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { ensureDirs } = require('./storage');
const { loadEncryptionKey } = require('./crypto');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || '*',
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));

app.use('/api', routes);

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  try {
    ensureDirs();
    loadEncryptionKey();
    console.log('[art-vault] Encryption key loaded');

    app.listen(PORT, () => {
      console.log(`[art-vault] Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
