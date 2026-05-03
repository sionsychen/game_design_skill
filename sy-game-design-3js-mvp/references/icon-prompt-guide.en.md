# Icon Prompt Guide#

How to generate 2D icons + 3D sprite textures at runtime per pack. **Image generation skill routed by `pack.image-gen.md`** (default nano-banana-pro, can switch to gpt-image-2 / custom skill). **Cost**: Any external image generation call is NOT free, use slug-aggressive caching, skip existing PNGs.

---

## 0. Step 0 · Load image-gen pack#

Before any icon call, first read `pack.image-gen.md` (template see `_shared-examples/blank-pack/image-gen.md`), parse as runtime config. This skill uses `loadImageGenPack()` to load once, reuse throughout.

```js
// src/core/image-gen-pack.mjs
import fs from "node:fs/promises";
import yaml from "js-yaml";

const DEFAULTS = {
  primary: { skill_name: "nano-banana-pro", default_resolution: "1K", quality: "standard" },
  fallback: null,
  runtime_icons: {
    cache_dir: "assets/icons",
    rembg_strip: true,
    budget_per_run: 20,
    fallback_to_unicode: true,
  },
};

export async function loadImageGenPack(packPath) {
  // packPath example: `<pack_root>/image-gen.md`
  // File not found / missing fields → use DEFAULTS, and console.warn to user
  try {
    const raw = await fs.readFile(packPath, "utf8");
    // Doc has YAML fence, extract ```yaml ... ``` blocks (this template has multiple fences, merge one by one)
    const cfg = parseYamlFences(raw);
    return mergeDeep(DEFAULTS, cfg);
  } catch (err) {
    console.warn(`[IMG-GEN:pack-missing] using defaults (${err.code || err.message})`);
    return DEFAULTS;
  }
}
```

Field contract (see pack template for details):

| Field | Default | Purpose |
|-------|---------|---------|
| `primary.skill_name` | `nano-banana-pro` | Primary image generation skill name |
| `primary.api_key_env` | — | Environment variable name (NOT the KEY itself) |
| `primary.default_resolution` | `1K` | Used when not explicitly specified |
| `primary.quality` | `standard` | Quality tier |
| `fallback.*` | null | Fallback skill when primary fails |
| `runtime_icons.cache_dir` | `assets/icons` | Icon cache directory (relative to prototype project root) |
| `runtime_icons.rembg_strip` | `true` | Whether to run rembg to strip transparent background |
| `runtime_icons.budget_per_run` | `20` | Max number of icons to generate per single build |
| `runtime_icons.fallback_to_unicode` | `true` | Fallback to Unicode + ColorRect when budget exceeded or failed |

**Fallback chain**: primary skill not found / `api_key_env` empty / call failed → fallback skill; fallback also unavailable → Unicode fallback (if `fallback_to_unicode: true`) → otherwise report error.

---

## 1. Prerequisite: visual pack field requirements#

`pack.visual-vocabulary.md` must have:

```yaml
icon_style_keywords:
  - "kawaiii"
  - "soft pastel"
  - "gold trim"
  - "chibi"
  - "cream background"    # Facilitates rembg to strip background
```

If pack lacks this field → MVP stage **all fallbacks** (Unicode + Color Blocks) **, do NOT call any image generation skill.

---

## 2. Prompt Template#

```
{style_keywords}, icon of {concept},
{additional_style_hints},
centered on pure solid warm {background_color},
transparent background preferred,
game UI asset, simple clean composition,
no shadow on background
```

**Slot-filling rules**:

- `{style_keywords}` ← `pack.icon_style_keywords.join(", ")`
- `{concept}` ← Semantic passed by caller (e.g., `"strawberry food"` `"confirm button"` `"gold coin currency"`)
- `{additional_style_hints}` ← If concept is button-like, add `"tiny round UI button with label at bottom"`; if prop-like, add `"single object, pearl highlight"`
- `{background_color}` ← `pack.material_palette.neutral` (example `#FFF8E7`), **do NOT use pure white**, rembg would confuse icon main color with background.

---

## 3. Slug Convention#

Icon filename `{category}_{name}.png` + `{category}_{name}_rembg.png`:

| Category | Slug Example | Purpose |
|----------|---------------|---------|
| Currency | `currency_gold.png` / `currency_gem.png` | HUD top-left |
| Button | `button_confirm.png` / `button_cancel.png` | Main actions |
| Feature | `feature_inventory.png` / `feature_map.png` | Navigation |
| Item | `item_{name}.png` | 3D sprite texture |
| Decor | `decor_{name}.png` | Dress-up mount |
| Character | `char_{name}.png` | Protagonist sprite |
| Banner | `banner_{name}.png` | Top decoration |
| Popup | `popup_{name}.png` | Overlay |
| Social | `social_{name}.png` | Share / Friends |

Output path: `<output>/${packImageGen.runtime_icons.cache_dir}/${slug}.png` (default `<output>/assets/icons/`)

---

## 4. Runtime Flow#

```js
// src/core/icon-loader.mjs
import { callSkill } from "./skill-bridge.mjs";
import { loadImageGenPack } from "./image-gen-pack.mjs";

let packImageGen = null;
let runBudgetUsed = 0;
let runBudgetExceeded = false;

export async function initIconLoader(packDir) {
  packImageGen = await loadImageGenPack(`${packDir}/image-gen.md`);
}

export async function loadIcon(slug, concept, visualPack) {
  if (!packImageGen) throw new Error("initIconLoader() not called");

  const cacheDir = packImageGen.runtime_icons.cache_dir;        // Default "assets/icons"
  const pngPath = `${cacheDir}/${slug}.png`;
  const rembgPath = `${cacheDir}/${slug}_rembg.png`;

  // 1. Aggressive caching
  if (await fileExists(rembgPath)) {
    console.log(`[ICON:loaded:${slug}]`);
    return rembgPath;
  }
  if (await fileExists(pngPath)) {
    console.log(`[ICON:loaded:${slug}]`);
    return pngPath;
  }

  // 2. No icon_style_keywords → fallback
  if (!visualPack?.icon_style_keywords?.length) {
    console.log(`[ICON:fallback:${slug}:no_keywords]`);
    return null;
  }

  // 3. Budget check
  if (runBudgetUsed >= packImageGen.runtime_icons.budget_per_run) {
    runBudgetExceeded = true;
    console.warn(`[ICON:budget-exceeded:${slug}] using fallback`);
    return null;   // Caller goes Unicode + ColorRect
  }

  // 4. Call primary image generation skill
  const prompt = buildPrompt(slug, concept, visualPack);
  const callOpts = {
    prompt,
    filename: `${slug}.png`,
    output_dir: cacheDir,
    resolution: packImageGen.primary.default_resolution,
    quality: packImageGen.primary.quality,
  };

  let generated = false;
  try {
    await callSkill(packImageGen.primary.skill_name, callOpts);
    runBudgetUsed += 1;
    generated = true;
  } catch (primaryErr) {
    console.warn(`[ICON:primary-failed:${slug}:${primaryErr.message}]`);

    // 5. Fallback skill (if pack has one)
    if (packImageGen.fallback?.skill_name) {
      try {
        await callSkill(packImageGen.fallback.skill_name, {
          ...callOpts,
          resolution: packImageGen.fallback.default_resolution || callOpts.resolution,
          quality: packImageGen.fallback.quality || callOpts.quality,
        });
        runBudgetUsed += 1;
        generated = true;
        console.log(`[ICON:fallback-skill-used:${slug}:${packImageGen.fallback.skill_name}]`);
      } catch (fbErr) {
        console.error(`[ICON:fallback-failed:${slug}:${fbErr.message}]`);
      }
    }
  }

  if (!generated) {
    if (packImageGen.runtime_icons.fallback_to_unicode) {
      console.log(`[ICON:fallback:${slug}:unicode]`);
      return null;
    }
    throw new Error(`Icon generation failed for ${slug} and fallback_to_unicode is false`);
  }

  // 6. rembg (optional)
  if (packImageGen.runtime_icons.rembg_strip) {
    await runRembgBatch(cacheDir);
    if (await fileExists(rembgPath)) {
      console.log(`[ICON:generated:${slug}]`);
      return rembgPath;
    }
    console.log(`[ICON:generated:${slug}:no_rembg]`);
  } else {
    console.log(`[ICON:generated:${slug}:no_rembg_step]`);
  }

  return pngPath;
}

export function getRunBudgetState() {
  return {
    used: runBudgetUsed,
    cap: packImageGen?.runtime_icons.budget_per_run,
    exceeded: runBudgetExceeded,
  };
}
```

rembg script: `scripts/rembg_batch.py` (comes with skill, processes entire directory at once, original images preserved).

---

## 5. Fallback (Unicode + Color Div)#

When pack lacks `icon_style_keywords`, image generation completely fails, or budget exhausted:

```css
/* styles.css pre-set */
.icon-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--color-accent);
  color: var(--color-text);
  font-size: 18px;
}
```

```js
const UNICODE_MAP = {
  "currency_gold":   "★",
  "currency_gem":    "✦",
  "button_confirm":  "✓",
  "button_cancel":   "×",
  "feature_inventory": "❀",
  "item_unknown":    "?",
  // ... expand as needed
};

function renderFallback(slug) {
  const symbol = UNICODE_MAP[slug] || "?";
  console.log(`[ICON:fallback:${slug}:unicode]`);
  return `<span class="icon-fallback">${symbol}</span>`;
}
```

---

## 6. 3D Sprite Application#

```js
const loader = new THREE.TextureLoader();
const mat = new THREE.SpriteMaterial({ transparent: true });
const sprite = new THREE.Sprite(mat);
sprite.scale.set(0.8, 0.8, 1);

// path from loadIcon(), already absolute/relative-to-project-root path
loader.load(path, tex => {
  tex.colorSpace = THREE.SRGBColorSpace;   // Without this, soft colors turn gray
  mat.map = tex; mat.needsUpdate = true;
}, undefined, () => {
  // Load failed → use solid-color geometry
  mat.color = new THREE.Color(visualPack.palette.highlight);
});
```

---

## 7. Why Pack-Routed#

Why NOT hardcode `nano-banana-pro`?

1. **Switch provider without changing code**: Team A uses nano-banana (Gemini relay), Team B uses gpt-image-2 (OpenAI), Team C uses self-hosted SD WebUI skill — same SKILL.md / icon-prompt-guide.md / templates, only change the pack.
2. **Shared visual-vocabulary without binding to image service**: Multiple projects can share the same `visual-vocabulary.md` (same kawaii style keywords), but each project uses different image service (domestic / overseas / self-hosted).
3. **API key NOT in code / git**: `api_key_env` only declares the environment variable name, actual KEY stays in the user's machine environment variables. Skill / templates / pack won't leak KEY.
4. **Fallback chain prevents self-test from getting stuck by external service**: When primary service 504s, auto-fallback; when fallback also fails, go Unicode, self-test can still complete (only icons downgraded).
5. **Budget control adjustable per project**: Demo project can set `budget_per_run: 5`, official vertical slice set `30`, no-brainer runs and icons won't burn money.

---

## 8. Common Pitfalls#

1. **AI draws wrong object**: Button prompt draws food bowl, result shows camera. Countermeasure:
   - Add `for {action} action` (action anchor)
   - Add `NOT a {common_misread}` (negative definition)
   - Add `single piece of {class_anchor}` (class anchor)
   - Re-run (low cost, 1K single image ~10s)
2. **AI adds English text in image**: Acceptable, because real game icons also often have English labels; or add `no text, no letters` in prompt (50% effective)
3. **rembg deletes button frame as background**: `rembg` has good object recognition, complete button frames usually OK; if object is very faint (thin line, single color), rembg may mistakenly delete, **Countermeasure**: Use 1K original without stripping (temporarily turn off `rembg_strip`)
4. **Relay 504 / Timeout**: Primary fails, auto-fallback; if pack has no fallback configured, that slug falls to Unicode, no more retries
5. **System emoji cross-OS inconsistency**: Style-agnostic packs should NOT use system emoji; either generate via image generation skill, or use Unicode symbols + pack color divs
6. **pack.image-gen.md missing**: Falls back to DEFAULTS (primary = nano-banana-pro), will console.warn; if skill actually unavailable, call fails → Unicode.

---

## 9. Cost Considerations#

- Any 1K single image generation ~10s + billing token (varies by provider, see corresponding skill for details). **Cache first**: Every `loadIcon()` call checks `fileExists(rembgPath)` first.
- **Hard cap per build**: `pack.image-gen.runtime_icons.budget_per_run` (default 20). Exceeded → **auto** fallback to Unicode + ColorRect, no more API calls.
- Skill should support `--no-icon` flag: Force all fallbacks, suitable for rapid iteration without burning money.
- **Generated icons persist** in `${pack.image-gen.runtime_icons.cache_dir}/` (default `assets/icons/`), next prototype with same pack can reuse directly, no regeneration.

---

## 10. Print Protocol#

| Log | Trigger |
|-----|---------|
| `[IMG-GEN:pack-missing]` | pack.image-gen.md not found, using DEFAULTS |
| `[ICON:loaded:${slug}]` | Read from cache |
| `[ICON:generated:${slug}]` | New image generation skill + rembg success |
| `[ICON:generated:${slug}:no_rembg]` | Image generation success but rembg failed, use original |
| `[ICON:generated:${slug}:no_rembg_step]` | Image generation success and rembg_strip=false, skip background removal |
| `[ICON:primary-failed:${slug}:{reason}]` | Primary skill failed |
| `[ICON:fallback-skill-used:${slug}:{name}]` | Fallback skill took over successfully |
| `[ICON:fallback-failed:${slug}:{reason}]` | Fallback skill also failed |
| `[ICON:fallback:${slug}:unicode]` | Unicode + div fallback (no keywords / entire chain failed) |
| `[ICON:fallback:${slug}:no_keywords]` | Pack lacks icon_style_keywords |
| `[ICON:budget-exceeded:${slug}]` | Single build budget used up, subsequent all fallbacks |
| `[ICON:error:${slug}:{reason}]` | Call chain failed, need caller to catch |

---

## 11. Self-Checklist#

- [ ] `pack.image-gen.md` loaded (or confirmed missing and using DEFAULTS, console.warn prompted)
- [ ] Each original PNG in `${cache_dir}/` has `_rembg.png` pair (if `rembg_strip: true`)
- [ ] PNG opened in browser **has no white square background** (rembg success)
- [ ] PNG loaded in Three.js sprite sets `tex.colorSpace = THREE.SRGBColorSpace`
- [ ] 3D scene multiple sprites sizes **consistent** (scale all 0.8 or all 2.6, don't mix)
- [ ] 2D HUD uses `<img>` + `.img-btn`, **NOT** `.circle-btn` + internal emoji
- [ ] At least 1 `[ICON:loaded|generated|fallback]` console.log verifying load path
- [ ] Error fallback: `loader.load(..., undefined, errorCb)` adds geometry fallback, texture missing doesn't crash
- [ ] Skill is self-contained: Icons all in output's `${cache_dir}/`, **does NOT reference** external absolute paths
- [ ] Every run checks `pack.icon_style_keywords` is declared, if not declared directly goes Unicode without calling image generation skill
- [ ] `runBudgetUsed` appears in self-test report, convenient for auditing
