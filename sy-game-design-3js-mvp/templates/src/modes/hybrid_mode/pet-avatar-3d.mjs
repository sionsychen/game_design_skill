// pet-avatar-3d.mjs · 核心 avatar 对象 — Sprite 优先(运行时生图),失败回退纯几何
// 支持 3 槽位饰品附着 + 4 态视觉(UNFAMILIAR/FAMILIAR/CLOSE/SLEEPING)
// 不依赖外部模型,skill 自包含
import * as THREE from "three";

const AVATAR_TEXTURE_URL = "assets/icons/avatar/core_avatar_rembg.png";

const PALETTE = {
  cream:  0xFFFBF0,
  primary: 0xFFB7C5,
  accent: 0xF5D5A0,
  highlight: 0xA8E6CF,
  shadow: 0x5A4A6A,
  secondary: 0xE8B5C2,
};

function mat(color, opts = {}) {
  return new THREE.MeshPhongMaterial({ color, shininess: 6, specular: 0x2a2235, ...opts });
}

export function createPetAvatar3D() {
  const root = new THREE.Group();
  root.name = "PetAvatar3D";

  // === 主角:宠物 Sprite(PlaneGeometry + texture)===
  // 使用 Plane + MeshBasicMaterial + transparent 可实现"billboard 面向相机"效果
  // 但用 Three.js Sprite 更简单(自动面向相机)
  const loader = new THREE.TextureLoader();
  const petMaterial = new THREE.SpriteMaterial({
    transparent: true,
    opacity: 1.0,
  });
  const petSprite = new THREE.Sprite(petMaterial);
  petSprite.scale.set(2.6, 2.6, 1);    // 视觉大小
  petSprite.position.set(0, 1.3, 0);   // 离地 1.3
  petSprite.userData.type = "pet";
  root.add(petSprite);

  // 加载贴图(失败时保留无贴图的 Sprite,不会报错)
  loader.load(
    AVATAR_TEXTURE_URL,
    tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      petMaterial.map = tex;
      petMaterial.needsUpdate = true;
      console.log("[ASSET:applied:PetAvatar:core_avatar.png]");
    },
    undefined,
    err => {
      console.warn("[ASSET:missing:core_avatar.png]", err);
      // 没贴图的话,给 Sprite 一个柔粉占位色
      petMaterial.color = new THREE.Color(PALETTE.primary);
      petMaterial.needsUpdate = true;
    }
  );

  // === 饰品挂载点(Group)===
  const slotHead = new THREE.Group();
  slotHead.name = "slot_head";
  slotHead.position.set(0, 2.5, 0.1);
  root.add(slotHead);

  const slotNeck = new THREE.Group();
  slotNeck.name = "slot_neck";
  slotNeck.position.set(0, 0.7, 0.15);
  root.add(slotNeck);

  const slotBody = new THREE.Group();
  slotBody.name = "slot_body";
  slotBody.position.set(0, 0.5, 0.1);
  root.add(slotBody);

  // === 态视觉元素(Zzz / 心形粒子)===
  const zzzGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const zzz = new THREE.Mesh(
      new THREE.SphereGeometry(0.08 + i * 0.02, 10, 6),
      new THREE.MeshBasicMaterial({ color: 0xC4B3D4, transparent: true, opacity: 0.75 }),
    );
    zzz.position.set(0.9 + i * 0.15, 2.3 + i * 0.25, 0.5);
    zzz.userData.phase = i;
    zzzGroup.add(zzz);
  }
  zzzGroup.visible = false;
  root.add(zzzGroup);

  // 心形(Shape)
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, 0);
  heartShape.bezierCurveTo(0, 0.3, -0.4, 0.3, -0.4, 0);
  heartShape.bezierCurveTo(-0.4, -0.25, 0, -0.25, 0, -0.55);
  heartShape.bezierCurveTo(0, -0.25, 0.4, -0.25, 0.4, 0);
  heartShape.bezierCurveTo(0.4, 0.3, 0, 0.3, 0, 0);
  const heartGeo = new THREE.ShapeGeometry(heartShape);
  const heartMat = new THREE.MeshBasicMaterial({ color: PALETTE.primary, transparent: true, opacity: 0.85, side: THREE.DoubleSide });

  const heartGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const h = new THREE.Mesh(heartGeo, heartMat.clone());
    h.scale.setScalar(0.18);
    h.position.set(-0.5 + i * 0.5, 2.7 + Math.sin(i) * 0.2, 0.3);
    h.userData.phase = i * 0.5;
    heartGroup.add(h);
  }
  heartGroup.visible = false;
  root.add(heartGroup);

  // === 状态机驱动的视觉 ===
  const state = {
    current: "UNFAMILIAR",
    breathPhase: 0,
  };

  function setState(newState) {
    state.current = newState;
    // Sprite 色调微调模拟态变化(腮红亮度)
    const tint = {
      UNFAMILIAR: 0xE8DCDC,   // 略灰
      FAMILIAR:   0xFFF8E7,   // 正常
      CLOSE:      0xFFE4E8,   // 粉润
      SLEEPING:   0xDCD0E0,   // 偏夜
    }[newState] || 0xFFFFFF;
    petMaterial.color = new THREE.Color(tint);
    petMaterial.needsUpdate = true;
    zzzGroup.visible = newState === "SLEEPING";
    heartGroup.visible = newState === "CLOSE";
  }

  function update(dt) {
    state.breathPhase += dt * 1.5;
    // 呼吸:sprite 整体缩放
    const breath = 1 + Math.sin(state.breathPhase) * 0.025;
    petSprite.scale.set(2.6 * breath, 2.6 * breath, 1);

    // Zzz 上浮 + 淡
    for (const z of zzzGroup.children) {
      z.position.y = 2.3 + z.userData.phase * 0.25 + Math.sin(state.breathPhase * 1.2 + z.userData.phase) * 0.2;
      z.material.opacity = 0.5 + 0.25 * Math.sin(state.breathPhase + z.userData.phase);
    }
    // 心形漂浮
    for (const h of heartGroup.children) {
      const t = state.breathPhase * 1.5 + h.userData.phase;
      h.position.y = 2.7 + Math.sin(t) * 0.2;
      h.rotation.z = Math.sin(t) * 0.2;
      h.material.opacity = 0.55 + 0.3 * Math.sin(t * 2);
    }
  }

  // === 装扮饰品:优先用 2D PlaneGeometry + texture(decor PNG),fallback 到几何 ===
  function equipDecor(slotName, decorId) {
    const slot = root.getObjectByName(`slot_${slotName}`);
    if (!slot) return;
    while (slot.children.length) slot.remove(slot.children[0]);
    if (!decorId) return;

    const texPath = `res/icons/pet_raising/${decorId}_rembg.png`;
    const decorMat = new THREE.SpriteMaterial({ transparent: true });
    const decorSprite = new THREE.Sprite(decorMat);
    decorSprite.scale.set(0.9, 0.9, 1);
    slot.add(decorSprite);

    loader.load(
      texPath,
      tex => {
        tex.colorSpace = THREE.SRGBColorSpace;
        decorMat.map = tex;
        decorMat.needsUpdate = true;
        console.log(`[ASSET:applied:${slotName}:${decorId}.png]`);
      },
      undefined,
      () => {
        // fallback:换成几何占位
        slot.remove(decorSprite);
        const fallback = _buildDecorGeometry(decorId);
        if (fallback) slot.add(fallback);
      }
    );
  }

  function _buildDecorGeometry(decorId) {
    switch (decorId) {
      case "decor_daisy": {
        const ring = new THREE.Group();
        for (let i = 0; i < 6; i++) {
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), mat(0xFFFFFE));
          const a = (i / 6) * Math.PI * 2;
          petal.position.set(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22);
          ring.add(petal);
        }
        ring.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), mat(PALETTE.accent)));
        return ring;
      }
      case "decor_bell": {
        const g = new THREE.Group();
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 12, 32), mat(0xE8C8A0));
        ring.rotation.x = Math.PI / 2;
        g.add(ring);
        const bell = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat(PALETTE.accent));
        bell.position.set(0, -0.05, 0.25);
        g.add(bell);
        return g;
      }
      default: return new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), mat(PALETTE.accent));
    }
  }

  setState("UNFAMILIAR");

  return {
    root,
    setState,
    equipDecor,
    update,
    get currentState() { return state.current; },
  };
}
