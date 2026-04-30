// food-props.mjs · 5 种食物道具 — Sprite 优先(pack.image-gen 配置的生图 skill 出图),fallback 几何
import * as THREE from "three";

const TEXTURE_DIR = "res/icons/pet_raising";

const FOOD_IDS = ["food_berry", "food_milk", "food_cookie", "food_fish", "food_cake"];

const mat = (color, opts = {}) => new THREE.MeshLambertMaterial({ color, ...opts });

const loader = new THREE.TextureLoader();

export function createFoodProp(foodId) {
  const g = new THREE.Group();
  g.userData = { type: "food", foodId };

  const material = new THREE.SpriteMaterial({ transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.8, 0.8, 1);
  g.add(sprite);

  const outline = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.56, 24),
    new THREE.MeshBasicMaterial({ color: 0xF5D5A0, transparent: true, opacity: 0.0, side: THREE.DoubleSide }),
  );
  outline.rotation.x = -Math.PI / 2;
  outline.position.y = -0.5;
  outline.name = "hover_ring";
  g.add(outline);

  loader.load(
    `${TEXTURE_DIR}/${foodId}_rembg.png`,
    tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      material.map = tex;
      material.needsUpdate = true;
      console.log(`[ASSET:applied:food:${foodId}.png]`);
    },
    undefined,
    () => {
      g.remove(sprite);
      const fallback = _buildFoodGeometry(foodId);
      if (fallback) g.add(fallback);
      console.warn(`[ASSET:missing:${foodId}.png] using geometry fallback`);
    }
  );

  return g;
}

function _buildFoodGeometry(foodId) {
  const g = new THREE.Group();
  switch (foodId) {
    case "food_berry": {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), mat(0xE85B7A));
      g.add(berry);
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 8), mat(0xA8E6CF));
      leaf.position.y = 0.22;
      g.add(leaf);
      return g;
    }
    case "food_milk": {
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.35, 16), mat(0xFFFDF4));
      g.add(glass);
      return g;
    }
    case "food_cookie": {
      const biscuit = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), mat(0xE8C8A0));
      g.add(biscuit);
      return g;
    }
    case "food_fish": {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), mat(0xC4B8A8));
      body.scale.set(1.4, 0.7, 0.7);
      g.add(body);
      return g;
    }
    case "food_cake": {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.2, 16), mat(0xFFEEDD));
      g.add(base);
      const cream = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 16), mat(0xFFB7C5));
      cream.position.y = 0.14;
      g.add(cream);
      return g;
    }
    default:
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), mat(0xF5D5A0)));
      return g;
  }
}
