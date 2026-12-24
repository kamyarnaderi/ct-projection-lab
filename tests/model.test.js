const { test } = require("node:test");
const assert = require("node:assert/strict");
const { project, sample, reconstruct, display, ramp } = require("../model.js");
const disk = [[0, 0, 0.5, 0.5, 1]];
const n = 129;
test("central ray is the diameter and outside rays are zero", () => {
  const row = project(n, 1, disk)[0];
  assert.equal(row[64], 1);
  assert.equal(row[0], 0);
});
test("projection of a circle is invariant under rotation", () => {
  const rows = project(n, 24, disk);
  for (const row of rows)
    row.forEach((v, i) => assert.ok(Math.abs(v - rows[0][i]) < 1e-10));
});
test("integrated projection equals weighted ellipse area", () => {
  for (const row of project(512, 32, [[0.13, -0.04, 0.46, 0.31, 0.8]]))
    assert.ok(
      Math.abs(
        row.reduce((a, b) => a + b, 0) / 256 - Math.PI * 0.46 * 0.31 * 0.8,
      ) < 0.001,
    );
});
test("reconstruction of a disk has approximately unit central intensity", () => {
  const output = reconstruct(project(n, 180, disk));
  assert.ok(Math.abs(output[64 * n + 64] - 1) < 0.05);
});
test("additional views reduce mean squared error for the teaching phantom", () => {
  const target = sample(128);
  const mse = (k) =>
    reconstruct(project(128, k)).reduce(
      (a, v, i) => a + (v - target[i]) ** 2,
      0,
    ) / target.length;
  assert.ok(mse(160) < mse(12) * 0.5);
});
test("filtering leaves measured samples intact", () => {
  const rows = project(48, 24);
  const copy = rows[0].slice();
  assert.notDeepEqual(reconstruct(rows), reconstruct(rows, false));
  assert.deepEqual(rows[0], copy);
});
test("zero signal stays zero", () => {
  assert.ok(ramp(new Float64Array(64)).every((v) => v === 0));
  assert.ok(reconstruct(project(n, 10, [])).every((v) => v === 0));
});
test("windowing clamps at both edges", () => {
  assert.deepEqual(
    [-1, 0, 0.5, 1, 1.5].map((x) => display(x, 0.5, 1)),
    [0, 0, 128, 255, 255],
  );
});
test("malformed acquisition and zero width rejected", () => {
  for (const fn of [
    () => project(n, 0),
    () => sample(0),
    () => display(1, 1, 0),
    () => reconstruct([]),
    () => reconstruct([new Float64Array(9), []]),
  ])
    assert.throws(fn, RangeError);
});
