// level-player.mjs · 第三人称玩家 + WASD + 鼠标视角
// 参考 [camera-controls.md](../../../references/camera-controls.md) 的 yaw/pitch 数学
// 柔和失败:没有死亡 / 红屏 / 振动
import * as THREE from "three";

const WALK_SPEED = 5.0;
const RUN_SPEED = 8.0;
const JUMP_VELOCITY = 6.0;
const GRAVITY = 14.0;
const MOUSE_SENSITIVITY = 0.0025;

export function createLevelPlayer({ scene, camera, initialPosition }) {
  // 玩家 mesh(BoxGeometry 占位 1×2×1,粉色)
  const geometry = new THREE.BoxGeometry(1, 2, 1);
  const material = new THREE.MeshLambertMaterial({ color: 0xFFB7C5 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(initialPosition);
  scene.add(mesh);

  // 第三人称 follow: camera 相对 mesh 保持偏移,yaw/pitch 控制旋转
  let yaw = 0;
  let pitch = -0.15;    // 略微俯视
  const camOffset = 5;   // 距离
  const camHeight = 2.5; // 相机抬高
  const velocity = new THREE.Vector3(0, 0, 0);
  const keys = new Set();
  let isOnFloor = true;

  // 输入
  document.addEventListener("keydown", e => {
    keys.add(e.code);
    if (e.code === "Escape") {
      if (document.pointerLockElement) document.exitPointerLock();
      else document.body.requestPointerLock?.();
    }
  });
  document.addEventListener("keyup", e => keys.delete(e.code));

  document.addEventListener("mousemove", e => {
    if (document.pointerLockElement !== document.body) return;
    yaw -= e.movementX * MOUSE_SENSITIVITY;
    pitch -= e.movementY * MOUSE_SENSITIVITY;
    pitch = Math.max(-Math.PI / 2.4, Math.min(Math.PI / 4, pitch));
  });

  // 点击 canvas 请求 pointer lock(标准 FPS 模式)
  document.addEventListener("click", () => {
    if (!document.pointerLockElement) document.body.requestPointerLock?.();
  });

  function update(dt) {
    // 键位转相机相对移动
    let mx = 0, mz = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp")) mz -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) mz += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) mx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) mx += 1;
    const running = keys.has("ShiftLeft") || keys.has("ShiftRight");
    const speed = running ? RUN_SPEED : WALK_SPEED;

    // yaw 旋转输入向量
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);
    const wx = mx * cosY - mz * sinY;
    const wz = mx * sinY + mz * cosY;
    const len = Math.hypot(wx, wz) || 1;
    velocity.x = (wx / len) * speed * (len > 0 ? 1 : 0);
    velocity.z = (wz / len) * speed * (len > 0 ? 1 : 0);

    // 跳跃
    if ((keys.has("Space")) && isOnFloor) {
      velocity.y = JUMP_VELOCITY;
      isOnFloor = false;
    }
    // 重力
    velocity.y -= GRAVITY * dt;

    // 积分
    mesh.position.x += velocity.x * dt;
    mesh.position.y += velocity.y * dt;
    mesh.position.z += velocity.z * dt;

    // 简易地面碰撞
    if (mesh.position.y <= 1) {
      mesh.position.y = 1;
      velocity.y = 0;
      isOnFloor = true;
    }

    // 玩家朝向 = 相机 yaw(无 pitch)
    mesh.rotation.y = yaw;

    // camera follow
    camera.position.x = mesh.position.x + Math.sin(yaw) * Math.cos(pitch) * camOffset;
    camera.position.z = mesh.position.z + Math.cos(yaw) * Math.cos(pitch) * camOffset;
    camera.position.y = mesh.position.y + camHeight + Math.sin(pitch) * camOffset * -0.5;
    camera.lookAt(mesh.position.x, mesh.position.y + 1.5, mesh.position.z);
  }

  return {
    mesh,
    update,
    get position() { return mesh.position; },
    set position(v) { mesh.position.copy(v); },
  };
}
