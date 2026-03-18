# Diagram Markdown CLI

A command-line tool to extract PlantUML and Mermaid diagrams from Markdown files and automatically generate PNG images.

## Features

✨ **Automatic Extraction**: Scans markdown files for `plantuml` and `mermaid` code blocks
📝 **Smart Naming**: Generates filenames from the nearest heading (kebab-case)
🎯 **Batch Processing**: Converts multiple diagrams in one command
💾 **Flexible Output**: Save images in the same directory or custom location
🔄 **No Overwrite**: Appends suffix if file exists (`diagram.png` → `diagram_1.png`)
📊 **Detailed Reporting**: Shows extraction and generation progress

## Installation

```bash
npm install -g plantuml-md
# or for local development
npm install
```

## Usage

### Basic Usage

Convert all PlantUML/Mermaid diagrams in a markdown file:

```bash
plantuml-md your-file.md
```

Or with local installation:

```bash
node cli.js your-file.md
```

### Options

- `-o, --output <dir>` - Specify custom output directory (defaults to markdown file's directory)
- `-v, --verbose` - Show detailed output including line numbers and heading names
- `--help` - Display help message
- `--version` - Show version number

### Examples

```bash
# Convert with default output (same directory as markdown)
plantuml-md docs/architecture.md

# Specify custom output directory
plantuml-md docs/architecture.md -o ./diagrams

# Verbose mode to see all extracted blocks
plantuml-md docs/architecture.md -v

# Combined options
plantuml-md docs/architecture.md -o ./output -v
```

## Markdown Format

Your markdown file can contain PlantUML or Mermaid blocks like this:

```markdown
## My Diagram Title

Here's a diagram showing the flow:

\`\`\`plantuml
@startuml
actor User
participant System
User -> System: Request
System --> User: Response
@enduml
\`\`\`

\`\`\`mermaid
sequenceDiagram
  actor User
  participant API
  User->>API: Login
  API-->>User: JWT
\`\`\`
```

### Naming Convention

The generated filename follows this logic:

1. **If heading exists before the block**: Use heading text converted to kebab-case
   - `## User Authentication Flow` → `user-authentication-flow.png`
   - `# System Architecture` → `system-architecture.png`

2. **If no heading found**: Use sequential naming
   - `diagram_1.png`, `diagram_2.png`, etc.

### Special Characters

- Spaces are converted to hyphens: `User Login` → `user-login`
- Special characters are removed: `User@Login!` → `user-login`
- Multiple hyphens are collapsed: `--diagram--` → `-diagram-`

### Duplicate Filename Handling

If multiple diagrams would have the same filename, the tool automatically appends a counter to prevent overwriting:

```
First run:  system-architecture.png
            system-architecture_1.png
            system-architecture_2.png

Second run: system-architecture_3.png
            system-architecture_4.png
            system-architecture_5.png
```

This ensures all generated files are preserved and no data is lost.

## How It Works

1. **Parse**: Reads the markdown file and identifies PlantUML/Mermaid blocks
2. **Extract**: Pulls out diagram code, its type, and finds the nearest preceding heading
3. **Generate**:
   - PlantUML blocks are sent to `plantuml.com`
   - Mermaid blocks are sent to `kroki.io`
4. **Save**: Stores images in the specified directory with kebab-case names

## Requirements

- Node.js 12+
- Internet connection (uses plantuml.com and kroki.io services)

## Dependencies

- `commander` - CLI framework
- `plantuml-encoder` - PlantUML code encoding
- `axios` - HTTP client for image generation

## Error Handling

The tool provides helpful error messages:

- ❌ File not found errors
- ❌ Invalid file format (non-markdown)
- ❌ Network errors when contacting PlantUML server
- ❌ File write permission issues

## Output

The tool shows a summary after processing:

```
📄 Found 3 diagram block(s) (PlantUML/Mermaid) in: my-file.md
🖼️  Generating images in: /current/directory
  ✅ Saved: /current/directory/user-registration.png
  ✅ Saved: /current/directory/system-flow.png
  ✅ Saved: /current/directory/data-model.png

📊 Summary:
  ✅ Successful: 3

✨ All diagrams generated successfully!
```

## Examples

### Example Markdown File

```markdown
# Architecture Documentation

## System Overview

\`\`\`plantuml
@startuml
!include C4/C4_Context

Person(user, "User", "A user")
System(sys, "System", "The system")

Rel(user, sys, "Uses")
@enduml
\`\`\`

## Database Schema

\`\`\`plantuml
@startuml
!define TABLENAME(name) class name << (T,#FFAAAA) >>

TABLENAME(users) {
id: uuid
name: string
email: string
}

TABLENAME(posts) {
id: uuid
user_id: uuid
title: string
}

users "1" -- "\*" posts
@enduml
\`\`\`
```

Running `plantuml-md docs.md` will generate:

- `system-overview.png`
- `database-schema.png`

## Troubleshooting

### No images generated?

- Ensure markdown file has valid \`\`\`plantuml or \`\`\`mermaid blocks
- Check that you have internet connection (PlantUML/Kroki services are required)

### Permission denied errors?

- Ensure write permissions in output directory
- Try specifying a different output directory with `-o`

### PlantUML server timeout?

- Try again later (external service may be temporarily unavailable)
- Consider using a different PlantUML server by modifying the URL in `lib/plantuml-generator.js`

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!
