// decor-props.mjs · 5 种饰品道具 — Sprite 优先(pack.image-gen 配置的生图 skill 出图),fallback 几何
import * as THREE from "three";

const TEXTURE_DIR = "res/icons/pet_raising";

const mat = (color, opts = {}) => new THREE.MeshLambertMaterial({ color, ...opts });
const loader = new THREE.TextureLoader();

const COLORS = {
  pink: 0xFFB7C5,
  gold: 0xF5D5A0,
  rose: 0xE8B5C2,
};

export function createDecorProp(decorId, scale = 1.0) {
  const g = new THREE.Group();
  g.userData = { type: "decor", decorId };

  const material = new THREE.SpriteMaterial({ transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.9 * scale, 0.9 * scale, 1);
  g.add(sprite);

  const outline = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.62, 24),
    new THREE.MeshBasicMaterial({ color: COLORS.gold, transparent: true, opacity: 0.0, side: THREE.DoubleSide }),
  );
  outline.rotation.x = -Math.PI / 2;
  outline.position.y = -0.55;
  outline.name = "hover_ring";
  g.add(outline);

  loader.load(
    `${TEXTURE_DIR}/${decorId}_rembg.png`,
    tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      material.map = tex;
      material.needsUpdate = true;
      console.log(`[ASSET:applied:decor:${decorId}.png]`);
    },
    undefined,
    () => {
      g.remove(sprite);
      const fb = _buildDecorGeometry(decorId, scale);
      if (fb) g.add(fb);
      console.warn(`[ASSET:missing:${decorId}.png] using geometry fallback`);
    }
  );

  return g;
}

function _buildDecorGeometry(decorId, scale) {
  const g = new THREE.Group();
  switch (decorId) {
    case "decor_daisy": {
      for (let i = 0; i < 6; i++) {
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), mat(0xFFFFFC));
        const a = (i / 6) * Math.PI * 2;
        petal.position.set(Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25);
        g.add(petal);
      }
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), mat(COLORS.gold)));
      break;
    }
    case "decor_bell": {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 12, 32), mat(0xE8C8A0));
      g.add(ring);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), mat(COLORS.gold));
      bell.position.y = -0.22;
      g.add(bell);
      break;
    }
    default:
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), mat(COLORS.gold)));
  }
  g.scale.setScalar(scale);
  return g;
}
