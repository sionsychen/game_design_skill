// prop-picker.mjs · 3D 道具点击交互 (raycaster)
// 通用:任何 mesh 的 userData.type 非空即可响应
import * as THREE from "three";

export function createPropPicker({ camera, canvas, propGroups = [], onPick, onHover }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hovered = null;

  function pointerNDC(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function findPickableGroup(obj) {
    let cur = obj;
    while (cur) {
      if (cur.userData && cur.userData.type) return cur;
      cur = cur.parent;
    }
    return null;
  }

  function allMeshes() {
    const list = [];
    for (const g of propGroups) {
      if (!g || !g.visible) continue;
      g.traverse(n => { if (n.isMesh) list.push(n); });
    }
    return list;
  }

  function onMove(e) {
    pointerNDC(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(allMeshes(), false);
    let target = null;
    for (const h of hits) {
      target = findPickableGroup(h.object);
      if (target) break;
    }
    if (target !== hovered) {
      if (hovered) _setHover(hovered, false);
      hovered = target;
      if (hovered) _setHover(hovered, true);
      if (onHover) onHover(hovered);
      canvas.style.cursor = hovered ? "pointer" : "";
    }
  }

  function onClick(e) {
    pointerNDC(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(allMeshes(), false);
    for (const h of hits) {
      const target = findPickableGroup(h.object);
      if (target) {
        if (onPick) onPick(target);
        return;
      }
    }
  }

  function _setHover(group, on) {
    const ring = group.getObjectByName("hover_ring");
    if (ring) ring.material.opacity = on ? 0.7 : 0.0;
    group.scale.setScalar(on ? 1.08 : 1.0);
  }

  canvas.addEventListener("mousemove", onMove);
  canvas.addEventListener("click", onClick);

  return {
    destroy() {
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("click", onClick);
    },
    setGroups(groups) { propGroups = groups; },
  };
}
