/* Parallel-beam classroom model. Coordinates are in units of phantom radius. */
(function (host) {
  "use strict";
  // Centre x, centre y, radii, additive contrast. Synthetic, axis-aligned ellipses.
  const phantom = [
    [0, 0, 0.76, 0.91, 0.86],
    [0, 0, 0.698, 0.85, -0.48],
    [-0.28, -0.16, 0.225, 0.31, -0.23],
    [0.28, -0.16, 0.225, 0.31, -0.23],
    [0, 0.43, 0.14, 0.159, 0.46],
    [0, 0.43, 0.06, 0.07, -0.35],
    [-0.31, 0.29, 0.115, 0.072, 0.18],
    [0.31, 0.29, 0.115, 0.072, 0.18],
    [0.28, -0.23, 0.065, 0.065, 0.4],
    [0.28, -0.06, 0.045, 0.045, 0.4],
    [-0.28, -0.1, 0.032, 0.032, 0.4],
    [0, -0.62, 0.076, 0.076, 0.23],
  ];

  function grid(n) {
    if (!Number.isInteger(n) || n < 8 || n > 512)
      throw new RangeError("Invalid grid");
    const dx = 2 / n;
    return Float64Array.from({ length: n }, (_, i) => (i + 0.5) * dx - 1);
  }

  function sample(n, shapes = phantom) {
    const p = grid(n),
      result = new Float64Array(n * n);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        for (const [x, y, a, b, w] of shapes) {
          if (((p[i] - x) / a) ** 2 + ((p[j] - y) / b) ** 2 <= 1)
            result[j * n + i] += w;
        }
      }
    return result;
  }

  // Closed-form line integral. No pixel values from the target enter reconstruction.
  function project(n, views, shapes = phantom) {
    const p = grid(n);
    if (!Number.isInteger(views) || views < 1 || views > 720)
      throw new RangeError("Invalid view count");
    return Array.from({ length: views }, (_, k) => {
      const theta = (k * Math.PI) / views,
        c = Math.cos(theta),
        s = Math.sin(theta);
      const row = new Float64Array(n);
      for (const [x, y, a, b, w] of shapes) {
        const radius = Math.hypot(a * c, b * s),
          centre = x * c + y * s;
        for (let i = 0; i < n; i++) {
          const u = (p[i] - centre) / radius;
          if (Math.abs(u) < 1)
            row[i] += (2 * w * a * b * Math.sqrt(1 - u * u)) / radius;
        }
      }
      return row;
    });
  }

  function ramp(row) {
    const n = row.length,
      out = new Float64Array(n),
      dx = 2 / n;
    for (let i = 0; i < n; i++) {
      // Discrete Ram-Lak convolution, with zero padding outside the detector.
      let acc = row[i] / 4;
      for (let d = 1; d < n; d += 2)
        acc -= ((row[i - d] ?? 0) + (row[i + d] ?? 0)) / (Math.PI * d) ** 2;
      out[i] = acc / dx;
    }
    return out;
  }

  function reconstruct(rows, filtered = true) {
    if (!rows.length) throw new RangeError("Empty acquisition");
    const n = rows[0].length,
      p = grid(n),
      out = new Float64Array(n * n);
    rows.forEach((raw, k) => {
      if (raw.length !== n) throw new RangeError("Inconsistent detector width");
      const row = filtered ? ramp(raw) : raw;
      const theta = (k * Math.PI) / rows.length,
        c = Math.cos(theta),
        s = Math.sin(theta);
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const u = ((p[i] * c + p[j] * s + 1) * n) / 2 - 0.5,
            left = Math.floor(u),
            f = u - left;
          out[j * n + i] +=
            (1 - f) * (row[left] ?? 0) + f * (row[left + 1] ?? 0);
        }
    });
    // The unfiltered view is a mean of ray integrals for a visual blur comparison.
    const scale = (filtered ? Math.PI : 1) / rows.length;
    return out.map((v) => v * scale);
  }

  function display(v, level, width) {
    if (!(width > 0)) throw new RangeError("Window must be positive");
    return Math.round(
      255 * Math.max(0, Math.min(1, (v - level) / width + 0.5)),
    );
  }

  const model = { project, sample, reconstruct, display, ramp };
  if (typeof module !== "undefined" && module.exports) module.exports = model;
  else host.ProjectionLab = model;
})(globalThis);
