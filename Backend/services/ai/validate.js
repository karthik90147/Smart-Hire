
function cleanList(value, name, maxItems = 10) {
  if (!Array.isArray(value)) {
    throw new Error(`AI field "${name}" must be a list`);
  }

  return value
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim().slice(0, 200))
    .filter(Boolean)
    .slice(0, maxItems);
}
module.exports = { cleanList };