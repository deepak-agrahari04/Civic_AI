const fs = require('node:fs');
const { pipeline } = require('node:stream/promises');
const mongoose = require('mongoose');

function evidenceBucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'evidence' });
}

async function persistEvidence(req, res, next) {
  if (process.env.UPLOAD_STORAGE !== 'gridfs') return next();
  const files = req.files || (req.file ? [req.file] : []);
  // Image analysis still needs its temporary local copy while handling the request.
  res.once('close', () => {
    for (const file of files) fs.unlink(file.path, () => {});
  });
  try {
    for (const file of files) {
      const upload = evidenceBucket().openUploadStream(file.filename, { metadata: { mime: file.mimetype } });
      await pipeline(fs.createReadStream(file.path), upload);
    }
    next();
  } catch (err) {
    next(err);
  }
}

async function serveEvidence(req, res, next) {
  try {
    const bucket = evidenceBucket();
    const file = await bucket.find({ filename: req.params.filename }).limit(1).next();
    if (!file) return next();
    res.set('Content-Security-Policy', "sandbox; default-src 'none'");
    res.type(file.metadata?.mime || 'application/octet-stream').set('Content-Length', String(file.length));
    if (req.method === 'HEAD') return res.end();
    await pipeline(bucket.openDownloadStream(file._id), res);
  } catch (err) {
    next(err);
  }
}

module.exports = { persistEvidence, serveEvidence };
