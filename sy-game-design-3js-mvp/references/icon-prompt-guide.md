# Icon Prompt Guide

如何在 MVP 运行时按 pack 生成 2D 图标 + 3D Sprite 贴图。**生图 skill 由 `pack.image-gen.md` 路由**(默认 nano-banana-pro,可换 gpt-image-2 / 自有 skill)。**成本**:任何外部生图调用都不免费,按 slug 激进缓存,已存在 PNG 一律跳过。

---

## 〇、Step 0 · 加载 image-gen pack

任何 icon 调用前,先读 `pack.image-gen.md`(模板见 `_shared-examples/blank-pack/image-gen.md`),解析为运行时配置。本 skill 用 `loadImageGenPack()` 一次加载全程复用。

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
  // packPath 例:`<pack_root>/image-gen.md`
  // 文件不存在 / 字段缺失 → 走 DEFAULTS,并 console.warn 提示用户
  try {
    const raw = await fs.readFile(packPath, "utf8");
    // 文档头有 YAML fence,提取 ```yaml ... ``` 块拼接(本模板里有多个 fence,逐个 merge)
    const cfg = parseYamlFences(raw);
    return mergeDeep(DEFAULTS, cfg);
  } catch (err) {
    console.warn(`[IMG-GEN:pack-missing] using defaults (${err.code || err.message})`);
    return DEFAULTS;
  }
}
```

字段契约(详见 pack 模板):

| 字段 | 默认 | 用途 |
|---|---|---|
| `primary.skill_name` | `nano-banana-pro` | 主生图 skill 名 |
| `primary.api_key_env` | — | 环境变量名(非 KEY 本身) |
| `primary.default_resolution` | `1K` | 未显式指定时用 |
| `primary.quality` | `standard` | 质量档位 |
| `fallback.*` | null | primary 失败时降级目标 |
| `runtime_icons.cache_dir` | `assets/icons` | 图标缓存目录(相对原型项目根) |
| `runtime_icons.rembg_strip` | `true` | 是否对生成图跑 rembg 抠透明背景 |
| `runtime_icons.budget_per_run` | `20` | 单次构建最多生几张图标 |
| `runtime_icons.fallback_to_unicode` | `true` | 超预算或失败时回退 Unicode + ColorRect |

**降级链**:primary skill 不存在 / api_key_env 空 / 调用失败 → fallback skill;fallback 也不可用 → Unicode fallback(若 `fallback_to_unicode: true`)→ 否则报错。

---

## 一、前置:visual pack 字段要求

`pack.visual-vocabulary.md` 必须有:

```yaml
icon_style_keywords:
  - "kawaii"
  - "soft pastel"
  - "gold trim"
  - "chibi"
  - "cream background"    # 便于 rembg 抠图
```

如果 pack 无该字段 → MVP 阶段**全部走 fallback(Unicode + 彩色 div)**,不调用任何生图 skill。

---

## 二、Prompt 模板

```
{style_keywords}, icon of {concept},
{additional_style_hints},
centered on pure solid warm {background_color} background,
transparent background preferred,
game UI asset, simple clean composition,
no shadow on background
```

**填槽规则**:

- `{style_keywords}` ← `pack.icon_style_keywords.join(", ")`
- `{concept}` ← 调用者传入的语义(如 `"strawberry food"` `"confirm button"` `"gold coin currency"`)
- `{additional_style_hints}` ← 若 concept 是按钮类,加 `"tiny round UI button with label at bottom"`;若是道具类,加 `"single object, pearl highlight"`
- `{background_color}` ← `pack.material_palette.neutral`(例 `#FFF8E7`),**不要用纯白**,rembg 会和图标主色混淆

---

## 三、Slug 约定

图标文件名 `{category}_{name}.png` + `{category}_{name}_rembg.png`:

| 类别 | slug 示例 | 用途 |
|------|----------|------|
| 货币 | `currency_gold.png` / `currency_gem.png` | HUD 左上 |
| 按钮 | `button_confirm.png` / `button_cancel.png` | 主操作 |
| 功能 | `feature_inventory.png` / `feature_map.png` | 导航 |
| 道具 | `item_{name}.png` | 3D Sprite 贴图 |
| 饰品 | `decor_{name}.png` | 换装挂载 |
| 角色 | `char_{name}.png` | 主角 Sprite |
| Banner | `banner_{name}.png` | 顶部装饰 |
| 弹窗 | `popup_{name}.png` | 遮罩 |
| 社交 | `social_{name}.png` | 分享/好友 |

落盘路径:`<output>/${packImageGen.runtime_icons.cache_dir}/{slug}.png`(默认 `<output>/assets/icons/`)

---

## 四、运行时流程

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

  const cacheDir = packImageGen.runtime_icons.cache_dir;        // 默认 "assets/icons"
  const pngPath = `${cacheDir}/${slug}.png`;
  const rembgPath = `${cacheDir}/${slug}_rembg.png`;

  // 1. 激进缓存
  if (await fileExists(rembgPath)) {
    console.log(`[ICON:loaded:${slug}]`);
    return rembgPath;
  }
  if (await fileExists(pngPath)) {
    console.log(`[ICON:loaded:${slug}]`);
    return pngPath;
  }

  // 2. 没有 icon_style_keywords → fallback
  if (!visualPack?.icon_style_keywords?.length) {
    console.log(`[ICON:fallback:${slug}:no_keywords]`);
    return null;
  }

  // 3. 预算检查
  if (runBudgetUsed >= packImageGen.runtime_icons.budget_per_run) {
    runBudgetExceeded = true;
    console.warn(`[ICON:budget-exceeded:${slug}] using fallback`);
    return null;   // 调用方走 Unicode + ColorRect
  }

  // 4. 调 primary 生图 skill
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

    // 5. fallback skill(若 pack 有)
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

  // 6. rembg(可选)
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

rembg 脚本:`scripts/rembg_batch.py`(skill 自带,一次扣完整目录,原图保留)。

---

## 五、Fallback(Unicode + 彩色 div)

pack 无 `icon_style_keywords`、生图 skill 全链失败、或预算耗尽时:

```css
/* styles.css 预置 */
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
  // ... 按需补
};

function renderFallback(slug) {
  const symbol = UNICODE_MAP[slug] || "?";
  console.log(`[ICON:fallback:${slug}:unicode]`);
  return `<span class="icon-fallback">${symbol}</span>`;
}
```

---

## 六、3D Sprite 应用

```js
const loader = new THREE.TextureLoader();
const mat = new THREE.SpriteMaterial({ transparent: true });
const sprite = new THREE.Sprite(mat);
sprite.scale.set(0.8, 0.8, 1);

// path 来自 loadIcon(),已经是绝对/相对项目根的路径
loader.load(path, tex => {
  tex.colorSpace = THREE.SRGBColorSpace;   // 不设这个,柔色发灰
  mat.map = tex; mat.needsUpdate = true;
}, undefined, () => {
  // 加载失败 → 用纯色几何
  mat.color = new THREE.Color(visualPack.palette.highlight);
});
```

---

## 七、Why pack-routed

为什么不直接 hardcode `nano-banana-pro`?

1. **换 provider 不改代码**:团队 A 用 nano-banana(Gemini relay),团队 B 用 gpt-image-2(OpenAI),团队 C 用自建 SD WebUI skill—— 同一份 SKILL.md / icon-prompt-guide.md / templates 全部不动,改 pack 即可。
2. **共享 visual-vocabulary 不绑定生图服务**:多个项目可以共享同一份 `visual-vocabulary.md`(同一种 kawaii 风格关键词),但每个项目用不同 image service(国内/海外/自建)。
3. **API key 不进代码 / git**:`api_key_env` 只声明环境变量名,真 KEY 留在用户机器的环境变量里。Skill / templates / pack 都不会泄漏 KEY。
4. **fallback 链让 self-test 不被外部服务卡死**:primary 服务 504 时自动走 fallback,fallback 也挂时走 Unicode,self-test 仍能跑完(只是图标降级)。
5. **预算控制按项目调**:demo 项目可设 `budget_per_run: 5`,正式 vertical slice 设 `30`,无脑跑就回退 Unicode。

---

## 八、常见坑

1. **AI 画错对象**:按钮 prompt 拼食物碗,结果出相机。对策:
   - 加 `for {action} action`(动作锚)
   - 加 `NOT a {common_misread}`(反义)
   - 加 `single piece of {class_anchor}`(类锚)
   - 重跑(成本低,1K 单张 ~10s)
2. **AI 在图里加英文文字**:接受,因为真实游戏图标也常带英文 label;或 prompt 加 `no text, no letters`(50% 有效)
3. **rembg 把按钮 frame 当背景去掉**:`rembg` 对 trained 物体识别良好,完整按钮帧通常 OK;若对象很弱(细线单色),rembg 可能误删,**对策**:用 1K 原图不抠(临时关掉 `rembg_strip`)
4. **中继 504 / 超时**:primary 失败自动走 fallback;若 pack 没配 fallback,该 slug 落 Unicode,后续不再重试
5. **系统 emoji 跨 OS 不一致**:风格化 pack 都别用系统 emoji,要么生图 skill 出,要么 Unicode 符号 + pack 配色 div
6. **pack.image-gen.md 缺失**:走 DEFAULTS(primary = nano-banana-pro),会 console.warn;真无该 skill 时调用失败 → Unicode

---

## 九、成本注意事项

- 任何 1K 单张生图 ~10s + 计费点(各家不同,详见对应 skill)。**缓存优先**:每次 load 先 `fileExists(rembgPath)` 检查
- 单次构建图标硬上限:`pack.image-gen.runtime_icons.budget_per_run`(默认 20)。超了**自动**回退 Unicode + ColorRect,不再调 API
- Skill 应支持 `--no-icon` 旗:强制全 fallback,适合反复迭代不想烧钱的场景
- 已生成图标沉淀在 `${pack.image-gen.runtime_icons.cache_dir}/`(默认 `assets/icons/`),下次同 pack 的 prototype 可以直接复用,不重新生

---

## 十、Print 协议

| log | 触发 |
|-----|-----|
| `[IMG-GEN:pack-missing]` | pack.image-gen.md 不存在,走 DEFAULTS |
| `[ICON:loaded:{slug}]` | 从缓存读到 |
| `[ICON:generated:{slug}]` | 新调用生图 skill + rembg 成功 |
| `[ICON:generated:{slug}:no_rembg]` | 生图成功但 rembg 失败,用原图 |
| `[ICON:generated:{slug}:no_rembg_step]` | 生图成功且 rembg_strip=false 跳过抠图 |
| `[ICON:primary-failed:{slug}:{reason}]` | primary skill 失败 |
| `[ICON:fallback-skill-used:{slug}:{name}]` | fallback skill 接管成功 |
| `[ICON:fallback-failed:{slug}:{reason}]` | fallback skill 也失败 |
| `[ICON:fallback:{slug}:unicode]` | 走 Unicode + div fallback(无 keywords / 全链失败) |
| `[ICON:fallback:{slug}:no_keywords]` | pack 无 icon_style_keywords |
| `[ICON:budget-exceeded:{slug}]` | 单次构建预算用尽,后续全 fallback |
| `[ICON:error:{slug}:{reason}]` | 调用链失败,需要调用方 catch |

---

## 十一、自检清单

- [ ] `pack.image-gen.md` 已加载(或确认缺失走 DEFAULTS,console.warn 提示)
- [ ] `${cache_dir}/` 里每张原图都有 `_rembg.png` 配对(若 `rembg_strip: true`)
- [ ] PNG 在浏览器打开**没有白方块底**(rembg 成功)
- [ ] PNG 在 Three.js Sprite 加载时设了 `tex.colorSpace = THREE.SRGBColorSpace`
- [ ] 3D 场景里多个 Sprite 大小**一致**(scale 全部 0.8 或 2.6,不混)
- [ ] 2D HUD 用 `<img>` + `.img-btn`,**没有** `.circle-btn` + 内部 emoji 双层
- [ ] 至少 1 条 `[ICON:loaded|generated|fallback]` console.log 验证加载路径
- [ ] 错误回退:`loader.load(..., undefined, errorCb)` 加几何 fallback,贴图缺失不崩
- [ ] Skill 自包含:图标都在 output 下的 `${cache_dir}/`,**不引用** 外部绝对路径
- [ ] 每次运行都检查 pack.icon_style_keywords 是否声明,未声明直接走 Unicode 不调生图 skill
- [ ] `runBudgetUsed` 在 self-test 报告里出现,便于审计
