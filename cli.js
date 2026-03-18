#!/usr/bin/env node

const { program } = require("commander");
const fs = require("fs");
const path = require("path");
const { extractDiagramBlocks } = require("./lib/markdown-parser");
const { generateBatch } = require("./lib/plantuml-generator");

const version = require("./package.json").version;

program
  .version(version)
  .description(
    "Extract PlantUML and Mermaid diagrams from Markdown files and generate PNG images",
  )
  .argument("<markdown-file>", "Path to markdown file")
  .option(
    "-o, --output <dir>",
    "Output directory (defaults to markdown file directory)",
  )
  .option("-v, --verbose", "Show detailed output")
  .action(async (markdownFile, options) => {
    try {
      // Resolve file path
      const filePath = path.resolve(markdownFile);

      if (!fs.existsSync(filePath)) {
        console.error(`❌ Error: File not found: ${filePath}`);
        process.exit(1);
      }

      if (!filePath.endsWith(".md") && !filePath.endsWith(".markdown")) {
        console.error(
          "❌ Error: File must be a markdown file (.md or .markdown)",
        );
        process.exit(1);
      }

      // Extract blocks
      const { blocks, directory } = extractDiagramBlocks(filePath);

      if (blocks.length === 0) {
        console.log("ℹ️  No PlantUML/Mermaid blocks found in the markdown file.");
        process.exit(0);
      }

      console.log(
        `📄 Found ${blocks.length} diagram block(s) (PlantUML/Mermaid) in: ${markdownFile}`,
      );

      if (options.verbose) {
        blocks.forEach((block, idx) => {
          console.log(
            `  [${idx + 1}] Type: ${block.type} | Heading: "${block.heading}" (Line: ${block.lineNumber})`,
          );
        });
      }

      // Determine output directory
      const outputDir = options.output
        ? path.resolve(options.output)
        : directory;

      // Ensure output directory exists
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // Generate images
      console.log(`\n🖼️  Generating images in: ${outputDir}\n`);
      const results = await generateBatch(blocks, outputDir);

      // Summary
      console.log("\n📊 Summary:");
      const successful = results.filter((r) => r.success).length;
      const failed = results.filter((r) => !r.success).length;
      console.log(`  ✅ Successful: ${successful}`);
      if (failed > 0) {
        console.log(`  ❌ Failed: ${failed}`);
      }

      if (failed === 0) {
        console.log("\n✨ All diagrams generated successfully!");
      }

      process.exit(failed > 0 ? 1 : 0);
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
      if (options.verbose) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

program.parse(process.argv);

if (process.argv.length < 3) {
  program.help();
}
