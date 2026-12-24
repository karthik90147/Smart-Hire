function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function redactPersonalInfo(text, candidateName = '') {
  let out = text;
  out = out.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]');
  out = out.replace(
    /https?:\/\/\S+|www\.\S+|\b(?:linkedin|github|gitlab|twitter|x|instagram|facebook)\.com\S*/gi,
    '[link removed]'
  );
  // phone numbers: digits and separators with at least 10 digits in total
  out = out.replace(/(?<!\w)\+?\d[\d\s().-]{7,}\d(?!\w)/g, (m) =>
    m.replace(/\D/g, '').length >= 10 ? '[phone removed]' : m
  );
  for (const part of candidateName.split(/\s+/).filter((p) => p.length > 1)) {
    out = out.replace(new RegExp(`\\b${escapeRegex(part)}\\b`, 'gi'), '[name removed]');
  }
  return out;
}

module.exports = { redactPersonalInfo };