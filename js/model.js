// Modelo físico, solución analítica, métodos numéricos y validación.
export const DEFAULTS = { m: 1000, T: 15000, g: 9.81, k: 50, v0: 0, y0: 0, tf: 20, h: 1 };

export const accel = (p, v) => p.T / p.m - p.g - (p.k / p.m) * v; // f(v) = dv/dt

export function analytic(p, t) {
  const a = p.T / p.m - p.g, c = p.k / p.m;
  if (c === 0) return { v: p.v0 + a * t, y: p.y0 + p.v0 * t + a * t * t / 2 };
  const e = Math.exp(-c * t), vt = a / c;
  return { v: vt + (p.v0 - vt) * e, y: p.y0 + vt * t + (p.v0 - vt) * (1 - e) / c };
}

// Devuelve [{t,v,y}] para 'euler' | 'heun' | 'rk4'
export function solve(p, method) {
  const n = Math.round(p.tf / p.h), h = p.h, f = v => accel(p, v);
  const out = [{ t: 0, v: p.v0, y: p.y0 }];
  let v = p.v0, y = p.y0;
  for (let i = 0; i < n; i++) {
    let dv, dy;
    if (method === 'euler') { dv = f(v); dy = v; }
    else if (method === 'heun') {
      const k1 = f(v), k2 = f(v + h * k1);
      dv = (k1 + k2) / 2; dy = (v + (v + h * k1)) / 2;
    } else {
      const k1 = f(v), k2 = f(v + h / 2 * k1), k3 = f(v + h / 2 * k2), k4 = f(v + h * k3);
      dv = (k1 + 2 * k2 + 2 * k3 + k4) / 6;
      dy = (v + 2 * (v + h / 2 * k1) + 2 * (v + h / 2 * k2) + (v + h * k3)) / 6;
    }
    v += h * dv; y += h * dy;
    out.push({ t: (i + 1) * h, v, y });
  }
  return out;
}

// Error absoluto y relativo (%); rel = null cuando el exacto es 0 → "No aplica"
export function errs(num, ex) {
  const abs = Math.abs(num - ex);
  return { abs, rel: Math.abs(ex) < 1e-12 ? null : abs / Math.abs(ex) * 100 };
}

export function validate(p) {
  const e = {};
  for (const k in DEFAULTS) if (!Number.isFinite(p[k])) e[k] = 'Ingrese un número válido.';
  if (!e.m && p.m <= 0) e.m = 'La masa debe ser mayor que 0.';
  if (!e.T && p.T < 0) e.T = 'El empuje no puede ser negativo.';
  if (!e.g && p.g <= 0) e.g = 'g debe ser mayor que 0.';
  if (!e.k && p.k < 0) e.k = 'k no puede ser negativo.';
  if (!e.y0 && p.y0 < 0) e.y0 = 'La altura inicial no puede ser negativa.';
  if (!e.tf && p.tf <= 0) e.tf = 't_fin debe ser mayor que 0.';
  if (!e.h && p.h <= 0) e.h = 'h debe ser mayor que 0.';
  if (!e.h && !e.tf) {
    const n = p.tf / p.h;
    if (p.h > p.tf) e.h = 'h no puede superar a t_fin.';
    else if (Math.abs(n - Math.round(n)) > 1e-9) e.h = 't_fin / h debe ser entero (h debe dividir a t_fin).';
    else if (n > 20000) e.h = 'Demasiados pasos (máximo 20 000).';
  }
  return e;
}
