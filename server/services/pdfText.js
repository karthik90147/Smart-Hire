const fs = require('fs');
const { PDFParse } = require('pdf-parse');

async function extractPdfText(filePath) {
  const parser = new PDFParse({ data: fs.readFileSync(filePath) });
  try {
    const result = await parser.getText();

    const cleanedText = result.text
      .replace(/^-- \d+ of \d+ --$/gm, '')
      
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return cleanedText;
  } finally {
    await parser.destroy(); 
  }
}

module.exports = { extractPdfText };
