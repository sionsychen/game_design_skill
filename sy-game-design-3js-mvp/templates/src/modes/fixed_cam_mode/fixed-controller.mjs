// fixed-controller.mjs · FIXED_CAM 模式交互控制器
// 玩家点击 3D 对象触发 HTML 弹窗 / 对话
import * as THREE from "three";
import { log } from "../../core/log-protocol.mjs";

export function createFixedController({ scene, camera, interactables = [], onPick }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function onClick(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactables, false);
    if (hits.length > 0) {
      const target = hits[0].object;
      console.log(`[FIXED:pick:${target.userData.id || target.uuid}]`);
      if (typeof onPick === "function") onPick(target);
    }
  }

  window.addEventListener("click", onClick);

  return {
    addInteractable(obj) { interactables.push(obj); },
    destroy() { window.removeEventListener("click", onClick); },
  };
}
