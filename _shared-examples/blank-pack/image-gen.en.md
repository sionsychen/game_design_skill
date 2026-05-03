# Image Generation Config · {Project Name}

> **Filling Guide**: This file defines which image generation service your project uses.
> Image-generation-related skills (`sy-game-design-prompts-to-img` / `sy-game-design-3js-mvp`)
> will route to the corresponding image generation skill based on `skill_name` here.
>
> All fields have default values. **Filling `primary.skill_name` is the minimum requirement**.
>
> If the project does not do image generation (only runs system specs / QA / numbers, pure document skills),
> you can **skip this file**.
> Image generation skills will ask the user whether to continue when the image-gen pack is missing
> (allowing a one-time skill name to be specified temporarily).

---

## 1. Primary (Required, if running image generation)

```yaml
primary:
  skill_name: "{nano-banana-pro | gpt-image-2 | dall-e-3 | midjourney-relay | other}"
  model: "{specific model name, if the skill supports multiple models; leave empty if not needed}"
  api_key_env: "{read from environment variable name, e.g., GEMINI_API_KEY / OPENAI_API_KEY / project custom}"
  default_resolution: "{1K | 2K | 4K | 1024x1024 | ...}"
  quality: "{standard | hd | high | low, per the corresponding skill's fields}"
```

### Field Descriptions

| Field | Required | Purpose |
|-------|-----------|---------|
| `skill_name` | ✅ | Image generation skill routing; image gen skill calls `@skill://${skill_name}` |
| `model` | ❌ | If this skill supports multiple models (e.g., OpenAI has dall-e-3 / gpt-image-2) |
| `api_key_env` | ❌ (if skill has its own KEY management) | Environment variable name; **do NOT write KEY directly**, only write the variable name |
| `default_resolution` | ❌ | Default resolution; used when not explicitly specified in image gen skill call |
| `quality` | ❌ | Quality level; field names vary by API, follow the corresponding skill's documentation |

### Example · nano-banana-pro (Gemini 3 Pro Image, relay)

```yaml
primary:
  skill_name: "nano-banana-pro"
  api_key_env: "YOUR_IMAGE_API_KEY"
  default_resolution: "1K"
  quality: "standard"
```

### Example · gpt-image-2 (OpenAI, relay)

```yaml
primary:
  skill_name: "gpt-image-2"
  model: "gpt-image-2"
  api_key_env: "YOUR_IMAGE_API_KEY"
  default_resolution: "1024x1024"
  quality: "high"
```

### Example · Custom API

```yaml
primary:
  skill_name: "my-team-image-gen"   # Your team's own skill
  api_key_env: "MY_TEAM_IMG_KEY"
  default_resolution: "2K"
```

---

## 2. Fallback (Optional)

Automatically switches to fallback when primary fails / times out / API_KEY is missing; logs a warning without throwing an error.

```yaml
fallback:
  skill_name: "{fallback skill name}"
  model: "{...}"
  api_key_env: "{...}"
  default_resolution: "{...}"
  quality: "{...}"
```

### Conditions That Trigger Fallback

1. `skill_name` in primary does not exist in the skill registry
2. The environment variable corresponding to `api_key_env` in primary is empty
3. Primary call returns HTTP 4xx/5xx or times out (default 60s)
4. Primary call returns but the product is not an image (wrong MIME / 0 bytes)

### Conditions That Do NOT Trigger Fallback

- User actively aborts (Ctrl+C)
- Prompt content violates the other platform's policy (returns 4xx with policy field) — report to user directly; fallback would be rejected with the same prompt

### If There Is No Fallback

Leave the entire `fallback:` section empty or delete it. When primary fails, the skill pauses + reports an error for the user to handle.

---

## 3. Batch Image Generation Controls (Optional, mainly for sy-game-design-prompts-to-img)

```yaml
batch:
  max_parallel: {1-4, default 1}        # Concurrency; most relay services limit to 1
  retry_on_fail: {0-3, default 1}       # Retry count for a single image failure
  preview_first: {true | false, default true}   # Preview the first image for the user before batch
  cache_by_prompt_hash: {true | false, default true}  # Same prompt + same resolution → reuse cache
```

---

## 4. Runtime Icon Generation Controls (Optional, mainly for prototype skill)

```yaml
runtime_icons:
  cache_dir: "assets/icons"          # Icon cache directory relative to prototype project root
  rembg_strip: {true | false, default true}  # Run rembg after generation to strip to transparent background
  budget_per_run: {1-50, default 20}    # Max number of icons generated per prototype build (cost control)
  fallback_to_unicode: {true | false, default true}  # Fall back to Unicode + ColorRect when budget exceeded or failed
```

---

## 5. Compliance & Audit (Optional)

```yaml
audit:
  log_path: "{project directory}/image-gen-log.jsonl"  # Append one line per call (prompt / skill / cost / duration)
  redact_pack_keywords:
    - "{project internal codename 1 to be redacted}"
    - "{project internal codename 2 to be redacted}"
```

When `log_path` is empty, no log is written. Keywords matching `redact_pack_keywords` are replaced with placeholder `[REDACTED]` before being sent to the image generation skill, protecting unpublished project codenames from appearing in third-party API requests.

---

## 6. Downgrade Behavior Summary

| Scenario | Skill Behavior |
|----------|----------------|
| Pack file does not exist entirely | AskUserQuestion to ask for a one-time fill or skip image generation stage |
| `primary.skill_name` does not exist | Go to fallback; if fallback also missing → error |
| `primary.api_key_env` environment variable is empty | Go to fallback; if fallback also empty → error |
| `model` / `default_resolution` / `quality` not filled | Use the corresponding skill's own defaults |
| `batch.max_parallel` > skill's actual limit | Skill automatically downgrades to 1, logs a warning |
| `runtime_icons.budget_per_run` exhausted | Subsequent icons automatically fall back to Unicode + ColorRect, no more API calls |

---

## 7. Minimum Viable Configuration

```yaml
primary:
  skill_name: "nano-banana-pro"
```

All other fields use defaults. This is enough to run the image generation skill.
