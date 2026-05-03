---
name: sy-game-design-impression-tagging
description: Use when the user wants to batch-analyze game-design impression docs for inter-document relationships and write Obsidian-style back-links. Triggers include "给印象文档打标签" "分析印象文档关系" "创建印象文档双链" "更新印象文档图谱". Identifies 4 relation types (功能联动 / 进阶功能 / 系统冲突 / 设计冲突), supports dry-run preview, and appends `## 关系图谱` section to each doc with bi-directional consistency guarantee. Target directory is configurable per invocation.
---

# Impression Document Relation Graph Tagging Skill

Batch analyze semantic relationships between impression documents, and write an Obsidian double-link section at the end of each document.
Relation types are defined in `references/relation-types.md`; read and compare when using.

This skill does not depend on project style pack and can be used independently. However, if the pack defines **design philosophy principles** (e.g., "this project encourages/avoid s which design tensions"), they can be used as a reference for "design conflict" determination.

---

## Workflow Overview

```
User request
  ↓
Step 1 · Target directory decision (AskUserQuestion)
  ↓
Step 2 · Scan directory + scope decision (full/incremental/new-only)
  ↓
Step 3 · Analyze relationships (based on relation-types.md)
  ↓
Step 4 · Dry-run preview (which files will change, sections to add/remove)
  ↓
Step 5 · Only write after user confirmation
  ↓
Step 6 · Bi-directional consistency check + conflict reporting
```

**Core design**: The dry-run in Step 4 is **not skippable** — this skill modifies multiple documents in batch, and the risk of **directly overwriting** user's historical writing is too high. The user must see "what will happen" first.

---

## Step 1 · Target Directory Decision

```
question: "Which directory's impression documents should be scanned?"
header: "Scan Directory"
options:
  - label: "{Project Workspace}\\impression\\ (Recommended)"
    description: "Standard location at the same root as sy-game-design-impression output."
  - label: "Custom historical document directory"
    description: "Compatible with existing Obsidian vaults or other document libraries."
  - label: "Manually specify path"
    description: "You provide the absolute path."
multiSelect: false
```

If the directory does not exist or is empty, **do not create it**; report to the user: "No impression documents found in the directory."

---

## Step 2 · Scan + Scope Decision

### 2.1 Scan

- Read all impression `.md` files in the target directory (match by project naming convention, e.g., `*_印象预案.md`)
- Extract from each document: filename, title, core section content
- Check whether each document already has a `## 关系图谱` or `## 五、关系图谱` section

### 2.2 Scope Decision

```
question: "Scanned {N} impression documents, of which {M} already have relation graphs. Scope for this tagging?"
header: "Tagging Scope"
options:
  - label: "Full recalculation of all {N} documents (Recommended)"
    description: "Old relation graphs will be fully overwritten, new relations will be written bi-directionally. Suitable when several new documents have been added."
  - label: "Only tag the {N-M} new documents without existing graphs"
    description: "Incremental mode: documents with existing relation graphs are left unchanged; only supplement graphs for new documents."
  - label: "Only recalculate specific ones I designate"
    description: "Tell me which ones (filename or number)."
multiSelect: false
```

---

## Step 3 · Relationship Analysis

Read `references/relation-types.md`, analyze each pair of documents according to its 4 judgment criteria.

### Analysis Focus

- **"Impression Goals" and "Impression Notes"** sections define core design intent
- **"White-Box Prototype Plan" or corresponding sections** reve al specific implementation mechanisms
- **Scoring dimension hit similarity** (if pack defines scoring dimensions):
  - Two systems with the same dominant dimension → possibly "system conflict" or "advanced feature"
  - Two systems with complementary dominant dimensions → possibly "feature linkage"
- Differences between different directions may hint at conflict points
- Documents belonging to the same experience domain (creation / social / exploration / competition / nurturing) are more likely to have relationships

### Conservative Principle

**When in doubt, rather not tag than tag wrong**. Wrong conflict tags make users misjudge risks; wrong linkage tags create design illusions.

---

## Step 4 · Dry-Run Preview (Not Skippable)

After analysis is complete, **do not write to files directly**. First output a dry-run report in the conversation:

```markdown
## Dry-Run Preview

### This round will modify {X} files

**File 1**: 【v0.1】{Project Prefix}_Home System_Impression.md
  Current status: already has relation graph (4 relations)
  Action: First delete old `## 关系图谱` section, then append new section
  New relation count: 6 (+2)
  New relations:
    - Feature linkage → [[【v0.2】{Project Prefix}_Workshop_Impression]]
    - Design conflict → [[【v0.1】{Project Prefix}_Arena_Impression]]
  Deleted relations:
    - (none)

**File 2**: 【v0.1】{Project Prefix}_Workshop_Impression.md
  Current status: no relation graph
  Action: Append `## 关系图谱` section at end of document
  New relation count: 3

...

### This round will NOT modify {Y} files

(list filenames)

### Bi-directional consistency issues

(if analysis finds A and B have contradictory tags, e.g., A→B is "linkage" but B→A is judged "conflict", list the conflicting items,
wait for user judgment, do not decide on own)
```

### Post Dry-Run Inquiry

```
question: "The above are the changes about to be written. Confirm write?"
header: "Confirm Write"
options:
  - label: "Confirm, write all (Recommended)"
    description: "Write to all files as shown in the preview."
  - label: "First only write the new ones; I'll review the ones with existing graphs later"
    description: "Only process files without relation graphs, avoid overwriting old tags."
  - label: "Cancel, do not write for now"
    description: "Dry-run report preserved; user decides later."
multiSelect: false
```

**Do not write during the dry-run phase**. Wait until the user explicitly selects "Confirm Write."

---

## Step 5 · Write

After user confirmation, execute the actual write:

### Write Process

For each document to be modified:

1. **Backup reminder**: If this round will delete an existing section, mention in conversation first: "I'll keep a backup of the original section content in the conversation in case of accidental deletion"
2. **Read full text**
3. **If old relation graph exists**: Find the `## 关系图谱` or `## 五、关系图谱` section, delete from that heading to end of document (or next same-level/higher-level heading)
4. **Append new section**: Write according to the format in `references/relation-types.md` section 6

### Output Section Template

```markdown

---

## 关系图谱

> The following double links are for Obsidian Graph View, displaying this plan's associative relationships with other impression plans.

### Feature Linkage
- [[【v0.1】{Project Prefix}_XX_XXXX_Impression]] — one-sentence explanation (≤30 chars)

### Advanced Feature
- [[【v0.1】{Project Prefix}_XX_XXXX_Impression]] — one-sentence explanation

### ⚠️ System Conflict
- [[【v0.1】{Project Prefix}_XX_XXXX_Impression]] — one-sentence explanation

### ⚠️ Design Conflict
- [[【v0.1】{Project Prefix}_XX_XXXX_Impression]] — one-sentence explanation
```

### Format Rules

- **Only write relation types that actually exist for the document**; do not write empty headings for types that don't apply
- Each link must be accompanied by a one-sentence explanation (after `—`)
- Double-link format is `[[filename without .md]]`
- Section heading is fixed as `## 关系图谱` (level-2)
- Each relation type is a level-3 heading

---

## Step 6 · Bi-Directional Consistency Check

After all writes are complete, **scan all files again** to check bi-directional consistency:

- A tags "linkage B" → B must have "linkage A"
- A tags "advanced B" → B must have "basic A" (or equivalent wording)
- A tags "conflict B" → B must have "conflict A"

**If any are missing, supplement with another round of writing**. After supplementing, check once more until all are consistent.

### Conflict Handling

If contradictory statements are found on both sides (e.g., A tags "linkage", B tags "system conflict"):
- **Do not adjudicate on own**
- List the contradictory items in the final report
- Suggest to the user: "The relationship judgment between these two documents is inconsistent; requires your review and decision"

---

## Self-Check List

Check after everything is complete:

- [ ] Target directory was chosen by user in Step 1, not hardcoded by AI
- [ ] Step 4 dry-run report was displayed, user nodded "confirm write"
- [ ] Before deleting old relation sections, a backup was mentioned in conversation
- [ ] Each new section only writes relation types that actually exist
- [ ] Each link has a one-sentence explanation (≤30 chars)
- [ ] Double-link format `[[filename without .md]]` is correct
- [ ] Step 6 bi-directional consistency check passed
- [ ] Contradictory items listed to user, not adjudicated on own

---

## What Not To Do

- **Do not**: Create new impression documents (let `sy-game-design-impression` do that)
- **Do not**: Rewrite impression document body content (only operate on the `## 关系图谱` section)
- **Do not**: Write directly without dry-run (absolute)
- **Do not**: Cross-directory document relationship analysis (only scan one directory at a time)
