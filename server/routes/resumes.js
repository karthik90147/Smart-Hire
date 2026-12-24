  const express = require('express');
  const multer = require('multer');
  const crypto = require('crypto');
  const path = require('path');
  const fs = require('fs');
  const auth = require('../middleware/auth');
  const allowRoles = require('../middleware/role');
  const Resume = require('../models/Resume');
  const { extractPdfText } = require('../services/pdfText');
  const router = express.Router();

  const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  const upload = multer({
    storage: multer.diskStorage({
      destination: UPLOAD_DIR,
      filename: (req, file, cb) => cb(null, crypto.randomUUID() + '.pdf'),
    }),
    limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
    fileFilter: (req, file, cb) => {
      if (file.mimetype === 'application/pdf') {
        cb(null, true);
      } else {
        cb(new Error('Only PDF files are allowed'));
      }
    },
  });

  router.post('/', auth, allowRoles('candidate'), (req, res) => {
    upload.single('resume')(req, res, async (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message : 'File size exceeds 2 MB limit' });
        }
        return res.status(400).json({ message: err.message });
      }
      if (!req.file) {
        return res.status(400).json({ message: 'Please attach a PDF in the "resume" field' });
      }

          const header = fs.readFileSync(req.file.path).subarray(0, 4).toString();
    if (header !== '%PDF') {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Not a valid PDF' });
    }

    // ---- NEW: read the text inside the PDF ----
    let text = '';
    try {
      text = await extractPdfText(req.file.path);
    } catch (e) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Could not read this PDF' });
    }

    if (text.length < 50) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        message: 'No readable text found. Scanned or image-only PDFs are not supported yet.',
      });
    }
    // ---- END NEW ----

    const resume = new Resume({
      candidate: req.user.id,
      fileName: req.file.originalname,
      storedName: req.file.filename,
      fileSize: req.file.size,
      extractedText: text,          // <- NEW line
    });

     try {
  await resume.save();
  const { extractedText, ...safeResume } = resume.toObject();
  res.status(201).json(safeResume);
} catch (err) {
  fs.unlinkSync(req.file.path);
  res.status(500).json({ message: 'Failed to save resume' });
}
    });
  });

router.get('/mine', auth, allowRoles('candidate'), async (req, res) => {
  try {
    const resumes = await Resume.find({ candidate: req.user.id }).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});
  module.exports = router;