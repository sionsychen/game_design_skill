# Three.js MVP Pitfalls (Universal + Migration)

合并自两份来源(项目踩坑 + 通用坑),涵盖 esbuild / Puppeteer / Three.js 子域。

---

## Part A — 项目/环境/跨平台坑

### 一、跨平台坑(Godot 版第 1-7、12)

1. **跨进程/端口冲突**:Godot MCP 抢 6505;Three.js dev server 抢 8877,test server 抢 8878。**解决**:`server.js` 默认 PORT 8877,`test_screenshot.js` 默认 PORT 8878,环境变量可覆盖。
2. **多窗口同时跑**:`netstat -ano | findstr :8877` 看占用。`taskkill /PID xxx /F` 释放。
3. **静默失败**:Godot `editor-run` 不报某些 .tscn 错;Three.js `esbuild` 也可能产出 bundle 但运行时崩 → 一定要看 `page.on('pageerror')` 和 `window.onerror` 都触发。
4. **路径大小写敏感**:Godot 严格;Three.js Linux/macOS 严格,Windows 不敏感 → **始终大小写正确**,跨平台移植不踩坑。
5. **resource 路径前缀**:Godot 用 `res://`,Three.js fetch 用相对或绝对路径(默认 `/res/data/*.csv` from `localhost:8877`)。

### 二、ESM / esbuild 坑

6. **`import` 路径必须含扩展名**:ESM 严格 `import foo from "./foo.mjs"` 而非 `./foo`。esbuild bundle 时不报错但运行时 404。
7. **`bundle.js` 别手改**:`build.js` 从 `src/main.mjs` esbuild bundle,直接改 bundle 下次 build 会被覆盖。
8. **CommonJS / ESM 混用**:GSAP / Three.js 都是 ESM,`import * as THREE from "three"` 必须 esbuild bundle 才能浏览器用,不能裸 `<script>` 加载。
9. **Top-level await**:`main.mjs` 顶层 `await fetch(...)` 在 esbuild IIFE 模式可能 issue → 改为在 `async function init()` 里 await。

### 三、Three.js 渲染项目坑

10. **过曝**:默认 `toneMapping = ACESFilmic` + `exposure = 1.0` + 多光源叠加 → 柔色全烧白。**解决**(参考 [palette-from-visual-pack.md](palette-from-visual-pack.md)):用 `LinearToneMapping` + `exposure 0.75-0.85` + ambient 0.45 + directional 0.55,禁用 emission > 0.10。
11. **Camera3D 没 `current = true`** 等价问题:Three.js 用 `renderer.render(scene, camera)` 显式指定相机,不存在 current 概念,但**多相机时**别忘了切。
12. **InputMap 坑**:Godot 默认 ui_left/right 不绑 WASD;Three.js 浏览器原生 `KeyboardEvent.code === "KeyW"` 即可,**不要**用 `event.key === "w"`(大小写敏感)。
13. **指针锁定 + 焦点丢失**:Three.js `requestPointerLock()` 浏览器切 tab 会自动释放。**解决**:监听 `document.pointerlockchange`,丢失时显示 "Click to resume",同 Godot 的鼠标 captured 时序问题。

### 四、UI 模式特有坑

14. **`canvas` 不隐藏**:UI 模式不开 WebGL 但 `index.html` 默认有 `<canvas>`。**解决**:UI 模式 `canvas.style.display = "none"`,免得占布局。
15. **CSS `mouse-events: none`**:Godot 全屏 Control 默认 `mouse_filter = STOP` 吃事件;Web 上对应 `pointer-events: none` 在装饰元素上,确保鼠标穿透到 LEVEL 模式的 canvas。
16. **多页同时显 / 隐切换错乱**:用 `[data-page]` + `.active` class 单选实现,**不**用 `<dialog>` 或 modal lib,过度设计。

### 五、Self-test / Puppeteer 坑

17. **Puppeteer headless 看不见 WebGL**:`headless: false` + `--use-gl=angle` + `--enable-webgl` 必须有。
18. **`page.on('console')` 顺序**:必须在 `page.goto()` 前 attach,否则首批 console 漏。
19. **server.js 进程残留**:test_screenshot.js spawn 完忘了 kill,下次跑端口冲突。**解决**:`process.on('SIGINT', ...)` + `try/finally` 都 kill。
20. **截图 race condition**:`requestAnimationFrame` 还没首帧时截图 → 全黑。**解决**:`await page.evaluate(() => new Promise(r => requestAnimationFrame(r)))`。
21. **localStorage 串数据**:跑两次 self-test,旧 state 残留 → 不对。**解决**:test_screenshot.js 启动前 `await page.evaluate(() => localStorage.clear())`。

### 六、pack DNA 红线(由 pack.framework.md 定义的红线)

22. **纯白 / 纯黑 surface**:grep `#FFFFFF|0xFFFFFF|Color.WHITE|#000000|0x000000` 0 命中(注释段除外)。
23. **柔和失败**残留检查(pack.framework.md 若声明 no punishment):grep `red.*screen|punish|hp.*=.*0|player.*die|consume.*on.*fail` 0 命中。
24. **战斗 DPS 词汇**(pack 若声明非战斗玩法):grep `damage|dps|attack|kill|enemy` 0 命中。
25. **emission > 0.10**:grep `emissiveIntensity:\s*[1-9]` 0 命中(柔光不能强)。
26. **toneMapping ACES**(柔色 pack):grep `ACESFilmicToneMapping` 0 命中(柔色调走 LinearToneMapping)。

### 七、Three.js 特有坑(无 Godot 等价)

27. **`SSAO`/`SMAA`/重 post-processing**:MVP 别开,会让柔色蒙板变灰。`UnrealBloomPass` 可开但 `threshold ≥ 0.95`,`strength ≤ 0.4`。
28. **`outputColorSpace` 默认 LinearSRGB**:Three.js r150+ 默认改了 → 柔色看起来灰。**解决**:`renderer.outputColorSpace = THREE.SRGBColorSpace`。
29. **MaterialIcon 大量贴图**:每张 PNG 是一次 fetch + 解码,慢启动。MVP 不允许 > 5 张贴图(实测 50 张图标后启动慢且风格不统一)。**解决**:MVP 默认**不预置图标**,用 Unicode + emoji + 几何 + GSAP,或按 pack 需要再用 [icon-prompt-guide.md](icon-prompt-guide.md) 的方法按需生成。
30. **GSAP 未 import / 路径错**:`import gsap from "gsap"` esbuild 走 npm `node_modules/gsap`,不是 CDN。如果 build error 找不到,重跑 `npm install`。

### 八、跨 skill 坑(继承自 Godot 坑 #28-#30)

31. **HUD mouse_filter 等价**(Godot 坑 #25):Godot 全屏 Control 吞事件;Three.js 不需要这个 fix(浏览器事件冒泡正常)。免疫。
32. **输入监听单一权威**(Godot 坑 #26):Godot Player + HUD 都监听 KEY_E 双触发;Three.js `addEventListener("keydown")` 多个 listener 会都触发,但**不会**双触发 toggle(因为每个 listener 自己对一次)— 但是**还是要单一权威**,不然其他 bug。建议:用 ui-base.mjs 集中处理键盘,feature 模块用事件总线订阅。
33. **MVP 起手位置**(Godot 坑 #27):LEVEL 模式同样原则 — 玩家初始位置应能 30 秒内触达核心机制。Three.js 实现:在 `level-init.mjs` 里 player.position 直接放在锚顶,不要 (0, 0, 0) 离得远。
34. **skill 不依赖外部路径**(Godot 坑 #30):本 skill 完全自包含,不引用其它工程路径 — 资产 / references 都 copy 进 skill 内。

### 九、调试小技巧

- 不知道哪步 bug:在 main.mjs 顶端 `window.__DEBUG = { ... }` 暴露所有核心模块,DevTools console 直接 inspect
- console 太多:test_screenshot.js 把收集到的 console 写到 `screenshots/console.log`,grep 查
- 截图全黑:浏览器开了但没渲染,看 `canvas` size、`renderer.setSize()`、`camera.aspect` 是否设了

---

## Part B — 通用 Three.js API 坑(与项目无关)

### 1. Object.assign on Object3D — FORBIDDEN

Three.js r150+ 让 `position`, `rotation`, `scale`, `quaternion` 变成 read-only getters。

```js
// Breaks at runtime:
Object.assign(mesh, { position: new THREE.Vector3(1, 2, 3) });

// Correct:
mesh.position.set(1, 2, 3);
```

适用于任何 Object3D 子类(Mesh, Group, Light, Camera)。AI 生成代码若用 `Object.assign` 设置 transform,会静默在加载时崩。

**发布前**,grep 场景代码:`Object.assign(new THREE.` 和 `Object.assign(mesh, { position` / `rotation` / `scale`。

### 2. Post-Processing Bloom Whiteout

柔色 palette(接近 1.0)+ UnrealBloomPass = 一切炸成全白。修法是**组合参数**,不是单旋钮:

| 旋钮 | 危险 | 柔色 palette 安全值 |
|------|-----------|------------------|
| `toneMapping` | `ACESFilmicToneMapping` | `LinearToneMapping` |
| `toneMappingExposure` | >= 1.0 | 0.75 – 0.85 |
| Bloom `threshold` | < 0.9 | 0.95 – 1.0 |
| Bloom `strength` | > 0.5 | 0.25 – 0.4 |
| `AmbientLight` intensity | > 0.7 | 0.45 – 0.6 |
| `DirectionalLight` intensity | > 1.2 | 0.8 – 1.0 |

这些是经验默认值(Puppeteer 截图不炸白)。从这开始,再按场景微调。

截图看着洗白,不要只降 bloom — 同时检查 exposure、tone mapping、光源强度。

### 3. Fog Visibility Trap

Fog 配置错会把整个场景静默吃掉。

- `fog.far` ≥ 2× 可玩区半径。太短 → 物体在玩家能看到之前就消失。
- `fog.near` > 典型 camera-to-ground 距离,否则脚下地面直接雾没。
- Fog 色和地面色要有明显色相对比。同色系(粉雾 + 米色地)视觉融为一体。
- **从最高相机高度验证 fog**。地面视角隐藏了高空洗白。

### 4. Scale & Visibility

程序化物体要按相机距离和视口来定尺寸,而不是按"真实米"。

经验公式:相机 `H` m 高,FOV `55°`,物体要占屏高 ~3% 才读得清:

```
min_object_height ≈ H × 0.03 × 2 × tan(FOV / 2)
```

实用速算:

- 玩家飞越的物体:≥ 25–50% 相机高度
- 屏上角色:首张截图看小了就 scale 1.2–1.5×
- 地面装饰(花丛):半径 ≈ 相机高度 ÷ 10

永远别只凭"应该看起来 OK" — 截图验证。

### 5. Material & Colour Traps

- **纯白 `#FFFFFF`** 任何表面 = 保证 bloom 炸白。用 off-white(`#FFE8F0`, `#FFF5F0`)。
- **Emissive** 在大面积 surface 上会晕光圈。`emissiveIntensity` 保在 `0.04 – 0.12`,只在焦点物体上用微发光。
- 物体色和 fog/sky 同色 = 隐身。每个物体 base color 和背景至少一个归一化 RGB 通道差 ≥ 0.15。
- `MeshStandardMaterial` 适合大多数 prop。`MeshPhysicalMaterial` 适合地面(roughness 0.8+,receives shadow)和玻璃/半透明面板。
- 半透明/叠加 mesh:永远 `depthWrite: false`,不然边缘 z-fighting。

### 6. Shadow & Shader Silent Failures

- Shadow 设置需要**三个** flag:`renderer.shadowMap.enabled = true`,每光源 `.castShadow = true`,每 mesh `.castShadow` / `.receiveShadow`。缺任何一个不报错,就没影子。
- `PCFSoftShadowMap` + `shadowMap.size = 2048` 是好 default。只在关键物体启用 shadow — 每个 `castShadow` mesh 要全 shadow pass。
- 自定义 `ShaderMaterial` 编译错**不抛异常**。黑色或洋红 mesh + devtools console 一条 warning。Puppeteer 的 self-test 要捕获 `console.warning`。

### 7. GLTF / Texture Loading

- 永远用 `three/examples/jsm/loaders/...` 的 `GLTFLoader`;esbuild bundle 时路径是 `three/examples/jsm/loaders/GLTFLoader.js`。
- albedo map 设 `texture.colorSpace = THREE.SRGBColorSpace`。normal/roughness/metalness 保持 `NoColorSpace`(线性)。
- 加载的模型常带 `MeshStandardMaterial` + `metalness: 1`,在柔色光下看起来黑。加载后遍历场景把 `metalness` 夹到 ≤ 0.3,除非刻意要金属。
- GLTF 加载是异步的。**await promise 再启动 render loop**,不然首几帧截到空场景(Puppeteer 截黑)。

### 8. Memory & Dispose

原型频繁重建。每次 `renderer = new THREE.WebGLRenderer(...)` 没对应 `renderer.dispose()` 漏 GPU context — ~8–16 次 reload 后 Chrome 放弃。

切 scene 时最小 teardown:

```js
scene.traverse(obj => {
  if (obj.geometry) obj.geometry.dispose();
  if (obj.material) {
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach(m => {
      Object.values(m).forEach(v => { if (v && v.isTexture) v.dispose(); });
      m.dispose();
    });
  }
});
renderer.dispose();
renderer.forceContextLoss();
```

用 `renderer.info.memory` 在开发时盯 geometry/texture count。
