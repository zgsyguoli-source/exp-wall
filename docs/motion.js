const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const dots = Array.from({ length: 460 }, () => ({
  x: Math.random(), y: Math.random(), size: Math.random() * 1.7 + .25,
  phase: Math.random() * Math.PI * 2
}));
const pointer = { x: .77, y: .48 };
let flash = null;
let width, height, frame;
function resize() {
  ({ width, height } = canvas.getBoundingClientRect());
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
function paint(time) {
  ctx.clearRect(0, 0, width, height);
  const cx = pointer.x * width;
  const cy = pointer.y * height;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width * .54, 120));
  glow.addColorStop(0, "#b453a24f");
  glow.addColorStop(.35, "#6355ba30");
  glow.addColorStop(1, "#10102000");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  dots.forEach(dot => {
    const y = dot.y * height + Math.sin(time / 3200 + dot.phase) * 15;
    const x = dot.x * width + Math.cos(time / 4300 + dot.phase) * 19;
    ctx.fillStyle = `rgba(185,193,255,${.24 + .22 * Math.sin(time / 1800 + dot.phase)})`;
    ctx.beginPath();
    ctx.arc(x, y, dot.size, 0, Math.PI * 2);
    ctx.fill();
  });
  if (flash) {
    const progress = (time - flash.start) / 900;
    if (progress < 1) {
      const radius = 16 + progress * 230;
      const wash = ctx.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, radius);
      wash.addColorStop(0, `rgba(255,143,183,${.42 * (1 - progress)})`);
      wash.addColorStop(.45, `rgba(134,106,255,${.35 * (1 - progress)})`);
      wash.addColorStop(1, "transparent");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);
    } else flash = null;
  }
  if (!reduced.matches) frame = requestAnimationFrame(paint);
}
function redraw() {
  cancelAnimationFrame(frame);
  resize();
  paint(reduced.matches ? 0 : performance.now());
}
canvas.parentElement.addEventListener("pointermove", event => {
  if (reduced.matches) return;
  const box = canvas.getBoundingClientRect();
  pointer.x = (event.clientX - box.left) / width;
  pointer.y = (event.clientY - box.top) / height;
});
canvas.parentElement.addEventListener("click", event => {
  if (reduced.matches || event.target.closest("a")) return;
  const box = canvas.getBoundingClientRect();
  flash = { x: event.clientX - box.left, y: event.clientY - box.top, start: performance.now() };
});
window.addEventListener("resize", redraw);
reduced.addEventListener("change", () => { flash = null; redraw(); });
redraw();document.addEventListener("play", event => { if (event.target instanceof HTMLVideoElement) document.querySelectorAll("video").forEach(video => { if (video !== event.target) video.pause(); }); }, true);

const assetViewer = document.querySelector(".asset-viewer");
if (assetViewer?.showModal) {
  const image = assetViewer.querySelector("img");
  const caption = assetViewer.querySelector("#asset-caption");
  document.querySelector("#assets").addEventListener("click", event => {
    const preview = event.target.closest(".asset-preview");
    if (!preview || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    image.src = preview.href;
    image.alt = preview.querySelector("img").alt;
    caption.textContent = image.alt;
    assetViewer.showModal();
    assetViewer.scrollTop = 0;
  });
}
