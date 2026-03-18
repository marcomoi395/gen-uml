const fs = require("fs");
const path = require("path");
const { getHeadingLevel, extractHeadingText } = require("./utils");

const SUPPORTED_DIAGRAM_TYPES = new Set(["plantuml", "mermaid"]);

function getDiagramTypeFromFence(line) {
  const match = line.trim().match(/^```([a-z0-9_-]+)/i);
  if (!match) return null;

  const normalizedType = match[1].toLowerCase();
  return SUPPORTED_DIAGRAM_TYPES.has(normalizedType) ? normalizedType : null;
}

/**
 * Parse markdown file and extract supported diagram blocks with their nearest headings
 * @param {string} filePath - Path to markdown file
 * @returns {Array} Array of { code, type, heading, lineNumber } objects
 */
function parseMarkdownFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const blocks = [];

  let currentHeading = "";
  let inDiagramBlock = false;
  let currentBlockType = null;
  let blockCode = "";
  let blockStartLine = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (inDiagramBlock) {
      // Detect block end
      if (line.trim().startsWith("```")) {
        inDiagramBlock = false;
        if (blockCode.trim()) {
          blocks.push({
            code: blockCode.trim(),
            type: currentBlockType,
            heading: currentHeading || `diagram_${blocks.length + 1}`,
            lineNumber: blockStartLine + 1,
          });
        }
        currentBlockType = null;
        blockCode = "";
      } else {
        blockCode += line + "\n";
      }
      continue;
    }

    // Track headings
    const headingLevel = getHeadingLevel(line);
    if (headingLevel > 0) {
      currentHeading = extractHeadingText(line);
      continue;
    }

    const blockType = getDiagramTypeFromFence(line);
    if (blockType) {
      inDiagramBlock = true;
      currentBlockType = blockType;
      blockCode = "";
      blockStartLine = i;
      continue;
    }
  }

  return blocks;
}

/**
 * Get all supported diagram blocks from a markdown file with metadata
 * @param {string} filePath - Path to markdown file
 * @returns {Object} { blocks, directory, filename }
 */
function extractDiagramBlocks(filePath) {
  const blocks = parseMarkdownFile(filePath);
  const directory = path.dirname(path.resolve(filePath));
  const filename = path.basename(filePath);

  return {
    blocks,
    directory,
    filename,
  };
}

module.exports = {
  parseMarkdownFile,
  extractDiagramBlocks,
  extractPlantUMLBlocks: extractDiagramBlocks,
};
