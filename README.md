# sy-game-design-skill

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Skills: 16](https://img.shields.io/badge/Skills-16-green.svg)](#16-skills-at-a-glance)
[![Pack-Driven](https://img.shields.io/badge/Style-pack--driven-orange.svg)](#why-pack-driven)
[![中文](https://img.shields.io/badge/lang-中文-red.svg)](README.zh-CN.md)

A **style-agnostic** game-design workflow for Claude Code. From a raw idea to **two deliverables**:

- 🅐 **Proposal Word doc** — for review / pitch
- 🅑 **Executable design pack** — for engineering / art / QA / data teams

Plus an optional 🅒 white-box browser prototype to validate the mechanic loop.

> 中文版:[README.zh-CN.md](README.zh-CN.md)

---

## Install

Clone into Claude Code's skill directory:

```bash
# Global skills (available in every project)
cd ~/.claude/skills
git clone https://github.com/<your-username>/sy-game-design-skill.git
```

Or drop into a single project's `.claude/skills/`.

Claude Code scans `~/.claude/skills/sy-game-design-skill/sy-game-design-*/SKILL.md` on launch and auto-registers all 16 skills.

---

## Quick Start (5 minutes from zero to first design doc)

### Step 1 · Copy the blank pack template

```bash
cp -r _shared-examples/blank-pack ~/my-first-pack
```

(See `_shared-examples/example-pack-garden/` for a fully filled-in example.)

### Step 2 · Fill `framework.md` (minimum viable)

Open `~/my-first-pack/framework.md` and at minimum fill:
- Section 1: Emotional DNA (3–5 keywords)
- Section 2: Evaluation dimensions (3–6 dimensions)

Other files can stay as templates and be filled in later.

### Step 3 · Invoke a skill in Claude Code

```
> Use ~/my-first-pack to draft an "Indoor Garden Renovation" impression doc
```

Claude auto-invokes `sy-game-design-impression`, reads your pack, and produces the doc.

### Step 4 · Going further

| Want to… | Use |
|---|---|
| Compare 3–4 directions | `sy-game-design-impression-more` |
| Predict player community reactions | `sy-game-design-player-comments` |
| Run the full Phase 1–7 pipeline | `sy-game-design-workflow` (orchestrator) |
| Build a browser prototype | `sy-game-design-3js-mvp` (Node 18+) |

---

## Skill Map

```mermaid
flowchart TD
    A[Game design idea] --> impression[sy-game-design-impression<br/>1 impression doc]
    impression --> more[sy-game-design-impression-more<br/>3-4 direction comparison]
    impression -.optional.-> tagging[sy-game-design-impression-tagging<br/>relation graph]
    more --> comments[sy-game-design-player-comments<br/>community sim]
    comments --> Decision{Phase 7<br/>endpoint choice}

    Decision -->|🅐 Proposal| imgprompts[sy-game-design-img-prompts<br/>image prompts]
    imgprompts --> promptsimg[sy-game-design-prompts-to-img<br/>batch render]
    promptsimg --> word[sy-game-design-md-to-word<br/>Word proposal]

    Decision -->|🅑 Executable| spec[sy-game-design-system-spec<br/>system spec · E1 mixer]
    spec --> num[sy-game-design-numbers]
    spec --> ui[sy-game-design-ui-spec]
    spec --> art[sy-game-design-art-brief]
    spec --> qa[sy-game-design-qa-cases]
    spec --> data[sy-game-design-data-points]
    num & ui & art & qa & data --> dev[sy-game-design-dev-plan<br/>dev plan · E3 aggregator]

    spec -.optional prototype.-> mvp[sy-game-design-3js-mvp<br/>Three.js whitebox]

    workflow[sy-game-design-workflow<br/>orchestrator] -.orchestrates all phases.-> Decision

    style impression fill:#FFE0E6
    style spec fill:#E0F0FF
    style word fill:#FFF4D9
    style dev fill:#D9F4E0
    style mvp fill:#F0D9FF
```

---

## 16 Skills at a Glance

### Impression / Proposal Phase (8)

| Skill | Purpose | Pack dependency | Optional? |
|-------|---------|-----------------|-----------|
| `sy-game-design-impression` | Idea → 1 impression doc | framework | Required |
| `sy-game-design-impression-more` | Doc → 3–4 direction comparison | framework | Required |
| `sy-game-design-impression-tagging` | Batch-scan docs → append relation graph | (none) | **Optional, skipped by default** |
| `sy-game-design-img-prompts` | Direction → image prompts | visual | 🅐 path required |
| `sy-game-design-prompts-to-img` | Prompts → batch render | image-gen | 🅐 path required |
| `sy-game-design-md-to-word` | md + images → Word proposal | tone | 🅐 path required |
| `sy-game-design-player-comments` | Doc → community reaction sim | player-segments, tone | Required (uses WebSearch for launched projects) |
| `sy-game-design-workflow` | Full pipeline orchestration (Phase 7 fork) | aggregate | Orchestrator |

### Executable Design Phase (7)

| Skill | Purpose | Pack dependency | Phase |
|-------|---------|-----------------|-------|
| `sy-game-design-system-spec` | Direction → mid-grain system spec (feature tree, flowcharts, state machines, interfaces) | framework + exec-env | 🅑 E1 · core mixer |
| `sy-game-design-numbers` | Numerical spec (growth curves + economy + probability + CSV) | exec-env | 🅑 E2 |
| `sy-game-design-ui-spec` | UI spec (wireframes + page flow + components) | visual (optional) + exec-env | 🅑 E2 |
| `sy-game-design-art-brief` | Art requirement list (ID / spec / hours / deadline) | exec-env | 🅑 E2 |
| `sy-game-design-qa-cases` | QA cases (positive / exception / boundary / perf / regression) | exec-env | 🅑 E2 |
| `sy-game-design-data-points` | Telemetry spec (events / fields / funnels / thresholds) | framework + exec-env | 🅑 E2 |
| `sy-game-design-dev-plan` | Dev plan (dependency graph + scope + risk) | exec-env | 🅑 E3 · aggregator |

### Whitebox Prototype Phase (1, optional)

| Skill | Purpose | Pack dependency | When to use |
|-------|---------|-----------------|-------------|
| `sy-game-design-3js-mvp` | Executable pack → Three.js + HTML/CSS overlay browser prototype | framework + visual + exec-env + image-gen | After 🅑 path; best for UI-driven / single-protagonist gameplay |

The prototype skill ships 4 modes (LEVEL / UI / FIXED_CAM / HYBRID) and a print protocol (`[STATE:` / `[OUTFIT:` / `[GRACEFUL:` / `[DATA:` / `[UI:` / `[PALETTE:` / `[ICON:`) for in-browser mechanic-loop verification.

---

## Why pack-driven

A "game-design workflow" has two layers:

1. **Skeleton layer** — process, decision nodes, templates, scoring mechanism. Shared across projects.
2. **Style layer** — concrete evaluation dimensions, color palette, player personas, tone preferences, engineering constraints. Project-specific.

The traditional approach bakes both layers into one skill, serving exactly one project. This repo splits them:

- **Skills in this directory** = skeleton only
- **Pack** = your project's style + engineering files, injected at call time

You bring your own pack via `framework.md` / `visual-vocabulary.md` / `player-segments.md` / `tone.md` / `exec-env.md` / `image-gen.md` / (optional) `rules/`.

See `_shared-examples/blank-pack/` for the empty template, and `_shared-examples/example-pack-garden/` for a fully filled-in example (a cozy balcony gardening sim).

---

## Two Workflow Endpoints

### 🅐 Proposal Path

```
idea → impression → community sim → iterate → direction locked
                                                 ↓
                          image prompts → batch render → Word proposal
```

**Use when**: pitching to leadership / investors, validating early direction, review meetings.
**Output**: an illustrated Word proposal doc.

### 🅑 Executable Path

```
idea → impression → community sim → iterate → direction locked
                                                 ↓
                              system-spec (core mixer)
                                       │
              ┌───────┬─────────┬──────┼─────────┬──────────┐
              ▼       ▼         ▼      ▼         ▼          ▼
           numbers  ui-spec  art-brief qa-cases data-points
              │       │         │      │         │
              └───────┴─────────┼──────┴─────────┘
                                ▼
                            dev-plan (dep graph + scope + risk)
```

**Use when**: direction locked, entering production, need actionable docs for the team.
**Output**: 7 markdown docs + CSV + Mermaid diagrams.

### 🅒 Both

Run 🅐 for review, then 🅑 for development. Same locked direction, two deliverables.

---

## Dependencies

| Scope | Requires | Required? |
|---|---|---|
| Claude Code | ≥ v1.0 (supports Skill / SKILL.md frontmatter) | ✅ |
| Doc skills (impression / spec / qa / etc.) | Read / Write / Edit / Glob / Grep / AskUserQuestion only | ✅ built-in |
| `sy-game-design-player-comments` | WebSearch / WebFetch (launched-project mode) | ✅ Claude Code built-in |
| `sy-game-design-prompts-to-img` | At least one image-gen skill (`nano-banana-pro` / `gpt-image-2` / your own) | 🅐 path |
| `sy-game-design-md-to-word` | Python 3 + `python-docx` + `requests` | 🅐 path |
| `sy-game-design-3js-mvp` | Node 18+ + `npm`, runtime esbuild + Puppeteer | Prototype phase |

Image-gen skills are **not bundled** here — install separately from the community (e.g. `nano-banana-pro`, `gpt-image-2`) or build your own. Configure routing in `pack.image-gen.md`.

---

## Compatibility

| Platform | Status |
|---|---|
| Windows 10 / 11 (PowerShell + Git Bash) | ✅ primary dev environment |
| macOS 14+ | ⚠️ should work, feedback welcome |
| Linux (Ubuntu 22.04) | ⚠️ should work, feedback welcome |

Skills themselves are Markdown — cross-platform identical. The prototype skill ships both `run.bat` and `run.sh`.

---

## Image Generation Routing (`image-gen.md`)

The 3 image-related skills (`prompts-to-img`, `3js-mvp`, indirectly `img-prompts`) all route through `pack.image-gen.primary.skill_name` — **no specific image model is hardcoded**.

Supported services depend on which image-gen skills you've installed:
- `nano-banana-pro` (Gemini 3 Pro Image, via relay)
- `gpt-image-2` (OpenAI, via relay)
- Any custom `@skill://my-team-image-gen`

API keys are **never written to files** — only `api_key_env` (an environment variable name) is stored, and the image skill reads the env var at runtime. Supports `primary + fallback` chain. See `_shared-examples/blank-pack/image-gen.md`.

---

## Pack Resolution Order

When a skill needs pack content, it resolves in this order:

1. User-passed `pack_path` parameter → skill reads files from that directory
2. User-passed individual file path (e.g. `framework_path`) → overrides the corresponding pack file
3. User-passed inline fields (e.g. `evaluation_dimensions` array) → highest priority, overrides both above

---

## Role Degradation Matrix (Executable Path)

`exec-env.md` lists which team roles your project actually has. Missing roles trigger automatic skill degradation:

| Missing role | Degradation |
|---|---|
| No tech stack filled | Output omits tech-selection advice |
| No numbers designer | `numbers` outputs field list only, no curves/formulas |
| No UI designer | `ui-spec` output merged into `system-spec` |
| No QA | `qa-cases` reframed as "developer self-test checklist" |
| No data analyst | `data-points` only suggests events, no field types |
| No PM | `dev-plan` adds a "team coordination notes" section |
| No MVP/Alpha/Beta dates | `dev-plan` only does scoping, no dates |

---

## Design Principles

- **Skeletonized, not multi-style preset** — all style content brought by the user in pack form, avoiding workflow forks per project.
- **Optional skills skipped by default** (`impression-tagging`) — only invoked on explicit user request.
- **`player-comments` adapts to project state** — launched projects use WebSearch for real community anchors; pre-launch projects infer from pack.
- **`dev-plan` does not estimate hours** — AI is unreliable here; left blank for the TL/PM to fill.
- **`system-spec` is the mixer** — its section 8 "downstream hints" feed the 5 parallel E2 skills, so they don't re-read the full doc.
- **Prototype icons generated at runtime** — no art assets shipped; visual pack drives `pack.image-gen` to produce icons on demand.
- **API keys never written to files** — only `api_key_env` env var name is stored; runtime reads the env var.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Briefly:
- New skill: open an issue first to align on scope
- Bug fix / doc improvement: PR directly
- Always preserve the pack-injection design (no project-specific hardcoding)
- API keys never written to files (only env var names)

---

## License

[MIT](LICENSE)

---

## Acknowledgements

- Claude Code (Anthropic) for the Skill system that makes this composability possible
- The Mermaid project for the diagram support
- Community image-gen skills (`nano-banana-pro` / `gpt-image-2` / others) for solving the image-routing concern this repo deliberately leaves open
