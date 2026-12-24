const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  candidate :{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: { type: String, required: true },
  storedName: { type: String, required: true },
  fileSize: { type: Number, required: true },
  extractedText: { type: String, select: false },
}, { timestamps: true }
);
module.exports = mongoose.model('Resume', resumeSchema);