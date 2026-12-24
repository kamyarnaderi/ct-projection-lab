"use strict";
const $ = (id) => document.getElementById(id);
const { project, reconstruct, sample, display } = globalThis.ProjectionLab;
const fa = {
  reset: "بازنشانی",
  kicker: "سی‌تی با پرتوهای موازی",
  title: "از پرتو تا تصویر مقطع",
  lead: "زاویه را تغییر دهید تا یک اندازه‌گیری را دنبال کنید. تعداد نماها را کم کنید و به رگه‌های تصویر بازسازی‌شده دقت کنید.",
  object: "جسم آزمایشی",
  sino: "سینوگرام",
  slice: "بازسازی",
  profile: "نمایهٔ آشکارساز",
  angle: "زاویهٔ تابش",
  error: "ریشهٔ میانگین مربعات خطا",
  views: "تعداد نماها",
  filter: "فیلتر بازسازی",
  ramp: "رمپ (رم‌لک)",
  mean: "میانگین بدون فیلتر",
  compare: "برای دیدن محوشدگی لبه‌ها فیلتر را خاموش کنید.",
  width: "پهنای پنجره",
  level: "مرکز پنجره",
  learn: "راهنمای آزمایش",
  one: "خطوط طلایی جهت پرتوها را نشان می‌دهند. منحنی زیر تصویر حاصل جمع شدت جسم در امتداد هر پرتو است. هر سطر سینوگرام همین مقادیر را برای یک زاویه نشان می‌دهد. برای بررسی هر سطر روی آن کلیک کنید.",
  two: "تعداد نماها را ابتدا روی ۶ و سپس روی ۱۸۰ بگذارید. بازسازی از تمام سطرها استفاده می‌کند. فیلتر رمپ لبه‌ها را برجسته می‌کند. مقیاس میانگین بدون فیلتر متفاوت است و در این حالت خطا نمایش داده نمی‌شود.",
  three:
    "خطا از مقایسهٔ تصویر بازسازی‌شده با تصویر اصلی پیش از تنظیم پنجره به دست می‌آید. کاهش پهنای پنجره، کنتراست را در بازهٔ انتخابی افزایش می‌دهد و داده‌ها را تغییر نمی‌دهد.",
  notice: "دادهٔ ساختگی · شدت نسبی · تنها برای آموزش",
};
const english = new Map(
  [...document.querySelectorAll("[data-i]")].map((el) => [el, el.textContent]),
);
const n = 192,
  target = sample(n);
let rows, output, frame;
function draw(id, width, height, value, color = false) {
  const canvas = $(id),
    ctx = canvas.getContext("2d");
  const buffer = document.createElement("canvas");
  buffer.width = width;
  buffer.height = height;
  const temp = buffer.getContext("2d"),
    image = temp.createImageData(width, height);
  for (let i = 0; i < width * height; i++) {
    const v = value(i),
      at = i * 4;
    image.data[at] = color ? 7 + (v * v) / 290 : v;
    image.data[at + 1] = color ? 18 + v * 0.93 : v;
    image.data[at + 2] = color ? 25 + v * 0.77 : v;
    image.data[at + 3] = 255;
  }
  temp.putImageData(image, 0, 0);
  ctx.imageSmoothingEnabled = !color;
  ctx.drawImage(buffer, 0, 0, canvas.width, canvas.height);
  return ctx;
}
function showWindow() {
  const w = +$("width").value,
    l = +$("level").value;
  $("w").value = w.toFixed(2);
  $("l").value = l.toFixed(2);
  $("low").textContent = (l - w / 2).toFixed(2);
  $("high").textContent = (l + w / 2).toFixed(2);
  draw("slice", n, n, (i) => display(output[i], l, w));
}
function inspect() {
  const k = +$("angle").value,
    theta = (k * Math.PI) / rows.length;
  const ctx = draw("object", n, n, (i) => display(target[i], 0.5, 1));
  ctx.save();
  ctx.translate(n, n);
  ctx.rotate(theta);
  ctx.strokeStyle = "#ffbf61";
  ctx.lineWidth = 1.6;
  for (let j = -4; j <= 4; j++) {
    ctx.globalAlpha = j === 0 ? 0.95 : 0.38;
    ctx.beginPath();
    ctx.moveTo(j * 36, -300);
    ctx.lineTo(j * 36, 300);
    ctx.stroke();
  }
  ctx.restore();
  const sino = draw(
    "sino",
    n,
    rows.length,
    (i) => Math.min(255, rows[Math.floor(i / n)][i % n] * 208),
    true,
  );
  const y = ((k + 0.5) * 2 * n) / rows.length;
  sino.fillStyle = "#ffbf61";
  sino.fillRect(0, y - 1, 2 * n, 2);
  const p = $("profile").getContext("2d");
  p.clearRect(0, 0, 512, 86);
  p.beginPath();
  p.moveTo(0, 84);
  rows[k].forEach((v, i) => p.lineTo((i * 512) / (n - 1), 84 - v * 63));
  p.strokeStyle = "#ffbf61";
  p.lineWidth = 2.7;
  p.stroke();
  p.lineTo(512, 86);
  p.closePath();
  p.fillStyle = "#ffbf6125";
  p.fill();
  $("degrees").textContent = ((180 * k) / rows.length).toFixed(1) + "°";
  $("angle").setAttribute("aria-valuetext", $("degrees").textContent);
  $("row").textContent = k + 1 + " / " + rows.length;
  $("last").textContent = (180 - 180 / rows.length).toFixed(1) + "°";
}
function acquire(reset = false) {
  const views = +$("views").value;
  const position = reset || !rows ? 1 / 6 : +$("angle").value / rows.length;
  $("angle").max = views - 1;
  $("angle").value = Math.min(views - 1, Math.round(position * views));
  $("count").value = views;
  document
    .querySelectorAll("[data-n]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(+b.dataset.n === views)),
    );
  rows = project(n, views);
  const filtered = $("filter").value === "ramp";
  output = reconstruct(rows, filtered);
  const mse =
    output.reduce((s, v, i) => s + (v - target[i]) ** 2, 0) / output.length;
  $("error").textContent = filtered ? Math.sqrt(mse).toFixed(4) : "—";
  inspect();
  showWindow();
}
function update() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => acquire());
}
$("angle").oninput = inspect;
$("views").oninput = update;
$("filter").onchange = update;
$("width").oninput = $("level").oninput = showWindow;
$("sino").onclick = (e) => {
  const box = $("sino").getBoundingClientRect();
  $("angle").value = Math.floor(
    ((e.clientY - box.top) * rows.length) / box.height,
  );
  inspect();
};
document.querySelectorAll("[data-n]").forEach(
  (b) =>
    (b.onclick = () => {
      $("views").value = b.dataset.n;
      update();
    }),
);
$("reset").onclick = () => {
  cancelAnimationFrame(frame);
  $("views").value = 60;
  $("width").value = 1;
  $("level").value = 0.5;
  $("filter").value = "ramp";
  acquire(true);
};
$("language").onclick = () => {
  const root = document.documentElement,
    useFa = root.lang === "en";
  root.lang = useFa ? "fa" : "en";
  root.dir = useFa ? "rtl" : "ltr";
  $("language").lang = useFa ? "en" : "fa";
  $("language").textContent = useFa ? "English" : "فارسی";
  for (const [el, en] of english)
    el.textContent = useFa ? fa[el.dataset.i] : en;
  for (const id of ["object", "sino", "slice", "profile"]) {
    $(id).setAttribute(
      "aria-label",
      document.querySelector('[data-i="' + id + '"]').textContent,
    );
  }
};
acquire(true);
