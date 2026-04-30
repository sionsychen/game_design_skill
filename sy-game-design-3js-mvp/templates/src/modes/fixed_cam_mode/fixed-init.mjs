// fixed-init.mjs · FIXED_CAM 模式启动
// 固定摄像机 + 3D 桌面场景 + HTML overlay 主交互
// 用于剧情对话 / 钓鱼 / 拍照桌面玩法
import * as THREE from "three";
import { log, bus } from "../../core/log-protocol.mjs";
import { gameState } from "../../core/game-state.mjs";
import { dataLoader } from "../../core/data-loader.mjs";
import { outfitSystem } from "../../core/outfit-system.mjs";
import { uiBase } from "../../core/ui-base.mjs";

export async function start({ expectedCsvs = [], outfitHooks = {}, outfitMultipliers = {}, onReady, cameraPosition, cameraLookAt }) {
  gameState.init();
  outfitSystem.init();
  outfitSystem.configure(outfitHooks, outfitMultipliers);
  log.palette("Pink", { hex: "#FFB7C5" });
  log.palette("Gold", { hex: "#F5D5A0" });
  log.palette("Mint", { hex: "#A8E6CF" });

  if (expectedCsvs.length > 0) {
    await dataLoader.loadAll(expectedCsvs);
  }

  const canvas = document.getElementById("gl-canvas");
  canvas.style.display = "block";

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.LinearToneMapping;
  renderer.toneMappingExposure = 0.78;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xFFF8E7);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.copy(cameraPosition || new THREE.Vector3(0, 3, 6));
  camera.lookAt(cameraLookAt || new THREE.Vector3(0, 1, 0));

  const ambient = new THREE.AmbientLight(0xFFF0E0, 0.45);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xFFEFD8, 0.55);
  sun.position.set(5, 10, 5);
  scene.add(sun);

  // 固定摄像机不响应玩家旋转(钓鱼 / 拍照桌面玩法)
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function tick() {
    const dt = clock.getDelta();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  if (typeof onReady === "function") {
    await onReady({ scene, camera, renderer });
  }

  console.log("[FIXED-CAM-MODE:ready]");
  return { scene, camera, renderer };
}
