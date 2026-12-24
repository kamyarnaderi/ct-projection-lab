const { sample, project, reconstruct } = require("../model.js");
const n = 192;
const target = sample(n);
for (const k of [6, 24, 60, 180]) {
  const values = reconstruct(project(n, k));
  const mse =
    values.reduce((sum, v, i) => sum + (v - target[i]) ** 2, 0) / values.length;
  console.log(k, Math.sqrt(mse).toFixed(4));
}
