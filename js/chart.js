// Gráfico de líneas en <canvas>, sin dependencias, con tooltip al pasar el cursor.
const nice = (r, n) => { const s = r / n, e = 10 ** Math.floor(Math.log10(s)), f = s / e; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * e; };

export function createChart(cv) {
  let opts = null, hx = null;
  function draw() {
    if (!opts) return;
    const dpr = devicePixelRatio || 1, r = cv.getBoundingClientRect(), W = r.width, H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const S = getComputedStyle(document.documentElement), v = n => S.getPropertyValue(n).trim();
    const M = { l: 62, r: 16, t: 28, b: 46 };
    const pts = opts.series.flatMap(s => s.pts), xmax = Math.max(...pts.map(p => p.x));
    let lo = Math.min(0, ...pts.map(p => p.y)), hi = Math.max(...pts.map(p => p.y)); if (hi === lo) hi = lo + 1;
    const sy = nice(hi - lo, 5), sx = nice(xmax, 8);
    lo = Math.floor(lo / sy) * sy; hi = Math.ceil(hi / sy) * sy; const xm = Math.ceil(xmax / sx - 1e-9) * sx;
    const X = x => M.l + x / xm * (W - M.l - M.r), Y = y => H - M.b - (y - lo) / (hi - lo) * (H - M.t - M.b);
    c.font = '12px system-ui,sans-serif'; c.lineWidth = 1;
    for (let y = lo; y <= hi + 1e-9; y += sy) {
      c.strokeStyle = v('--line'); c.beginPath(); c.moveTo(M.l, Y(y)); c.lineTo(W - M.r, Y(y)); c.stroke();
      c.fillStyle = v('--muted'); c.textAlign = 'right'; c.fillText(String(+y.toFixed(6)), M.l - 6, Y(y) + 4);
    }
    for (let x = 0; x <= xm + 1e-9; x += sx) { c.fillStyle = v('--muted'); c.textAlign = 'center'; c.fillText(String(+x.toFixed(6)), X(x), H - M.b + 16); }
    c.textAlign = 'center'; c.fillText(opts.xl, (M.l + W - M.r) / 2, H - 8);
    c.save(); c.translate(14, (M.t + H - M.b) / 2); c.rotate(-Math.PI / 2); c.fillText(opts.yl, 0, 0); c.restore();
    opts.series.forEach(s => {
      c.strokeStyle = c.fillStyle = v(s.color); c.lineWidth = s.w || 2; c.setLineDash(s.dash || []); c.beginPath();
      s.pts.forEach((p, i) => i ? c.lineTo(X(p.x), Y(p.y)) : c.moveTo(X(p.x), Y(p.y))); c.stroke(); c.setLineDash([]);
      if (s.dots && s.pts.length <= 81) s.pts.forEach(p => { c.beginPath(); c.arc(X(p.x), Y(p.y), 3, 0, 7); c.fill(); });
    });
    let lx = M.l + 4; c.textAlign = 'left';
    opts.series.forEach(s => { c.fillStyle = v(s.color); c.fillRect(lx, 8, 14, 4); c.fillStyle = v('--text'); c.fillText(s.name, lx + 18, 14); lx += c.measureText(s.name).width + 34; });
    if (hx !== null) {
      const t = Math.min(xm, Math.max(0, (hx - M.l) / (W - M.l - M.r) * xm));
      const near = s => s.pts.reduce((b, p) => Math.abs(p.x - t) < Math.abs(b.x - t) ? p : b);
      const tx = near(opts.series.find(s => s.dots) || opts.series[0]).x;
      c.strokeStyle = v('--muted'); c.setLineDash([4, 4]); c.beginPath(); c.moveTo(X(tx), M.t); c.lineTo(X(tx), H - M.b); c.stroke(); c.setLineDash([]);
      const lines = [`t = ${+tx.toFixed(4)} s`, ...opts.series.map(s => { const p = near(s); return [s.color, `${s.name}: ${p.y.toFixed(3)}`]; })];
      const bw = 150, bh = 10 + lines.length * 17, bx = X(tx) + 12 + bw > W ? X(tx) - bw - 12 : X(tx) + 12;
      c.fillStyle = v('--card'); c.strokeStyle = v('--line'); c.fillRect(bx, M.t + 4, bw, bh); c.strokeRect(bx, M.t + 4, bw, bh);
      lines.forEach((l, i) => { c.fillStyle = Array.isArray(l) ? v(l[0]) : v('--text'); c.fillText(Array.isArray(l) ? l[1] : l, bx + 8, M.t + 21 + i * 17); });
    }
  }
  cv.addEventListener('mousemove', e => { hx = e.clientX - cv.getBoundingClientRect().left; draw(); });
  cv.addEventListener('mouseleave', () => { hx = null; draw(); });
  new ResizeObserver(draw).observe(cv.parentElement);
  return { set(o) { opts = o; draw(); }, draw };
}
