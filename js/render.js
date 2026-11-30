// Generación de tablas, evaluación analítica y conclusiones (HTML como texto).
import { analytic, solve, errs, accel } from './model.js';

export const METHODS = { euler: 'Euler', heun: 'Heun', rk4: 'RK4' };
const COL = { euler: '--c-euler', heun: '--c-heun', rk4: '--c-rk4' };
export const KEY_T = [2, 4, 10, 20], H_LIST = [2, 1, 0.5, 0.25], TOL_V = 0.5, TOL_Y = 5;
const f = (x, d = 4) => Number.isFinite(x) ? x.toFixed(d) : '—';
const pct = e => e === null ? 'No aplica' : f(e, 3) + ' %';
const head = cols => '<tr>' + cols.map(c => `<th>${c}</th>`).join('') + '</tr>';
const dot = m => `<span class="dot" style="background:var(${COL[m]})"></span>${METHODS[m]}`;

export function evalBox(p) {
  const a = analytic(p, 20), e = 1e-5, A = analytic(p, 20 + e), B = analytic(p, 20 - e);
  const dv = (A.v - B.v) / (2 * e), rhs = accel(p, a.v), dy = (A.y - B.y) / (2 * e);
  return `<b>Evaluación en t = 20 s:</b> v(20) = <b>${f(a.v)} m/s</b>, y(20) = <b>${f(a.y)} m</b>.<br>
  <span class="muted">Comprobación numérica: dv/dt ≈ ${f(dv, 6)} vs. T/m − g − (k/m)v = ${f(rhs, 6)}; dy/dt ≈ ${f(dy, 6)} vs. v = ${f(a.v, 6)}.</span>`;
}

const rowAt = (rows, t, h) => { const i = t / h; return Math.abs(i - Math.round(i)) < 1e-9 && Math.round(i) < rows.length ? rows[Math.round(i)] : null; };
function errCells(r, p) {
  const ex = analytic(p, r.t), ev = errs(r.v, ex.v), ey = errs(r.y, ex.y);
  return [f(r.v), f(ex.v), f(ev.abs), pct(ev.rel), f(r.y), f(ex.y), f(ey.abs), pct(ey.rel)];
}
const COLS = ['v num (m/s)', 'v exacta', '|err v|', 'err rel v', 'y num (m)', 'y exacta', '|err y|', 'err rel y'];

export function keyTable(p, res, active) {
  let body = '';
  KEY_T.forEach(t => active.forEach(m => {
    const r = rowAt(res[m], t, p.h);
    body += `<tr><td>${t}</td><td>${dot(m)}</td>${r ? errCells(r, p).map(x => `<td>${x}</td>`).join('') : `<td colspan="8" class="muted">— (t no es múltiplo de h o t &gt; t_fin)</td>`}</tr>`;
  }));
  return `<table class="tbl">${head(['t (s)', 'Método', ...COLS])}${body}</table>`;
}

export function iterTable(p, rows) {
  const lim = 1000, shown = rows.slice(0, lim);
  const body = shown.map((r, i) => `<tr class="${KEY_T.some(t => Math.abs(t - r.t) < 1e-9) ? 'key' : ''}"><td>${i}</td><td>${f(r.t, 3)}</td>${errCells(r, p).map(x => `<td>${x}</td>`).join('')}</tr>`).join('');
  return `<table class="tbl">${head(['n', 't (s)', ...COLS])}${body}</table>` + (rows.length > lim ? `<p class="muted">Mostrando las primeras ${lim} de ${rows.length} filas.</p>` : '');
}

// Estudio de convergencia en t = 20 s para h ∈ {2, 1, 0.5, 0.25}
export function study(p) {
  const ex = analytic(p, 20), out = [];
  H_LIST.forEach(h => Object.keys(METHODS).forEach(m => {
    const r = solve({ ...p, tf: 20, h }, m).at(-1), ev = errs(r.v, ex.v), ey = errs(r.y, ex.y);
    out.push({ h, m, v: r.v, y: r.y, ev, ey, ok: ev.abs < TOL_V && ey.abs < TOL_Y });
  }));
  return out;
}
export function studyTable(st, active) {
  const body = st.filter(s => active.includes(s.m)).map(s => `<tr><td>${s.h}</td><td>${dot(s.m)}</td><td>${f(s.v)}</td><td>${f(s.ev.abs)}</td><td>${pct(s.ev.rel)}</td><td>${f(s.y)}</td><td>${f(s.ey.abs)}</td><td>${pct(s.ey.rel)}</td>
  <td class="${s.ev.abs < TOL_V ? 'ok' : 'bad'}">${s.ev.abs < TOL_V ? '✔' : '✘'}</td><td class="${s.ey.abs < TOL_Y ? 'ok' : 'bad'}">${s.ey.abs < TOL_Y ? '✔' : '✘'}</td></tr>`).join('');
  return `<table class="tbl">${head(['h (s)', 'Método', 'v(20)', '|err v|', 'err rel v', 'y(20)', '|err y|', 'err rel y', 'v &lt; 0.5', 'y &lt; 5'])}${body}</table>`;
}

export function conclusions(p, st, active) {
  const ex = analytic(p, 20), g = (m, h) => st.find(s => s.m === m && s.h === h);
  const e2 = g('euler', 2);
  const ratio = (a, b) => b > 1e-12 ? a / b : NaN;
  const rs = [[2, 1], [1, .5], [.5, .25]].map(([a, b]) => ratio(g('euler', a).ev.abs, g('euler', b).ev.abs));
  const best = m => { const ok = st.filter(s => s.m === m && s.ok).map(s => s.h); return ok.length ? `h = ${Math.max(...ok)} s` : 'ninguno de los h probados'; };
  return `<div class="qa">
  <h3>Resumen a t = 20 s</h3>
  <p><b>Exacto:</b> v = ${f(ex.v, 3)} m/s, y = ${f(ex.y, 2)} m. ${active.map(m => { const s = g(m, 2); return `${METHODS[m]} (h = 2 s): v = ${f(s.v, 3)} m/s, y = ${f(s.y, 2)} m.`; }).join(' ')}</p>
  <h4>1 · Euler vs. analítica con h = 2 s</h4>
  <p>Euler da v(20) = ${f(e2.v, 3)} m/s (error ${f(e2.ev.abs, 3)} m/s, ${pct(e2.ev.rel)}) y y(20) = ${f(e2.y, 2)} m (error ${f(e2.ey.abs, 2)} m, ${pct(e2.ey.rel)}). ${e2.ok ? 'Cumple' : 'No cumple'} ambos umbrales. Euler usa la pendiente del inicio de cada paso, por lo que acumula un error sistemático.</p>
  <h4>2 · Efecto de reducir h</h4>
  <p>Al reducir h a la mitad, el error de velocidad de Euler se divide aproximadamente entre ${rs.map(r => Number.isFinite(r) ? f(r, 2) : '—').join(', ')} (pasos 2→1, 1→0.5, 0.5→0.25). Un cociente cercano a 2 indica convergencia de <b>orden 1</b>, O(h). Heun (≈ 4) y RK4 (≈ 16) mejoran mucho más rápido, siendo de orden 2 y 4.</p>
  <h4>3 · Paso que cumple los umbrales</h4>
  <p>Mayor h que cumple ambos (v &lt; 0.5 m/s y y &lt; 5 m): ${Object.keys(METHODS).map(m => `${METHODS[m]}: ${best(m)}`).join('; ')}. Con los parámetros del simulador.</p>
  <h4>4 · Valor histórico y papel de la solución analítica</h4>
  <p>En 1962 los resultados de las máquinas se verificaban a mano: un método paso a paso como Euler permite revisar una trayectoria sin depender de la máquina. La solución analítica es la referencia exacta contra la cual se mide el error y se decide si el paso h es adecuado; cuando no existe, se compara entre h o entre métodos.</p>
  <h4>5 · Limitaciones físicas</h4>
  <p>Masa constante (un cohete real pierde masa al quemar combustible), empuje constante, g constante con la altura, arrastre lineal (en la realidad depende de v² y de la densidad del aire), movimiento 1D sin viento ni rotación terrestre, y sin contacto con el suelo (si T/m ≤ g el modelo no es físico). Los parámetros son didácticos.</p></div>`;
}
