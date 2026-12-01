import * as THREE from 'three';
import { TYPE_CRUISE, typeCameraPose } from './typeCameraMotion.ts';

export interface TypeClearanceSort {
  x: number;
  z: number;
  limit: number;
}
export interface TypeClearanceBox {
  left: number;
  right: number;
  bottom: number;
}

/** Compute once per layout. Lift limits stay fixed while the camera cruises. */
export function typeClearanceLimits(
  camera: THREE.PerspectiveCamera,
  sorts: TypeClearanceSort[],
  frame: { left: number; top: number; width: number; height: number },
  boxes: TypeClearanceBox[],
) {
  const limits = sorts.map((sort) => sort.limit);
  const view = new THREE.Matrix4(),
    point = new THREE.Vector3();
  const originalPosition = camera.position.clone(),
    originalRotation = camera.quaternion.clone();
  const corners = [
    [-0.5, -0.56],
    [-0.5, 0.56],
    [0.5, -0.56],
    [0.5, 0.56],
  ];
  for (let time = 0; time < TYPE_CRUISE.period; time += 2) {
    for (const px of [-1, 0, 1])
      for (const py of [-1, 0, 1]) {
        const pose = typeCameraPose(time, px, py);
        camera.position.set(...pose.position);
        camera.lookAt(...pose.target);
        camera.updateMatrixWorld();
        view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        const m = view.elements;
        sorts.forEach((sort, index) => {
          let left = Infinity,
            right = -Infinity;
          for (const [dx, dz] of corners) {
            point.set(sort.x + dx, sort.limit, sort.z + dz).applyMatrix4(view);
            const x = frame.left + ((point.x + 1) * frame.width) / 2;
            left = Math.min(left, x);
            right = Math.max(right, x);
          }
          for (const box of boxes) {
            if (right < box.left - 20 || left > box.right + 20) continue;
            const boundary = 1 - (2 * (box.bottom + 12 - frame.top)) / frame.height;
            for (const [dx, dz] of corners) {
              const x = sort.x + dx,
                z = sort.z + dz;
              const denominator = m[5] - boundary * m[7];
              if (denominator <= 0) continue;
              const height =
                (boundary * (m[3] * x + m[11] * z + m[15]) - (m[1] * x + m[9] * z + m[13])) /
                denominator;
              limits[index] = Math.min(limits[index], Math.max(0, height));
            }
          }
        });
      }
  }
  camera.position.copy(originalPosition);
  camera.quaternion.copy(originalRotation);
  camera.updateMatrixWorld();
  return limits;
}
