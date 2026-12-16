import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { typeCameraPose } from '../src/features/book/typeCameraMotion.ts';
import { typeClearanceLimits } from '../src/features/book/typeCameraClearance.ts';

test('camera envelope preserves heading space without locking nearby sorts', () => {
  const camera = new THREE.PerspectiveCamera(47, 2.5, 0.1, 140);
  camera.position.set(0, 9, 11);
  camera.lookAt(0, 0, 4);
  camera.updateMatrixWorld();
  const original = camera.position.toArray(),
    rotation = camera.quaternion.toArray();
  const sorts = [
    { x: 5.72, z: 2.32, limit: 0.43658 },
    { x: 6.76, z: 2.32, limit: 0.64883 },
    { x: 7.8, z: 2.32, limit: 0.54515 },
    { x: 8.84, z: 2.32, limit: 0.39715 },
  ];
  const box = { left: 1135, right: 1238, bottom: 477.313 };
  const frame = { left: 0, top: 324, width: 1440, height: 576 };
  const limits = typeClearanceLimits(camera, sorts, frame, [box]);
  assert.deepEqual(camera.position.toArray(), original);
  assert.deepEqual(camera.quaternion.toArray(), rotation);
  assert.ok(limits.every((h, i) => h > 0.25 && h <= sorts[i].limit));
  assert.ok(limits.some((h, i) => h < sorts[i].limit));
  for (let time = 0; time <= 48; time += 0.5)
    for (const px of [-1, 0, 1])
      for (const py of [-1, 0, 1]) {
        const pose = typeCameraPose(time, px, py);
        camera.position.set(...pose.position);
        camera.lookAt(...pose.target);
        camera.updateMatrixWorld();
        sorts.forEach((sort, i) => {
          const points = [];
          for (const dx of [-0.5, 0.5])
            for (const dz of [-0.56, 0.56]) {
              const p = new THREE.Vector3(sort.x + dx, limits[i], sort.z + dz).project(camera);
              points.push({ x: (p.x + 1) * 720, y: 324 + (1 - p.y) * 288 });
            }
          if (
            Math.max(...points.map((p) => p.x)) >= box.left &&
            Math.min(...points.map((p) => p.x)) <= box.right
          ) {
            assert.ok(Math.min(...points.map((p) => p.y)) > box.bottom + 10);
          }
        });
      }
});
