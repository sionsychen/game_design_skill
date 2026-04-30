// hybrid-init.mjs · HYBRID 模式启动
// 核心 3D 角色(canvas 左/中)+ 2D HTML UI(右/边/弹窗)
// 适合养成类玩法:宠物 / 钓鱼 / 桌面烹饪 / 换装舞台(pack 定义的 UX verb list)
import * as THREE from "three";
import { log, bus } from "../../core/log-protocol.mjs";
import { gameState } from "../../core/game-state.mjs";
import { dataLoader } from "../../core/data-loader.mjs";
import { outfitSystem } from "../../core/outfit-system.mjs";
import { uiBase } from "../../core/ui-base.mjs";

export async function start({
  expectedCsvs = [],
  outfitHooks = {},
  outfitMultipliers = {},
  onReady,
  cameraPosition,
  cameraLookAt,
  backgroundColor = 0xFFF8E7,
  buildScene,              // ({ scene, camera, renderer }) => 项目层搭 3D 内容
} = {}) {
  gameState.init();
  outfitSystem.init();
  outfitSystem.configure(outfitHooks, outfitMultipliers);

  log.palette("Pink", { hex: "#FFB7C5" });
  log.palette("Gold", { hex: "#F5D5A0" });
  log.palette("Mint", { hex: "#A8E6CF" });
  log.palette("Cream_bg", { hex: "#FFF8E7" });
  log.palette("HybridMode", { layout: "3D_core+2D_overlay" });

  if (expectedCsvs.length > 0) {
    await dataLoader.loadAll(expectedCsvs);
  }

  // === Three.js renderer ===
  const canvas = document.getElementById("gl-canvas");
  canvas.style.display = "block";
  // HYBRID 模式:canvas 只占上半/左半,由 CSS 控制,JS 只按 canvas 实际尺寸跟
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.LinearToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(backgroundColor);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.copy(cameraPosition || new THREE.Vector3(0, 2, 5.5));
  camera.lookAt(cameraLookAt || new THREE.Vector3(0, 1.1, 0));

  // 柔光 + 暖色主灯 + 半球光(更亮地填充阴影)
  const ambient = new THREE.AmbientLight(0xFFF0E0, 0.85);
  scene.add(ambient);
  const hemi = new THREE.HemisphereLight(0xFFFAF0, 0xFFE8DD, 0.5);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFEFD8, 0.7);
  sun.position.set(3, 6, 4);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xFFB7C5, 0.3);
  fill.position.set(-4, 2, 3);
  scene.add(fill);

  // 地面圆垫(让宠物有落脚感)
  const padGeo = new THREE.CircleGeometry(2.2, 48);
  const padMat = new THREE.MeshLambertMaterial({ color: 0xFFD8E0 });
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0;
  scene.add(pad);

  // 装饰:地垫外圈金纹(简)
  const ringGeo = new THREE.RingGeometry(2.15, 2.25, 48);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xF5D5A0, side: THREE.DoubleSide, transparent: true, opacity: 0.7 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.01;
  scene.add(ring);

  // 漂浮樱花粒子(柔氛围)
  const sakuraGroup = _createSakuraParticles();
  scene.add(sakuraGroup);

  // === 自适应尺寸(follow canvas CSS 大小)===
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
  // 首帧后再 resize 一次(CSS layout 完成才有 clientHeight)
  requestAnimationFrame(resize);
  // 监听 canvas 尺寸变化(action-mode 切换 / 媒体查询断点 都可能触发)
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(() => resize()).observe(canvas);
  }
  // 兜底:前 2 秒每 200ms 再校准一次
  let _kicks = 0;
  const kickTimer = setInterval(() => {
    resize();
    _kicks++;
    if (_kicks > 10) clearInterval(kickTimer);
  }, 200);

  // === 项目层搭 3D 内容 ===
  let projectUpdate = null;
  if (typeof buildScene === "function") {
    const built = await buildScene({ scene, camera, renderer });
    if (built && typeof built.update === "function") {
      projectUpdate = built.update;
    }
  }

  // === render loop ===
  const clock = new THREE.Clock();
  function tick() {
    const dt = clock.getDelta();
    if (projectUpdate) projectUpdate(dt);
    // 樱花飘落
    _updateSakura(sakuraGroup, dt);
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  if (typeof onReady === "function") {
    await onReady({ scene, camera, renderer });
  }

  console.log("[HYBRID-MODE:ready]");
  return { scene, camera, renderer };
}

// ==== 樱花粒子(简) ====
function _createSakuraParticles() {
  const g = new THREE.Group();
  const geo = new THREE.CircleGeometry(0.05, 6);
  for (let i = 0; i < 18; i++) {
    const color = [0xFFB7C5, 0xFFE4EC, 0xFFC8D8][i % 3];
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
    mesh.userData = {
      x0: (Math.random() - 0.5) * 6,
      y0: 3 + Math.random() * 2,
      z0: (Math.random() - 0.5) * 4,
      speed: 0.3 + Math.random() * 0.4,
      drift: Math.random() * Math.PI * 2,
    };
    mesh.position.set(mesh.userData.x0, mesh.userData.y0, mesh.userData.z0);
    g.add(mesh);
  }
  return g;
}

function _updateSakura(group, dt) {
  for (const m of group.children) {
    m.position.y -= m.userData.speed * dt;
    m.userData.drift += dt * 0.5;
    m.position.x = m.userData.x0 + Math.sin(m.userData.drift) * 0.3;
    m.rotation.z += dt * 0.8;
    if (m.position.y < -0.2) {
      m.position.y = m.userData.y0;
      m.userData.x0 = (Math.random() - 0.5) * 6;
      m.position.x = m.userData.x0;
    }
  }
}
