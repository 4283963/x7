const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ALGORITHM = 'aes-256-ctr';
const KEY_PATH = path.join(__dirname, '..', '..', '.encryption-key');

function loadEncryptionKey() {
  if (!fs.existsSync(KEY_PATH)) {
    throw new Error(
      'Encryption key not found. Run "npm run generate-key" to create one.'
    );
  }
  const keyHex = fs.readFileSync(KEY_PATH, 'utf8').trim();
  return Buffer.from(keyHex, 'hex');
}

function generateEncryptionKey() {
  const key = crypto.randomBytes(32);
  return key.toString('hex');
}

function encryptFile(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const key = loadEncryptionKey();
    const iv = crypto.randomBytes(16);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    const input = fs.createReadStream(inputPath);
    const output = fs.createWriteStream(outputPath);

    output.write(iv);

    input.pipe(cipher).pipe(output);

    output.on('finish', () => resolve());
    output.on('error', reject);
    input.on('error', reject);
  });
}

function getDecryptedStream(filePath) {
  const key = loadEncryptionKey();
  const fd = fs.openSync(filePath, 'r');

  const iv = Buffer.alloc(16);
  fs.readSync(fd, iv, 0, 16, 0);

  const fileSize = fs.fstatSync(fd).size;
  const encryptedStream = fs.createReadStream(filePath, {
    start: 16,
    highWaterMark: 64 * 1024,
  });

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);

  encryptedStream.on('error', (err) => {
    decipher.destroy(err);
  });

  const decryptedStream = encryptedStream.pipe(decipher);

  decryptedStream.on('close', () => {
    fs.closeSync(fd);
  });

  return decryptedStream;
}

function getDecryptedBuffer(filePath) {
  return new Promise((resolve, reject) => {
    const key = loadEncryptionKey();
    const fileBuffer = fs.readFileSync(filePath);
    const iv = fileBuffer.subarray(0, 16);
    const encryptedData = fileBuffer.subarray(16);

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);

    const chunks = [];
    decipher.on('data', (chunk) => chunks.push(chunk));
    decipher.on('end', () => resolve(Buffer.concat(chunks)));
    decipher.on('error', reject);

    decipher.write(encryptedData);
    decipher.end();
  });
}

module.exports = {
  loadEncryptionKey,
  generateEncryptionKey,
  encryptFile,
  getDecryptedStream,
  getDecryptedBuffer,
};
