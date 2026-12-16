import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TYPE_CRUISE,
  typeCameraPose,
  followTypePointer,
  idleTypeLift,
} from '../src/features/book/typeCameraMotion.ts';

test('the persistent camera path closes continuously and preserves the neutral composition', () => {
  assert.deepEqual(typeCameraPose(0).position, [0, 9, 11]);
  for (const t of [0, 7, 19, 35, 48]) {
    const a = typeCameraPose(t),
      b = typeCameraPose(t + TYPE_CRUISE.period);
    a.position.forEach((v, i) => assert.ok(Math.abs(v - b.position[i]) < 1e-10));
    a.target.forEach((v, i) => assert.ok(Math.abs(v - b.target[i]) < 1e-10));
  }
  const before = typeCameraPose(TYPE_CRUISE.period - 0.001).position;
  const after = typeCameraPose(0.001).position;
  before.forEach((v, i) => assert.ok(Math.abs(v - after[i]) < 0.001));
});

test('pointer camera influence remains bounded and returns without overshoot at all frame rates', () => {
  assert.deepEqual(typeCameraPose(12, 100, -100), typeCameraPose(12, 1, -1));
  function run(fps: number) {
    let value = 1;
    for (let i = 0; i < fps; i++) {
      const next = followTypePointer(value, 0, 1 / fps);
      assert.ok(next >= 0 && next <= value);
      value = next;
    }
    return value;
  }
  assert.ok(Math.abs(run(30) - run(120)) < 1e-10);
  assert.equal(followTypePointer(0.5, 1, 0), 0.5);
});

test('ambient type motion is sparse and remains subordinate to the edge lift limit', () => {
  let moving = 0;
  for (let i = 0; i < 1000; i++) {
    if (idleTypeLift(i, 3, 1.8) > 0) moving++;
    for (const time of [0, 3, 9, 20]) {
      const h = idleTypeLift(i, time, 0.3);
      assert.ok(h >= 0 && h <= 0.3 * 0.14);
    }
  }
  assert.ok(moving > 0 && moving < 65);
});
