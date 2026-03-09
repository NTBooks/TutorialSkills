---
name: skill-create
description: Creates new Cursor skills following the Anthropic SKILL.md specification. Use when creating, writing, or authoring a new skill, or when organizing skills with scripts in subfolders.
metadata:
  tags: skill-authoring
---

# Create Skills (Anthropic Specification)

## Overview

Creates Cursor skills that follow the [SKILL.md specification](https://agentskills.io/specification) (Anthropic / agentskills.io). Skills are folders with `SKILL.md` and optional subfolders for scripts and reference files.

## When to Use

- User wants to create a new skill
- User asks about skill structure, best practices, or SKILL.md format
- User needs to add scripts to a skill — **always** put them in the skill's `scripts/` subfolder, never at project root

## Directory Layout (Required)

Every skill uses this structure. **Scripts belong inside the skill folder**, not at project root:

```
.cursor/skills/skill-name/
├── SKILL.md              # Required - main instructions, YAML frontmatter
├── scripts/              # Optional - utility scripts for this skill only
│   ├── helper.js
│   └── validate.py
├── reference.md          # Optional - detailed docs (progressive disclosure)
└── examples.md           # Optional - usage examples
```

**Rule**: Scripts that support a skill live in `.cursor/skills/<skill-name>/scripts/`. Never create a top-level `scripts/` folder at project root for skill-related code.

## Storage Locations

| Type    | Path                 | Scope                          |
|---------|----------------------|--------------------------------|
| Project | `.cursor/skills/`    | Shared via git with the repo   |
| Personal| `~/.cursor/skills/` | Available across all projects  |

**Never** create skills in `~/.cursor/skills-cursor/` — that directory is reserved for Cursor's built-in skills.

## SKILL.md Structure

### Frontmatter (required)

```yaml
---
name: skill-name          # lowercase, hyphens, max 64 chars
description: What the skill does and when to activate it. Max 1024 chars.
---
```

### Body

- Clear step-by-step instructions
- Reference scripts with paths like `scripts/<script>.js` (relative to the skill folder)
- Use progressive disclosure: link to `reference.md` or `examples.md` for detail

## Script Paths (Portable)

Scripts should resolve the **project root** (where the user is working) using `process.cwd()` so skills work when installed in any project or in `~/.cursor/skills/`:

```javascript
const ROOT = process.env.PROJECT_ROOT || process.env.WORKSPACE_ROOT || process.cwd();
```

- `process.cwd()` = directory from which the script was run (typically project root)
- `PROJECT_ROOT` / `WORKSPACE_ROOT` = optional env override (e.g. when Cursor runs from a different cwd)

**Shared functionality**: Check for sibling skills instead of duplicating code. Resolve the path and use it if present:

```javascript
const __dirname = path.dirname(fileURLToPath(import.meta.url));
function findSiblingSkillScript(skillName, scriptName) {
  const p = path.join(__dirname, "..", "..", skillName, "scripts", scriptName);
  return fs.existsSync(p) ? p : null;
}
// If found, spawn or import; if not, throw a clear error: "X skill required. Install as sibling."
```

Use relative paths in SKILL.md cross-references: `[other-skill](../other-skill/SKILL.md)`.

**Intermediate assets**: Use a temp folder for files that are temporary within a run (erased regions, caches, etc.):

```javascript
import os from "node:os";
const TEMP_DIR = path.join(os.tmpdir(), "cursor-skills", "skill-name");
```

## Progressive Disclosure

Skills use a three-phase loading model:

1. **Discovery** — Agent reads only `name` and `description` (~100 tokens)
2. **Activation** — Full SKILL.md loaded when task matches (<5000 tokens)
3. **Execution** — Agent follows instructions, loads referenced files as needed

Keep SKILL.md under 500 lines. Put long reference material in `reference.md` or `examples.md`.

## Checklist for New Skills

- [ ] Create folder: `.cursor/skills/<skill-name>/`
- [ ] Add `SKILL.md` with `name` and `description` frontmatter
- [ ] If the skill has scripts: create `scripts/` subfolder and put them there
- [ ] Use portable ROOT (`process.cwd()` or env override); use relative paths for cross-skill links
- [ ] Document script usage in SKILL.md
- [ ] Cross-reference related skills in SKILL.md

## Example: Adding a Script to a Skill

**Wrong** (scripts at root):
```
scripts/
  my-util.js
.cursor/skills/my-skill/
  SKILL.md
```

**Correct** (scripts with skill):
```
.cursor/skills/my-skill/
  SKILL.md
  scripts/
    my-util.js
```
