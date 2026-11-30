import { DEFAULTS, validate, solve, analytic } from './model.js';
import { createChart } from './chart.js';
import * as R from './render.js';

const $ = s => document.querySelector(s);
const FIELDS = [['m', 'Masa m', 'kg'], ['T', 'Empuje T', 'N'], ['g', 'Gravedad g', 'm/s²'], ['k', 'Coef. arrastre k', 'kg/s'],
  ['v0', 'Velocidad inicial v(0)', 'm/s'], ['y0', 'Altura inicial y(0)', 'm'], ['tf', 'Tiempo final t_fin', 's'], ['h', 'Paso h', 's']];

$('#fields').innerHTML = FIELDS.map(([k, l, u]) => `<label class="field" id="f-${k}"><span>${l}</span><div class="inp"><input id="in-${k}" type="number" step="any" value="${DEFAULTS[k]}"><em>${u}</em></div><small class="err" id="er-${k}"></small></label>`).join('');
$('#quick').innerHTML = [2, 1, 0.5, 0.25].map(h => `<button class="chip" data-h="${h}">${h} s</button>`).join('');

const charts = { v: createChart($('#cv-v')), y: createChart($('#cv-y')) };
const read = () => Object.fromEntries(FIELDS.map(([k]) => { const s = $('#in-' + k).value.trim(); return [k, s === '' ? NaN : Number(s)]; }));

function run() {
  const p = read(), errors = validate(p);
  FIELDS.forEach(([k]) => { $('#er-' + k).textContent = errors[k] || ''; $('#f-' + k).classList.toggle('bad', !!errors[k]); });
  const box = $('#errors'), keys = Object.keys(errors);
  box.hidden = !keys.length;
  box.innerHTML = keys.length ? '<b>Corrija los datos para simular:</b><ul>' + keys.map(k => `<li>${errors[k]}</li>`).join('') + '</ul>' : '';
  document.querySelectorAll('.chip').forEach(b => b.classList.toggle('on', Number(b.dataset.h) === p.h));
  if (keys.length) return;

  $('#warn').hidden = p.T / p.m > p.g;
  $('#warn').textContent = 'Aviso: T/m ≤ g, el cohete no despegaría; el modelo ignora el contacto con el suelo y la altura puede volverse negativa.';
  const active = ['euler', ...(['heun', 'rk4'].filter(m => $('#chk-' + m).checked))];
  const res = Object.fromEntries(Object.keys(R.METHODS).map(m => [m, solve(p, m)]));
  const dense = Array.from({ length: 201 }, (_, i) => { const t = p.tf * i / 200, a = analytic(p, t); return { x: t, v: a.v, y: a.y }; });
  const mk = key => [{ name: 'Analítica', color: '--c-ex', pts: dense.map(d => ({ x: d.x, y: d[key] })), w: 2.5 },
    ...active.map(m => ({ name: R.METHODS[m], color: `--c-${m}`, pts: res[m].map(r => ({ x: r.t, y: r[key] })), dots: true, dash: m === 'euler' ? [] : [6, 3], w: 1.8 }))];
  charts.v.set({ series: mk('v'), xl: 'Tiempo t (s)', yl: 'Velocidad v (m/s)' });
  charts.y.set({ series: mk('y'), xl: 'Tiempo t (s)', yl: 'Altura y (m)' });

  const st = R.study(p);
  $('#evalbox').innerHTML = R.evalBox(p);
  $('#keytbl').innerHTML = R.keyTable(p, res, active);
  $('#study').innerHTML = R.studyTable(st, active);
  $('#iter').innerHTML = R.iterTable(p, res[$('#iter-method').value]);
  $('#concl').innerHTML = R.conclusions(p, st, active);
}

document.querySelectorAll('input, select').forEach(el => el.addEventListener('input', run));
$('#quick').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { $('#in-h').value = b.dataset.h; run(); } });
$('#reset').addEventListener('click', () => { FIELDS.forEach(([k]) => $('#in-' + k).value = DEFAULTS[k]); run(); });

// Tema claro/oscuro
const root = document.documentElement;
const saved = (() => { try { return localStorage.getItem('theme'); } catch { return null; } })();
root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
$('#theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  charts.v.draw(); charts.y.draw();
});
run();
