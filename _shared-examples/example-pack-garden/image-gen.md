# 生图配置 · Tiny Greenhouse

---

## 一、Primary

```yaml
primary:
  skill_name: "nano-banana-pro"
  api_key_env: "YOUR_IMAGE_API_KEY"
  default_resolution: "1K"
  quality: "standard"
```

---

## 二、Fallback

```yaml
fallback:
  skill_name: "gpt-image-2"
  model: "gpt-image-2"
  api_key_env: "YOUR_IMAGE_API_KEY"     # 同一个 relay token
  default_resolution: "1024x1024"
  quality: "high"
```

---

## 三、批量出图调控

```yaml
batch:
  max_parallel: 1                # nano-banana relay 当前限制 1
  retry_on_fail: 1
  preview_first: true            # 提案路径强制首张预览
  cache_by_prompt_hash: true     # 同 prompt + 同分辨率复用
```

---

## 四、运行时图标生成调控

```yaml
runtime_icons:
  cache_dir: "assets/icons"
  rembg_strip: true              # nano-banana 出图背景不总干净,跑 rembg 抠透明
  budget_per_run: 25             # MVP 阶段 25 张图标够用
  fallback_to_unicode: true      # 超预算自动 Unicode + ColorRect 兜底
```

---

## 五、合规与审计

```yaml
audit:
  log_path: "build/image-gen-log.jsonl"
  redact_pack_keywords:
    - "Tiny Greenhouse"           # 项目代号不传给第三方 API
    - "tinygreenhouse"
```

---

## 六、最小可用配置(参考)

如果 fallback / batch / runtime_icons / audit 都用默认,只填 primary 即可:

```yaml
primary:
  skill_name: "nano-banana-pro"
  api_key_env: "YOUR_IMAGE_API_KEY"
```

---

## 七、本项目的特殊说明

- **API KEY** 实体放在团队 1Password,通过 `YOUR_IMAGE_API_KEY` 环境变量注入到本地 / CI
- **不在 git 提交任何 KEY** —— `.env` 已加入 `.gitignore`
- **生成的图片不进 git LFS** —— 图标缓存目录 `assets/icons/*.png` 已 ignore,用 hash 文件名,跨机器一致即可不传文件
- **审计日志 `build/image-gen-log.jsonl`** 留 30 天,定期清理
