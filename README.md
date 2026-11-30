# 🚀 Misión espacial NASA 1962 — El método de Euler

Aplicación web interactiva (HTML + CSS + JavaScript modular, **sin dependencias**) para el desafío de **Métodos Numéricos** (UMSA): despegue vertical de un cohete experimental, comparando **Euler**, **solución analítica** y, como ampliación, **Heun** y **RK4**.

| | |
|---|---|
| **Estudiante** | Rocío Condori Quispe |
| **C.I. / Registro** | 11060775 |
| **Docente** | Lic. Brígida Alexandra Carvajal |
| **Carrera / Mención** | Informática — Desarrollo de Software e Innovación Tecnológica |
| **Gestión** | 2026 |

## 1. Contexto del desafío
En 1962 los cálculos de trayectoria de la NASA se verificaban a mano (como se recuerda en la película *Talentos ocultos*). El reto: simular el despegue de un cohete con Euler y averiguar qué paso `h` reproduce la solución exacta con error de velocidad **< 0.5 m/s** y de altura **< 5 m** a los 20 s.

> ⚠ Los parámetros son **ficticios y didácticos**, no corresponden a un cohete real.

## 2. Modelo matemático
Variables: `v(t)` velocidad (m/s), `y(t)` altura (m), `t` tiempo (s).
Parámetros: `m` masa (kg), `T` empuje (N), `g` gravedad (m/s²), `k` arrastre (kg/s).

```
dv/dt = T/m − g − (k/m)·v        v(0) = v₀ = 0
dy/dt = v                        y(0) = y₀ = 0
```
Valores base: m = 1000 kg, T = 15000 N, g = 9.81 m/s², k = 50 kg/s, t_fin = 20 s.

**Supuestos:** movimiento 1D, masa y empuje constantes, g constante, arrastre lineal `k·v`, sin viento ni contacto con el suelo.

### Solución analítica
Con `a = T/m − g` y `c = k/m`, la ecuación es lineal `v' + c·v = a`. Con factor integrante `e^{ct}`:

```
v(t) = a/c + (v₀ − a/c)·e^{−ct}
y(t) = y₀ + (a/c)·t + (v₀ − a/c)·(1 − e^{−ct})/c
```
(Si `k = 0`: `v = v₀ + a·t`, `y = y₀ + v₀·t + a·t²/2`.) Con los valores base, v(20) ≈ 65.6 m/s y y(20) ≈ 763.7 m. La comprobación por sustitución está en la web.

### Métodos numéricos
- **Euler:** `v_{n+1} = v_n + h·f(v_n)`, `y_{n+1} = y_n + h·v_n` (orden 1).
- **Heun:** promedio de dos pendientes (orden 2).
- **RK4:** Runge–Kutta clásico (orden 4).

Error absoluto `|num − exacto|` y relativo `|num − exacto|/|exacto|·100 %` (se muestra «No aplica» si el exacto es 0).

## 3. Estructura del proyecto
```
nasa-euler/
├── index.html        # estructura y contenido de las 5 secciones
├── css/
│   └── styles.css    # estilos, tema claro/oscuro, tarjetas
├── js/
│   ├── model.js      # modelo, solución analítica, Euler/Heun/RK4, validación
│   ├── chart.js      # gráficos en <canvas> con tooltip (sin librerías)
│   ├── render.js     # tablas, estudio de h, conclusiones
│   └── main.js       # formulario, eventos, tema, orquestación
├── .nojekyll
└── README.md
```

## 4. Ejecutar en local
Usa módulos ES, por lo que **no** funciona abriendo `index.html` con doble clic (`file://`). Sirve la carpeta:
```bash
cd nasa-euler
python3 -m http.server 8000      # o: npx serve
```
Abre <http://localhost:8000>. (También sirve la extensión *Live Server* de VS Code.)

## 5. Publicar en GitHub Pages
```bash
git init && git add . && git commit -m "Misión NASA 1962 - Método de Euler"
git branch -M main
git remote add origin https://github.com/<usuario>/<repositorio>.git
git push -u origin main
```
En GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**. En 1–2 min estará en `https://<usuario>.github.io/<repositorio>/`.

## 6. Base para el informe y el video (máx. 2 min)

### Puntos clave del informe
1. Contexto (NASA 1962, *Talentos ocultos*) y aclaración de parámetros ficticios.
2. Modelo: sistema de EDOs, condiciones iniciales y supuestos.
3. Deducción de la solución analítica y su comprobación por sustitución.
4. Método de Euler: fórmulas, tabla por pasos (t = 2, 4, 10, 20 s) con errores.
5. Efecto de `h` ∈ {2, 1, 0.5, 0.25} s frente a los umbrales (0.5 m/s y 5 m).
6. Ampliación: Heun y RK4, orden de convergencia.
7. Conclusiones y limitaciones del modelo.

### Preguntas de reflexión
1. ¿Qué diferencia hay entre Euler y la analítica a los 20 s con h = 2 s?
2. ¿Cómo cambia el error al reducir h? ¿Qué orden de convergencia se observa?
3. ¿Qué paso h cumple los umbrales de precisión?
4. ¿Por qué era valioso verificar cálculos en 1962 y qué papel tiene la solución analítica?
5. ¿Qué limitaciones físicas tiene el modelo?

(La sección 5 de la web responde estas preguntas con los números del simulador.)

### Guion sugerido (≈ 2 min)
| Tiempo | Contenido |
|---|---|
| 0:00–0:15 | Presentación (nombre, materia, UMSA) y contexto NASA 1962 |
| 0:15–0:40 | Modelo: EDOs, parámetros y solución analítica |
| 0:40–1:15 | Demo del simulador: cambiar h (2 → 0.25 s), mostrar gráficas |
| 1:15–1:40 | Tabla de errores a 20 s y umbrales; activar Heun y RK4 |
| 1:40–2:00 | Conclusiones: error ∝ h, limitaciones, cierre |

## Licencia
Uso académico. Parámetros ficticios con fines didácticos.
