// level-init.mjs · LEVEL 模式启动
// Three.js scene + 第三人称 camera + HTML HUD overlay
import * as THREE from "three";
import { log, bus } from "../../core/log-protocol.mjs";
import { gameState } from "../../core/game-state.mjs";
import { dataLoader } from "../../core/data-loader.mjs";
import { outfitSystem } from "../../core/outfit-system.mjs";
import { uiBase } from "../../core/ui-base.mjs";
import { createLevelPlayer } from "./level-player.mjs";

export async function start({ expectedCsvs = [], outfitHooks = {}, outfitMultipliers = {}, onReady, initialPlayerPos }) {
  // 基础系统
  gameState.init();
  outfitSystem.init();
  outfitSystem.configure(outfitHooks, outfitMultipliers);
  log.palette("Pink", { hex: "#FFB7C5" });
  log.palette("Gold", { hex: "#F5D5A0" });
  log.palette("Mint", { hex: "#A8E6CF" });

  if (expectedCsvs.length > 0) {
    await dataLoader.loadAll(expectedCsvs);
  }

  // Three.js scene
  const canvas = document.getElementById("gl-canvas");
  canvas.style.display = "block";

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.LinearToneMapping;      // ★ 柔雾
  renderer.toneMappingExposure = 0.78;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xFFF8E7);         // 奶油白,永不纯白

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 5, 10);

  // 柔光 + 暖向光,避免过曝
  const ambient = new THREE.AmbientLight(0xFFF0E0, 0.45);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xFFEFD8, 0.55);
  sun.position.set(5, 10, 5);
  scene.add(sun);

  // 占位地面(奶油白)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 50),
    new THREE.MeshLambertMaterial({ color: 0xFFF8E7 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // 玩家(第三人称 follow camera 集成在 level-player)
  const player = createLevelPlayer({
    scene,
    camera,
    initialPosition: initialPlayerPos || new THREE.Vector3(0, 1, 0),
  });

  // resize
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // render loop
  const clock = new THREE.Clock();
  function tick() {
    const dt = clock.getDelta();
    player.update(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  if (typeof onReady === "function") {
    await onReady({ scene, camera, renderer, player });
  }

  console.log("[LEVEL-MODE:ready]");
  return { scene, camera, renderer, player };
}
