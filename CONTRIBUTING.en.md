# Contributing to sy-game-design-skill

Thanks for your interest in contributing. This document defines the contribution workflow, skill structure conventions, and PR standards.

---

## Contribution Types

| Type | Description | Needs PR? |
|---|---|---|
| Bug fix | Typo in SKILL.md / references, broken link, wrong command | ✅ Direct PR |
| New skill | Add a `sy-game-design-XXX/` directory | ✅ Open issue first to align on scope, then PR |
| Improve existing skill | Refine workflow, add decision nodes, update references | ✅ Direct PR (explain motivation) |
| New pack field | Add a new slot to `_shared-examples/blank-pack/` | ✅ Open issue first (affects N skills) |
| New example pack | Add `_shared-examples/<theme>-pack/` | ✅ Direct PR |
| New external integration | New image-gen skill / new engine / new IDE | ✅ Open issue first |
| Documentation improvement | README / CONTRIBUTING / CHANGELOG | ✅ Direct PR |

Contributions that will **not** be accepted:
- Hardcoding project-specific content into skills (violates the pack-routed design)
- Writing API keys / tokens directly to files (only `api_key_env` env-var names are allowed)
- Adding any form of network request for event tracking / user data collection

---

## Skill Structure Conventions

Every `sy-game-design-XXX/` skill must contain:

```
sy-game-design-XXX/
├── SKILL.md           ← required; frontmatter + main workflow body
├── references/        ← recommended; detailed rule files
│   └── *.md
├── templates/         ← optional; copyable scaffold files
└── scripts/           ← optional; helper scripts
```

### Required frontmatter fields in SKILL.md

```yaml
---
name: sy-game-design-XXX               # must use sy- prefix, matching directory name
description: Use when ...              # start with "Use when", list trigger scenarios
allowed-tools: Read Write Edit ...     # explicit allowlist — do not use *
---
```

### Pack injection conventions

- Skills **do not hardcode** project-specific content (palette / player personas / evaluation dimensions, etc.)
- All project-specific content is injected via `pack.{slot}.md`
- When pack is missing, gracefully degrade and explicitly notify the user
- API keys may only be read from the env var named in `pack.image-gen.api_key_env` — **never** written to a file

---

## PR Standards

### Required

1. **PR title**: `[skill-name] one-sentence description of the change`, e.g. `[sy-game-design-numbers] add economic loop example`
2. **PR description**:
   - Motivation (why the change)
   - Change list (which files were modified)
   - Compatibility (does it break existing pack users' workflows?)
3. **Self-check grep**: run the commands below to confirm no hardcoding was introduced:

```bash
# Should have no project-specific names left (if you forked from a specific project, substitute its codename / character names / system IDs)
grep -ri "<your project codename>\|<character name>\|<internal system id>" sy-game-design-*/ _shared-examples/

# Should have no hardcoded absolute paths
grep -rE "D:\\\\_|C:\\\\Users|/Users/[a-z]" sy-game-design-*/ _shared-examples/

# Should have no literal API keys
grep -rE "sk-[a-zA-Z0-9]{20,}|ghp_|hf_[a-zA-Z0-9]{20,}|AIza[a-zA-Z0-9]{20,}" .
```

### Recommended

- For changes to a skill, include a **sample pack output** in the PR description to demonstrate the effect
- When adding or modifying a reference file, add a corresponding row to the "When to read which reference" table in `SKILL.md`

---

## Skill Naming Rules

- Prefix: `sy-game-design-` (fixed)
- Body: lowercase + hyphen-separated, describes the responsibility (e.g. `numbers` / `qa-cases` / `3js-mvp`)
- Total length: ≤ 40 characters
- **No** numbering (avoid implying an ordering)
- **No** project-specific codenames

---

## Opening an Issue

Recommended issue template fields:

```
[Context]: what I was doing (specific skill name + pack type)
[Expected]: the expected behaviour
[Actual]: what I actually saw (include relevant snippets from SKILL.md / references / pack content)
[Environment]: Claude Code version / Node version / OS / other relevant skill versions
```

---

## Code of Conduct

- Address facts, not people.
- Understand review feedback before responding.
- Reject any PR that introduces project-specific coupling (the value of the open-source edition is the skeleton + pack-injection model).
- Reject any PR that writes third-party API keys to files.
