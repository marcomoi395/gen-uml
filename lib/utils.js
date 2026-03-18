/**
 * Convert text to kebab-case
 * @param {string} text - Input text
 * @returns {string} kebab-case version
 */
function toKebabCase(text) {
  if (!text) return "";
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-") // spaces to hyphens
    .replace(/[^\w-]/g, "") // remove non-alphanumeric except hyphens
    .replace(/-+/g, "-") // collapse multiple hyphens
    .replace(/^-|-$/g, ""); // trim hyphens at ends
}

/**
 * Sanitize filename (remove invalid chars for filesystems)
 * @param {string} filename - Input filename
 * @returns {string} sanitized filename
 */
function sanitizeFilename(filename) {
  return filename.replace(/[<>:"/\\|?*]/g, "_");
}

/**
 * Check if heading level is valid
 * @param {string} line - Line to check
 * @returns {number} heading level (1-6) or 0 if not a heading
 */
function getHeadingLevel(line) {
  const match = line.match(/^(#{1,6})\s/);
  return match ? match[1].length : 0;
}

/**
 * Extract heading text from line
 * @param {string} line - Heading line
 * @returns {string} heading text without # symbols
 */
function extractHeadingText(line) {
  return line.replace(/^#+\s+/, "").trim();
}

/**
 * Get unique filename by appending counter if file exists
 * @param {string} filePath - Full path to desired filename
 * @returns {string} unique filepath (appends _1, _2, etc if needed)
 */
function getUniqueFilePath(filePath) {
  const fs = require("fs");
  const path = require("path");

  if (!fs.existsSync(filePath)) {
    return filePath;
  }

  const dir = path.dirname(filePath);
  const ext = path.extname(filePath);
  const base = path.basename(filePath, ext);

  let counter = 1;
  let newPath;

  while (true) {
    newPath = path.join(dir, `${base}_${counter}${ext}`);
    if (!fs.existsSync(newPath)) {
      return newPath;
    }
    counter++;
  }
}

module.exports = {
  toKebabCase,
  sanitizeFilename,
  getHeadingLevel,
  extractHeadingText,
  getUniqueFilePath,
};
