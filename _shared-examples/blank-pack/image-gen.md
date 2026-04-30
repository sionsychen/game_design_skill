# 生图配置 · {项目名}

> **填写指南**:这份文件定义你的项目用哪个生图服务。
> 涉及生图的 skill(`sy-game-design-prompts-to-img` / `sy-game-design-3js-mvp`)
> 会按这里的 `skill_name` 动态路由到对应生图 skill。
>
> 字段都有默认值,**最少填 `primary.skill_name`** 即可。
>
> 若项目不做生图(只跑系统规格 / QA / 数值这种纯文档 skill),可以**不填本文件**。
> 生图 skill 在缺 image-gen pack 时会询问用户是否继续(允许临时指定一次性 skill 名)。

---

## 一、Primary(必填,若跑生图)

```yaml
primary:
  skill_name: "{nano-banana-pro | gpt-image-2 | dall-e-3 | midjourney-relay | 其他}"
  model: "{具体模型名,若 skill 支持多模型;不需要可留空}"
  api_key_env: "{读环境变量名,如 GEMINI_API_KEY / OPENAI_API_KEY / 项目自定义}"
  default_resolution: "{1K | 2K | 4K | 1024x1024 | ...}"
  quality: "{standard | hd | high | low,按对应 skill 的字段}"
```

### 字段说明

| 字段 | 必填 | 用途 |
|---|---|---|
| `skill_name` | ✅ | 生图 skill 路由,生图 skill 调 `@skill://${skill_name}` |
| `model` | ❌ | 若该 skill 支持多模型(如 OpenAI 有 dall-e-3 / gpt-image-2) |
| `api_key_env` | ❌(若 skill 自带 KEY 管理) | 环境变量名,**不要直接写 KEY**,只写变量名 |
| `default_resolution` | ❌ | 默认分辨率,生图 skill 调用时未显式指定就用这个 |
| `quality` | ❌ | 质量档位,各家 API 字段名不同,按对应 skill 文档 |

### 示例 · nano-banana-pro(Gemini 3 Pro Image,relay)

```yaml
primary:
  skill_name: "nano-banana-pro"
  api_key_env: "YOUR_IMAGE_API_KEY"
  default_resolution: "1K"
  quality: "standard"
```

### 示例 · gpt-image-2(OpenAI,relay)

```yaml
primary:
  skill_name: "gpt-image-2"
  model: "gpt-image-2"
  api_key_env: "YOUR_IMAGE_API_KEY"
  default_resolution: "1024x1024"
  quality: "high"
```

### 示例 · 自有 API

```yaml
primary:
  skill_name: "my-team-image-gen"   # 你团队自建的 skill
  api_key_env: "MY_TEAM_IMG_KEY"
  default_resolution: "2K"
```

---

## 二、Fallback(可选)

当 primary 失败 / 超时 / API_KEY 缺失时自动切换到 fallback,记一条 warning 不报错。

```yaml
fallback:
  skill_name: "{备选 skill 名}"
  model: "{...}"
  api_key_env: "{...}"
  default_resolution: "{...}"
  quality: "{...}"
```

### 触发 fallback 的条件

1. primary 的 `skill_name` 在 skill registry 中不存在
2. primary 的 `api_key_env` 对应环境变量为空
3. primary 调用返回 HTTP 4xx/5xx 或超时(默认 60s)
4. primary 调用返回但产物不是图片(MIME 不对 / 0 字节)

### 不触发 fallback 的条件

- 用户主动中止(Ctrl+C)
- prompt 内容违反对方平台政策(返回 4xx 含 policy 字段)—— 直接报给用户,fallback 用同 prompt 也会被拒

### 若没有 fallback

整段 `fallback:` 留空或删除。primary 失败时 skill 暂停 + 报错,让用户处理。

---

## 三、批量出图调控(可选,主要给 sy-game-design-prompts-to-img 用)

```yaml
batch:
  max_parallel: {1-4,默认 1}        # 并发数,大多数 relay 服务限制为 1
  retry_on_fail: {0-3,默认 1}       # 单张失败重试次数
  preview_first: {true | false,默认 true}   # 第一张预览给用户看再批量
  cache_by_prompt_hash: {true | false,默认 true}  # 同 prompt + 同分辨率 → 复用缓存
```

---

## 四、运行时图标生成调控(可选,主要给原型 skill 用)

```yaml
runtime_icons:
  cache_dir: "assets/icons"          # 相对原型项目根的图标缓存目录
  rembg_strip: {true | false,默认 true}  # 调用后跑 rembg 抠透明背景
  budget_per_run: {1-50,默认 20}    # 单次原型构建最多生几张图标(成本控制)
  fallback_to_unicode: {true | false,默认 true}  # 超预算或失败时回退 Unicode + ColorRect
```

---

## 五、合规与审计(可选)

```yaml
audit:
  log_path: "{项目目录}/image-gen-log.jsonl"  # 每次调用追加一行(prompt / skill / cost / duration)
  redact_pack_keywords:
    - "{需脱敏的项目内部代号 1}"
    - "{需脱敏的项目内部代号 2}"
```

`log_path` 留空就不写日志。`redact_pack_keywords` 命中的词在传给生图 skill 前替换为占位 `[REDACTED]`,
保护未公开项目代号不出现在第三方 API 请求里。

---

## 六、降级行为汇总

| 情况 | skill 行为 |
|---|---|
| pack 整个文件不存在 | AskUserQuestion 询问临时填一次或跳过生图阶段 |
| `primary.skill_name` 不存在 | 走 fallback;fallback 也无 → 报错 |
| `primary.api_key_env` 环境变量为空 | 走 fallback;fallback 也空 → 报错 |
| `model` / `default_resolution` / `quality` 没填 | 用对应 skill 自身默认 |
| `batch.max_parallel` > skill 实际限制 | skill 自动降回 1,记 warning |
| `runtime_icons.budget_per_run` 用尽 | 后续图标自动回退 Unicode + ColorRect,不再调 API |

---

## 七、最小可用配置

```yaml
primary:
  skill_name: "nano-banana-pro"
```

其他全用默认。这样生图 skill 就能跑起来。
