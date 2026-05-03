# Image Generation Config · Tiny Greenhouse

---

## 1. Primary

```yaml
primary:
  skill_name: "nano-banana-pro"
  api_key_env: "YOUR_IMAGE_API_KEY"
  default_resolution: "1K"
  quality: "standard"
```

---

## 2. Fallback

```yaml
fallback:
  skill_name: "gpt-image-2"
  model: "gpt-image-2"
  api_key_env: "YOUR_IMAGE_API_KEY"     # Same relay token
  default_resolution: "1024x1024"
  quality: "high"
```

---

## 3. Batch Image Generation Controls

```yaml
batch:
  max_parallel: 1                # nano-banana relay currently limited to 1
  retry_on_fail: 1
  preview_first: true            # Proposal path forces first image preview
  cache_by_prompt_hash: true     # Same prompt + same resolution reuse
```

---

## 4. Runtime Icon Generation Controls

```yaml
runtime_icons:
  cache_dir: "assets/icons"
  rembg_strip: true              # nano-banana generated images don't always have clean backgrounds, run rembg for transparency
  budget_per_run: 25             # 25 icons enough for MVP stage
  fallback_to_unicode: true      # Auto Unicode + ColorRect fallback when budget exceeded
```

---

## 5. Compliance & Audit

```yaml
audit:
  log_path: "build/image-gen-log.jsonl"
  redact_pack_keywords:
    - "Tiny Greenhouse"           # Project codename not sent to third-party APIs
    - "tinygreenhouse"
```

---

## 6. Minimum Viable Configuration (Reference)

If fallback / batch / runtime_icons / audit all use defaults, only fill in primary:

```yaml
primary:
  skill_name: "nano-banana-pro"
  api_key_env: "YOUR_IMAGE_API_KEY"
```

---

## 7. Project-Specific Notes

- **API KEY** entity is stored in the team's 1Password, injected to local / CI via the `YOUR_IMAGE_API_KEY` environment variable
- **Do not commit any KEY to git** —— `.env` is already added to `.gitignore`
- **Generated images do not go into git LFS** —— Icon cache directory `assets/icons/*.png` is already ignored, use hash filenames, consistency across machines is enough without transferring files
- **Audit log `build/image-gen-log.jsonl`** kept for 30 days, periodic cleanup
