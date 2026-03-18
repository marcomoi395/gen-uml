const plantumlEncoder = require("plantuml-encoder");
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

function encodeKrokiText(text) {
  const compressed = zlib.deflateSync(Buffer.from(text, "utf8"));
  return compressed
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function downloadImage(url, outputPath) {
  const response = await axios({
    method: "get",
    url,
    responseType: "stream",
    timeout: 30000,
  });

  const writer = fs.createWriteStream(outputPath);
  response.data.pipe(writer);

  return new Promise((resolve, reject) => {
    writer.on("finish", () => resolve());
    writer.on("error", reject);
  });
}

/**
 * Generate PlantUML image from code and save to file
 * @param {string} pumlCode - PlantUML source code
 * @param {string} outputPath - Full path where to save the image
 * @returns {Promise<void>}
 */
async function generatePlantUMLImage(pumlCode, outputPath) {
  try {
    const encoded = plantumlEncoder.encode(pumlCode);
    const url = `http://www.plantuml.com/plantuml/png/${encoded}`;
    await downloadImage(url, outputPath);
  } catch (error) {
    throw new Error(`Failed to generate PlantUML image: ${error.message}`);
  }
}

/**
 * Generate Mermaid image from code and save to file
 * @param {string} mermaidCode - Mermaid source code
 * @param {string} outputPath - Full path where to save the image
 * @returns {Promise<void>}
 */
async function generateMermaidImage(mermaidCode, outputPath) {
  try {
    const encoded = encodeKrokiText(mermaidCode);
    const url = `https://kroki.io/mermaid/png/${encoded}`;
    await downloadImage(url, outputPath);
  } catch (error) {
    throw new Error(`Failed to generate Mermaid image: ${error.message}`);
  }
}

/**
 * Generate multiple diagram images
 * @param {Array} blocks - Array of { code, type, heading, lineNumber }
 * @param {string} outputDir - Directory to save images
 * @returns {Promise<Array>} Array of generated file paths
 */
async function generateBatch(blocks, outputDir) {
  const results = [];
  const {
    toKebabCase,
    sanitizeFilename,
    getUniqueFilePath,
  } = require("./utils");

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const type = block.type || "plantuml";
    const baseFileName = toKebabCase(block.heading);
    const fileName = sanitizeFilename(baseFileName) || `diagram_${i + 1}`;
    let outputPath = path.join(outputDir, `${fileName}.png`);

    // Check for duplicates and get unique path
    outputPath = getUniqueFilePath(outputPath);

    try {
      console.log(`  Generating (${type}): ${path.basename(outputPath)}`);

      if (type === "plantuml") {
        await generatePlantUMLImage(block.code, outputPath);
      } else if (type === "mermaid") {
        await generateMermaidImage(block.code, outputPath);
      } else {
        throw new Error(`Unsupported diagram type: ${type}`);
      }

      console.log(`  ✅ Saved: ${outputPath}`);
      results.push({ success: true, path: outputPath });
    } catch (error) {
      console.error(`  ❌ Error: ${error.message}`);
      results.push({ success: false, path: outputPath, error: error.message });
    }
  }

  return results;
}

module.exports = {
  generatePlantUMLImage,
  generateMermaidImage,
  generateBatch,
};
