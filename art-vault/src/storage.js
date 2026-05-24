const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { encryptFile, getDecryptedBuffer, getDecryptedStream } = require('./crypto');

const STORAGE_DIR = path.join(__dirname, '..', 'storage');
const META_DIR = path.join(STORAGE_DIR, 'meta');
const FILES_DIR = path.join(STORAGE_DIR, 'files');

function ensureDirs() {
  [STORAGE_DIR, META_DIR, FILES_DIR].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

function getMetaPath(fileId) {
  return path.join(META_DIR, `${fileId}.json`);
}

function getFilePath(fileId) {
  return path.join(FILES_DIR, fileId);
}

async function storeFile(tempPath, originalName, mimeType) {
  ensureDirs();

  const fileId = uuidv4();
  const storedPath = getFilePath(fileId);

  await encryptFile(tempPath, storedPath);

  const meta = {
    id: fileId,
    originalName,
    mimeType,
    uploadedAt: new Date().toISOString(),
    size: fs.statSync(storedPath).size,
  };

  fs.writeFileSync(getMetaPath(fileId), JSON.stringify(meta, null, 2));

  fs.unlinkSync(tempPath);

  return meta;
}

function getFileMeta(fileId) {
  const metaPath = getMetaPath(fileId);
  if (!fs.existsSync(metaPath)) {
    return null;
  }
  return JSON.parse(fs.readFileSync(metaPath, 'utf8'));
}

function listFiles() {
  ensureDirs();
  const files = [];
  const metaFiles = fs.readdirSync(META_DIR).filter((f) => f.endsWith('.json'));

  for (const metaFile of metaFiles) {
    const metaPath = path.join(META_DIR, metaFile);
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    files.push(meta);
  }

  return files.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
}

function deleteFile(fileId) {
  const filePath = getFilePath(fileId);
  const metaPath = getMetaPath(fileId);

  let deleted = false;
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    deleted = true;
  }
  if (fs.existsSync(metaPath)) {
    fs.unlinkSync(metaPath);
    deleted = true;
  }
  return deleted;
}

async function getDecryptedFile(fileId) {
  const filePath = getFilePath(fileId);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  return getDecryptedBuffer(filePath);
}

function getDecryptedFileStream(fileId) {
  const filePath = getFilePath(fileId);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  return getDecryptedStream(filePath);
}

function getStoredFilePath(fileId) {
  return getFilePath(fileId);
}

module.exports = {
  ensureDirs,
  storeFile,
  getFileMeta,
  listFiles,
  deleteFile,
  getDecryptedFile,
  getDecryptedFileStream,
  getStoredFilePath,
};
