# HYBRID Mode 设计思路:3D 核心对象 + 2D HUD

HYBRID 是 **第四种 MVP 模式**(介于 LEVEL 和 UI 之间)— 核心 3D 对象 + 2D 图标 UI,适合**单主角聚焦玩法**:**角色扮演 / 装扮换装 / 收集陈列 / 拟真模拟 / 桌面互动 / 换装舞台**。

---

## 一、什么时候用 HYBRID 模式

### 典型玩法

| 玩法类别 | 核心 3D 对象 | 2D HUD |
|---------|------------|-------|
| **角色扮演(单主角)** | 主角模型 + 互动道具 | 状态 + 等级 + 操作按钮 |
| **装扮换装** | NPC / 主角 3D 站立 | 服装/饰品缩略图网格 |
| **收集陈列** | 陈列台 + 3D 展品 | 图鉴格 + 详情面板 |
| **拟真模拟** | 模拟对象(盆栽/宠物/...) 3D | 参数调节 + 反馈 |
| **桌面互动** | 桌子 + 3D 道具摆放 | 步骤提示 + 成品评分 |

### 不适合 HYBRID 的玩法

- **纯 UI**(抽卡 / 图鉴 / 商店)→ 用 UI 模式
- **大世界跑图**(探索 / 收集)→ 用 LEVEL 模式
- **纯剧情过场**(对话 / 演出)→ 用 FIXED_CAM 模式

---

## 二、布局模型

```
┌─────────────────────────────────────────────────────┐
│           3D Canvas (占 60-70%)                     │ ← 核心对象
│      ┌─────────────────────────┐                    │
│      │                         │  ┌───────────┐     │
│      │   [ 3D 核心对象 ]        │  │  2D HUD   │     │
│      │                         │  │  (右侧    │     │
│      │   [ 3D 道具环绕 ]        │  │   30-40%) │     │
│      │                         │  │           │     │
│      └─────────────────────────┘  └───────────┘     │
└─────────────────────────────────────────────────────┘

  移动端(< 1200px):上下布局
  ┌─────────────────────────┐
  │                         │
  │    3D Canvas (上 70%)    │
  │                         │
  ├─────────────────────────┤
  │    2D HUD (下 30%)      │
  └─────────────────────────┘
```

### CSS Grid 实现

```css
#hybrid-layout {
  display: grid;
  grid-template-rows: 1fr auto;      /* 默认竖直 */
  grid-template-areas: "stage" "hud";
}
@media (min-width: 1200px) {
  #hybrid-layout {
    grid-template-rows: 1fr;
    grid-template-columns: 1fr 420px;
    grid-template-areas: "stage hud";
  }
}
```

---

## 三、道具环绕算法

核心对象位于中央(y=0.8, z=0),围绕它摆 N 个道具:

```js
const N = props.length;
for (let i = 0; i < N; i++) {
  // 前弧 -90° ~ +90°(不绕背后,相机看不到)
  const a = (i / (N - 1)) * Math.PI - Math.PI / 2;
  const r = 2.8;          // 半径(远离核心身体,避免穿身)
  const z_scale = 1.5;    // Z 深度比例(前浅后深,相机不穿透)
  prop.position.set(
    Math.sin(a) * r,          // x
    1.2,                       // y(离地 1.2 高度,人眼水平)
    Math.cos(a) * z_scale + 1.2,  // z(最近点在 z=2.7,相机 z=5.5 够远)
  );
}
```

**公式原则**:
- N 件道具围弧前侧,用 sin/cos 分布
- 半径 ≥ 核心对象 bounding sphere × 2.5(一般 2.8 够大)
- 道具 y 稍低于核心对象中心,模拟"捧给 TA"的感觉
- z 深度 scale 1.5 让两端近相机,中间深,视觉纵深感

---

## 四、相机设置

```js
camera.position.set(0, 2, 5.5);    // 略高俯视,距离够远
camera.lookAt(0, 1.1, 0);           // 看向核心对象中心略偏上
camera.fov = 40;                    // 窄视角,道具有包围感
```

**禁用**:OrbitControls / FPS controls(HYBRID 不允许玩家自由转相机 — 保持画面构图)

---

## 五、交互模型(Raycaster)

### 点击 = 施加 / 装备 / 触发

```js
function handle3DPick(group) {
  switch (group.userData.type) {
    case "consumable":  onApplyConsumable(group.userData.id); break;
    case "decor":       onEquipDecor(group.userData.decorId); break;
    case "character":   onPatCharacter(); break;
  }
}
```

### Hover 反馈 = 放大 + 柔光外圈

```js
function setHover(group, on) {
  group.scale.setScalar(on ? 1.08 : 1.0);
  const ring = group.getObjectByName("hover_ring");
  if (ring) ring.material.opacity = on ? 0.7 : 0;
  canvas.style.cursor = on ? "pointer" : "";
}
```

每个 prop Group 下预放一个 `RingGeometry`(name="hover_ring",初始 opacity 0),hover 时淡入。

---

## 六、Action Mode 切换

HYBRID 核心:**action-mode 决定哪些道具显示 + HUD 哪个面板显示**。

```js
function setActionMode(action) {
  // 1. HTML: 切 HUD 面板
  document.querySelectorAll(".action-mode").forEach(el => {
    el.hidden = (el.dataset.action !== action);
  });
  // 2. 3D: 切道具组可见性
  consumablePropsGroup.visible = (action === "apply");
  decorPropsGroup.visible      = (action === "dress");
  // 3. 切时记 log 用于 self-test
  log.uiTransition(`action:${action}`);
}
```

### 常见 action

| Action | 3D 层显示 | 2D HUD 面板 |
|--------|---------|-----------|
| `home`    | 只核心对象 | 主操作按钮 |
| `apply`   | 核心 + 消耗品道具 | 日使用次数 + 返回按钮 |
| `dress`   | 核心 + 饰品道具 | 卸下 + 完成按钮 |
| `album`   | 核心(静态) | 照片网格 |
| `catalog` | 核心(静态) | 饰品网格 |

**设计要点**:action=home/album/catalog 时核心对象还在转,玩家不会失去"主人公"的感觉。

---

## 七、核心 3D 对象:纯几何拼装法

复杂 GLTF 资产未必有,用几何拼的方法既自包含又够用:

### 拟人化角色样例(character-avatar-3d.mjs)

```
身体     : SphereGeometry(1.0) × scale(1, 0.9, 1)  — 略扁蛋
耳朵 × 2 : SphereGeometry(0.28) × scale(0.6, 1.2, 0.8)  — 扁椭球
耳朵内  : SphereGeometry(0.16) × scale(0.5, 1.1, 0.4)  — 小扁
眼睛 × 2 : SphereGeometry(0.08)                        — 小黑球
腮 × 2   : CircleGeometry(0.12) + opacity 0.6          — 透明圆片
脚 × 4   : CylinderGeometry(0.15, 0.18, 0.3)           — 短柱
饰品槽   : Group(name=slot_head/neck/body)             — 空槽位
```

材质:`MeshPhongMaterial` 微 shininess(6) + 冷 specular(0x2a2235) — **不要**用 MeshLambertMaterial(太平),也不要高 shininess(>20 看塑料)。

### 桌面场景样例(可扩)

```
台面     : PlaneGeometry(5, 5) + 半透明 MeshPhysicalMaterial
道具柄   : CylinderGeometry(0.02, 0.02, 2.5) + 轻微倾斜
细线     : Line(y 方向一条细线)
标记物  : SphereGeometry(0.08, 8, 6) 两色
互动对象(跃起): ConeGeometry + SphereGeometry 组合
```

---

## 八、态驱动的视觉(4 态角色范例)

```js
function setState(newState) {
  // 眼睛形状
  eye.scale.y = newState === "SLEEPING" ? 0.1 : 1.0;
  // 耳朵内色深化
  earInner.material.color.setHex(newState === "CLOSE" ? 0xFF94A8 : 0xFFB7C5);
  // 腮红不透明度
  cheekMat.opacity = { UNFAMILIAR: 0.2, FAMILIAR: 0.5, CLOSE: 0.75, SLEEPING: 0.4 }[newState];
  // Zzz 粒子显隐
  zzzGroup.visible = newState === "SLEEPING";
  heartGroup.visible = newState === "CLOSE";
}
```

**核心**:态改变**不改变身体形状**(玩家会认不出),只改表情 / 颜色 / 粒子 / 眨眼。

---

## 九、饰品槽挂载

```js
function equipDecor(slotName, decorId) {
  const slot = root.getObjectByName(`slot_${slotName}`);
  while (slot.children.length) slot.remove(slot.children[0]);
  if (!decorId) return;
  const mesh = buildDecorMesh(decorId);   // 纯几何拼的饰品
  slot.add(mesh);
}
```

**关键**:
- `slot_head` 在 y=1.95(头顶上方,挂冠 / 帽 / 眼罩)
- `slot_neck` 在 y=0.45, z=0.5(脖子前方,挂项圈 / 围巾)
- `slot_body` 在 y=0.8(身体中心,挂披风 / 衣服)
- 饰品 mesh 的 center 与 slot.position 对齐,不用额外偏移

---

## 十、粒子氛围(柔色花瓣)

```js
for (let i = 0; i < 18; i++) {
  const petal = new THREE.Mesh(
    new THREE.CircleGeometry(0.05, 6),
    new THREE.MeshBasicMaterial({
      color: paletteFromPack[i % paletteFromPack.length],
      transparent: true, opacity: 0.6, side: THREE.DoubleSide,
    }),
  );
  petal.userData = { speed: 0.3 + Math.random() * 0.4, drift: Math.random() * Math.PI * 2 };
  // update: y -= speed*dt; x = x0 + sin(drift) * 0.3; y<-0.2时循环
}
```

**数量**:15-20 颗(多了吃性能,少了氛围不足)。颜色从 `pack.visual-vocabulary.md#material_palette` 读取。

---

## 十一、光照设置(防过曝 + 够亮)

```js
const ambient = new THREE.AmbientLight(0xFFF0E0, 0.85);   // 偏暖,强一点
const hemi = new THREE.HemisphereLight(0xFFFAF0, 0xFFE8DD, 0.5);  // 半球光填充
const sun = new THREE.DirectionalLight(0xFFEFD8, 0.7);    // 主光,暖色
const fill = new THREE.DirectionalLight(0xFFB7C5, 0.3);   // 柔色补光

renderer.toneMapping = THREE.LinearToneMapping;    // 不 ACES(柔雾非日光风格)
renderer.toneMappingExposure = 0.82;
renderer.outputColorSpace = THREE.SRGBColorSpace;  // 不然柔色变灰
```

### 实测坑

- 默认 ambient < 0.6 → 主角脸暗成泥灰色,玩家以为没加载
- AmbientLight 0.85 + HemisphereLight 0.5 并用最亮且不刺眼
- **不加** PointLight / SpotLight(单向光源让主角一面亮一面黑,反柔调 pack)

---

## 十二、典型踩坑清单(实施时注意)

1. **canvas 尺寸 = 0**:首帧 CSS layout 没完成,`canvas.clientHeight` = 0 → renderer setSize(0, 0) → 黑屏。用 `ResizeObserver` 监听 + 前 2s 每 200ms 再校准一次。
2. **Action Mode 切换时 canvas 重新 layout**:grid 面积变了,canvas 大小也变。ResizeObserver 自动跟上。
3. **Modal + `[hidden]` CSS 优先级**:`.modal { display: flex }` 的类选择器盖住 `[hidden] { display: none }`。**必加** `.modal[hidden] { display: none; }`
4. **道具穿身**:半径 ≥ 核心对象直径 × 1.5,最好 2.0+。
5. **道具遮脸**:y 别设太高(角色眼睛高度 y=1.1,道具 y=1.2 勉强),最好 y=0.8 左右。
6. **AutoDriver 和截图 race condition**:截图脚本最好跑两趟 — 第一趟 `autorun=0` 截 N-1 张静态图,第二趟 `autorun=1` 截 selftest 完成态。
7. **MeshPhongMaterial specular 太亮**:默认 0xffffff,柔色 pack 会发银光变塑料。降到 `0x2a2235`(紫灰)或 `0x665566`。
8. **Three.js 默认 outputColorSpace = LinearSRGB** (r150+):显式设 `SRGBColorSpace`,不然柔色变灰。

---

## 十三、self-test 协议(继承 UI/LEVEL/FIXED 模式)

HYBRID 模式在 console 打的 print 协议和其它模式**完全一致**(便于跨模式对照):

```
[MAIN:init]
[MODE:hybrid]
[DATA:loaded ItemsA=5]
[DATA:loaded ItemsB=5]
[STATE:F-001:INIT->UNFAMILIAR]
[STATE:F-001:UNFAMILIAR->FAMILIAR]
[OUTFIT:check:F-002:passed]
[OUTFIT:multiplier:F-002:example_equip:×1.20]
[GRACEFUL:F-002:daily_cap_reached]
[UI:transition_to:action:apply]
[PALETTE:HybridHUD|char_state=CLOSE|meter=41|lv=4]
[HYBRID-MODE:ready]
```

额外的 HYBRID 专属 log:
- `[PALETTE:HybridMode|layout=3D_core+2D_overlay]`(启动宣告)
- `[PALETTE:HybridHUD|...]`(HUD refresh 时)

---

## 十四、与 UI / LEVEL / FIXED_CAM 的对照

| 维度 | UI | HYBRID | FIXED_CAM | LEVEL |
|------|-----|--------|-----------|-------|
| 视觉主体 | 纯 DOM | 3D 核心 + 2D 右侧 | 3D 桌面 + 2D 叠加 | 3D 大世界 + HUD |
| 相机 | 无 | 固定俯视 | 固定正视 | 第三人称跟随 |
| 玩家移动 | 无 | 无(只点击) | 无 | WASD |
| 适合玩法 | 抽卡 / 商店 / 图鉴 | **角色扮演 / 换装 / 收集陈列 / 拟真模拟** | 对话 / 演出 / 桌面操作 | 探索 / 关卡 |
| 3D bundle | 不用 three.js | 用,~960KB | 用 | 用 |
| 开发复杂度 | 低 | 中 | 中 | 高 |

**选择决策树**:
```
玩家需要移动角色? → LEVEL
没有移动,但要展示 3D 场景? → 角色固定?
  └─ 角色是核心互动对象(换装/装扮/陈列/拟真)? → HYBRID
  └─ 场景是核心互动(桌面操作/对话演出)? → FIXED_CAM
都不需要 3D? → UI
```
