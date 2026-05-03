# Changelog

Evolution history of this repository. Newest entries at the top.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). SemVer will be applied once the first official release ships.

---

## [Unreleased]

### Added
- 17 `sy-game-design-*` skills serving any game project via the pack-injection mechanism
- Pack mechanism (`_shared-examples/blank-pack/`): framework / visual-vocabulary / player-segments / tone / exec-env / image-gen / rules
- Phase 7 fork orchestration: 🅐 Proposal path (Word) / 🅑 Executable path (7 docs) / 🅒 Both
- Role degradation matrix: when an `exec-env.md` role field is missing, the corresponding skill auto-downgrades its output granularity
- Whitebox prototype skill `sy-game-design-3js-mvp` (Three.js + HTML/CSS overlay, 4 modes: LEVEL / UI / FIXED_CAM / HYBRID)
- Image-gen routing without lock-in: `pack.image-gen.md` routing, supports primary + fallback chain, API keys stored as env-var names only
- LICENSE (MIT) / CONTRIBUTING.md / .gitignore / full README

### Design Decisions
- **Skeletonized, not multi-style preset** — all project-specific content (palette / player personas / evaluation dimensions / engineering constraints) is brought by the user via pack; skills own only the process
- **Optional skills skipped by default** (`impression-tagging`) — only invoked on explicit user request
- **`player-comments` distinguishes project state** — launched projects use WebSearch for real community anchors; pre-launch projects infer from pack
- **`dev-plan` does not estimate hours** — AI estimates are unreliable; left blank for the TL/PM to fill
- **`system-spec` is the executable-path mixer** — the other 5 parallel skills read inputs from spec's section 8 "downstream hints", avoiding re-reading the full doc
- **Prototype skill generates icons at runtime** — no art assets bundled; the visual pack drives `pack.image-gen` config to generate icons on demand
- **API keys never written to files** — only `api_key_env` (an env-var name) is stored; the skill reads the env var at runtime
