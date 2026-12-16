# Instrucciones para Claude Code: app "Mi Plan MMA" v2 (web app instalable en iPhone)

> Copia este archivo y `plan.md` en la carpeta de la app y dile a Claude Code: **"Lee actualizar-app-mma-v2.md y ejecútalo completo"**.

---

## 0. Cómo debes trabajar (autonomía)

- Trabaja de principio a fin **sin pedirme confirmación**. Si algo es ambiguo, elige la opción más razonable, sigue y anótala en `DECISIONES.md`.
- Solo detente y pregúntame si: (a) falta `plan.md` en la carpeta, (b) necesito iniciar sesión en algún servicio (por ejemplo `gh auth login`), o (c) algo cuesta dinero.
- Usa una lista de tareas, haz un commit de git por cada etapa terminada y no des por terminada ninguna etapa sin probarla.
- Al final escríbeme un resumen corto: qué cambió, la URL de la app publicada y cómo instalarla en el iPhone.

## 1. Contexto

- En esta carpeta está la **app v1**, construida con `plan-app-mma.md` (un plan de entrenamiento anterior). Ese contenido quedó viejo.
- La **fuente de verdad del contenido** ahora es `plan.md`, exportado del documento "Plan de Recomposición y Cardio de Élite (16 dic – 14 mar)".
- Reemplaza todo el contenido y la lógica de la v1 por el plan nuevo. Conserva lo que sirva de la v1 (temporizadores, casillas, exportar/importar, modo oscuro) y adáptalo.
- Si la v1 no está en la carpeta, construye la app desde cero.
- Zona horaria: **America/Lima**. Todas las fechas se calculan en esa zona.

## 2. Contenido: plan.md manda

- Convierte **todo** `plan.md` en datos estructurados (por ejemplo `data/plan.js`): sesiones de pesas A, B y C con cada fila (bloque, ejercicio, series × reps, descanso, nota), fases y fechas, reentrada, etapas del pie, cuello (etapas A y B), movilidad (rutina base, activa, calentamiento, enfriamiento, pie y tobillo, cómo hacer cada movimiento), cardio, comida, sueño, medición, reglas de ajuste y fuentes con sus enlaces.
- **No inventes ni omitas** ejercicios, series, textos, fechas ni enlaces. Si `plan.md` y este archivo no coinciden en contenido, manda `plan.md`; en comportamiento de la app, manda este archivo.
- La línea de `plan.md` que dice "Chart: …" es un calendario dibujado que no se exportó; recréalo en la app como línea de tiempo con las fechas de la sección 5.

## 3. Tecnología y web app para iPhone (PWA)

- HTML, CSS y JavaScript sin dependencias externas en tiempo de ejecución (nada de CDNs: debe funcionar sin internet). Sin paso de compilación, o si usas uno, que genere archivos estáticos.
- Archivos mínimos: `index.html`, `app.js`, `styles.css`, `data/plan.js`, `manifest.webmanifest`, `sw.js`, `icons/` (apple-touch-icon de 180×180, 192×192, 512×512 y una versión maskable).
- **Manifest:** `name` "Mi Plan MMA", `short_name` "Plan MMA", `display` "standalone", `start_url` y `scope` relativos ("./"), colores de tema y fondo, idioma "es".
- **Metas para iOS:** `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-touch-icon`, viewport con `viewport-fit=cover` y márgenes con `env(safe-area-inset-*)`.
- **Service worker:** cachea toda la app con un número de versión, funciona offline y, al publicar una versión nueva, muestra "Hay una versión nueva, toca para actualizar".
- **Datos del usuario:** solo en el dispositivo (localStorage o IndexedDB), cada lectura y escritura dentro de try/catch. Botones **Exportar** e **Importar** (archivo JSON) para pasar datos entre la PC y el iPhone y como copia de seguridad, con un recordatorio semanal de exportar.
- **Diseño:** móvil primero (pantalla de ~390 px), botones de al menos 44 px, modo claro y oscuro automático, todo en español.
- **Temporizadores en iOS:** el sonido solo funciona si el AudioContext se inicia con un toque del usuario; no dependas de la vibración (iOS no la ofrece en web); usa Wake Lock para que la pantalla no se apague si el navegador lo permite.

## 4. Publicación para usarla en el iPhone

1. Comprueba `git --version` y `gh auth status`.
2. Si `gh` no tiene sesión, **detente** y dime que ejecute `gh auth login`; cuando lo confirme, sigue.
3. Crea el repositorio público `plan-mma` (no subas datos personales: mis datos viven solo en el dispositivo), sube la rama `main` y activa **GitHub Pages** desde `main`, carpeta raíz (con `gh api` si hace falta).
4. Espera a que la página esté publicada y verifica que la URL responde y que el manifest y el service worker cargan.
5. Si GitHub Pages falla, usa Netlify o Vercel solo si ya hay sesión iniciada; si no, explícame el paso que falta.
6. Dame la URL y estos pasos: abrir la URL en **Safari** del iPhone → botón Compartir → **"Agregar a pantalla de inicio"**.
7. Cada `git push` a `main` actualiza la app; deja esto explicado en `README.md`.

## 5. Fechas y fases (se calculan solas por la fecha de hoy)

| Bloque | Fechas | Qué cambia |
| --- | --- | --- |
| Reentrada | 16–27 dic 2026 | 3 series por ejercicio, RIR 3; intervalos 3 × 4 min solo en etapa del pie 3 o 4; del 16 al 20 dic muestra la tabla "Esta semana" de plan.md tal cual |
| Semanas 1–3 | 28 dic – 17 ene | Series completas, RIR 2–3; intervalos 4 × 4 min |
| Semana 4 | 18–24 ene | Descarga: la mitad de las series, misma carga; intervalos 3 × 4 min; calorías a mantenimiento |
| Semanas 5–6 | 25 ene – 7 feb | +1 serie en el ejercicio principal, RIR 1–2; intervalos 4 × 5 min (sem. 5) y 4 × 6 min (sem. 6) |
| Semana 7 | 8–14 feb | Pares pesado + explosivo; intervalos 4 × 6 min |
| Semana 8 | 15–21 feb | Descarga, igual que la semana 4 |
| Semanas 9–10 | 22 feb – 7 mar | Principal 5 × 3, RIR 2, y saltos si el pie lo permite; intervalos 4 × 4 min en saco a ritmo de pelea |
| Semana 11 | 8–14 mar | Ligera; pruebas finales el sábado 13 de marzo; calorías a mantenimiento |

- "Ejercicio principal" = el primer ejercicio de cada sesión (A1 en las pesas A y C: press banca y peso muerto; A en las pesas B: sentadilla búlgara).
- Los hitos de la línea de tiempo: prueba del pie (16 dic), inicio de 5–6 clases fijas (31 dic), descargas, pruebas finales (13 mar).
- Después del 14 de marzo: "Plan completado: pasa a mantenimiento (2 días de pesas y 1 de intervalos)" y opción de reiniciar o empezar un bloque nuevo.
- Permite elegir la semana a mano (por si me adelanto o me atraso).

## 6. Planificador de la semana (núcleo)

**Entrada (cada semana):** casillas de clases de MMA. Mañana: lunes, miércoles y sábado. Noche: lunes a viernes. Por defecto vienen marcadas las tres mañanas. Un "día de MMA" es un día con al menos una clase.

**Piezas según días de MMA** (de plan.md):

| Días de MMA | Pesas | Intervalos fuertes | Aeróbico fácil | Descanso total |
| --- | --- | --- | --- | --- |
| 3 | A, B y C | 1 | 1 | 1 día |
| 4 | A, B y C | 1 | 1 | 1 día |
| 5 | A, B y C | 1 | Opcional | 1 día |
| 6 | A y C corta | 0 | 0 | 1 día |
| 7 | Aviso: falta el día de descanso total; sugiere quitar una clase | | | |

Además: movilidad activa 1–2 veces por semana en días ligeros.

**Reglas fijas (no se rompen):**

1. Un día completo de descanso, sin MMA ni pesas (domingo si se puede).
2. Pesas C no van el día antes de un día de MMA. Si es inevitable: con 5 días, "C a RIR 3 y sin saltos"; con 6 días, "C corta" (peso muerto, zancada y puente a una pierna, 3 series de cada uno).
3. Los intervalos no van el día antes de pesas C.
4. Las pesas van separadas de la clase: si ese día la clase es solo de noche, las pesas van en la mañana; si es solo de mañana, van en la tarde (al menos 6 h después). Si ese día hay clase de mañana y de noche, no hay pesas.
5. Máximo 3 días seguidos con doble sesión (pesas y MMA).
6. Si marco "dormí menos de 6 h", ese día: la mitad de las series y sin intervalos.

**Algoritmo:** prueba todas las ubicaciones posibles de las piezas en los 7 días, descarta las que rompen reglas, puntúa las válidas (orden A → B → C a lo largo de la semana, intervalos y aeróbico en días sin MMA o en la mañana de días con clase de noche, descanso el domingo) y muestra la mejor más 2 alternativas. Si ninguna cumple todo, aplica la excepción de la regla 2 y muestra un aviso explicando por qué.

**Casos de prueba obligatorios** (tests automáticos, deben salir exactamente así):

1. Mañanas lun, mié, sáb; sin noches → Lun: MMA + pesas A (tarde). Mar: intervalos. Mié: MMA + pesas B (tarde). Jue: pesas C + movilidad activa (tarde). Vie: aeróbico fácil. Sáb: MMA. Dom: descanso total.
2. Lo anterior + noches de martes y jueves → Lun: MMA + pesas A (tarde). Mar: intervalos (mañana) + MMA (noche). Mié: MMA + pesas B (tarde). Jue: movilidad activa (mañana) + MMA (noche). Vie: pesas C a RIR 3 y sin saltos si la clase del sábado es fuerte. Sáb: MMA. Dom: descanso total.
3. Lo anterior + noche del viernes (6 días) → Lun: MMA + pesas A (tarde). Mar: MMA (noche). Mié: MMA. Jue: movilidad activa (mañana) + MMA (noche). Vie: C corta (mañana) + MMA (noche). Sáb: MMA. Dom: descanso total. Sin intervalos ni aeróbico aparte.

Si con los pesos de puntuación algún caso no sale igual, ajusta los pesos hasta que salgan. Agrega tests de propiedades: para cualquier combinación de clases con 6 días o menos, siempre hay 1 día de descanso total y se cumplen las reglas (o se muestra el aviso).

## 7. Pantallas

1. **Hoy:** fase y semana, sesiones del día con todo el detalle ya ajustado a la fase y a la etapa del pie (ejercicios, series × reps, descanso, notas, calentamiento), casillas por serie, temporizador de descanso, y recordatorios del día (movilidad base, cuello si toca, proteína, hora de dormir). Botón "dormí menos de 6 h".
2. **Semana:** las casillas de clases, la semana generada, las alternativas y los avisos.
3. **Plan:** línea de tiempo de fases y la tabla de progresión.
4. **Pie:** etapa actual (por defecto **3**), asistente de la prueba de 5 minutos (3 preguntas → etapa), registro de dolor 0–10 por sesión y cómo amaneció; sugiere subir de etapa tras 2–3 sesiones con dolor ≤ 3/10 que no amanece peor, y bajar si empeora. La etapa aplica sola la tabla de cambios de plan.md (flexiones, saltos, búlgara, zancada, gemelos, carrera o cuerda). Incluye la escalera de patadas para el miedo (aire 50% → saco 50% → 75% → potencia, 2–3 sesiones por paso) como lista con casillas, y las señales para ir al médico.
5. **Movilidad:** rutina diaria base, movilidad activa, calentamiento antes de la clase, enfriamiento después, pie y tobillo, y movilidad de cuello. Cada una con temporizador guiado que avanza solo (incluido "por lado") y botón "¿Cómo se hace?" con el texto de plan.md. La progresión por fechas cambia sola (hasta 17 ene; 18 ene – 7 feb; 8 feb – 14 mar).
6. **Cuello:** etapa A (17 dic – 13 ene) o B (desde el 14 ene) según la fecha, tablas de ejercicios, reglas de seguridad siempre visibles. Se añade solo al final de las pesas A, B y C.
7. **Cardio:** temporizador de intervalos (10 min de calentamiento, N bloques de trabajo con 3 min de recuperación, 5 min de vuelta a la calma) con N y minutos según la semana, modalidad según la etapa del pie (golpes al saco en etapas 1–2; rounds en saco en semanas 9–10), tabla de zonas y aeróbico fácil.
8. **Comida:** con el peso del registro calcula proteína (2,0–2,4 g/kg), grasa (0,8–1,0 g/kg), carbohidratos (el resto) y calorías (mantenimiento editable, por defecto 2.950 kcal, −200 a −300; a mantenimiento en semanas 4, 8 y 11). Aplica las reglas de ajuste de plan.md con el promedio semanal de peso y sugiere el cambio de ±150 kcal con su motivo. Muestra el día tipo, complementos y notas (Navidad, reinicio).
9. **Progreso:** peso diario en ayunas con promedio semanal y gráfico; cintura cada 2 semanas; fuerza por sesión (press banca, peso muerto, dominadas: carga y reps, con aviso "sube 2,5 kg / 5 kg" cuando toque); pruebas de cardio y movilidad en sus fechas (base 17 dic, 31 ene, 13 mar); horas de sueño. Recordatorio de fotos cada 2 semanas, pero **no guardes fotos** en la app.
10. **Recuperación:** señales para adelantar una descarga (fuerza estancada 2 sesiones, pulso en reposo +5 por 3 mañanas, sueño malo 3 noches, dolor articular, peso bajando más de 0,5 kg por semana) con botón "hacer descarga esta semana", y las señales para ir al médico.
11. **Fuentes:** todas las de plan.md, con enlaces que se abren.
12. **Ajustes:** mantenimiento en kcal, horario de clases por defecto, semana manual, exportar, importar y reiniciar.

## 8. Calidad

- Tests con `node --test` para: planificador (los 3 casos y las propiedades), cálculo de fase y semana por fecha (incluye 16 dic, 28 dic, 18 ene, 8 feb, 22 feb, 13 mar y 15 mar), cambios por etapa del pie, cuello A/B por fecha y calculadora de comida.
- Prueba la app en un servidor local en tamaño iPhone (390 × 844) y en escritorio; si tienes un navegador automatizado, úsalo para revisar que todo carga sin errores en consola y que la app es instalable.
- Verifica que funciona sin internet después de la primera carga.

## 9. Entrega

- `README.md`: cómo abrirla en local, cómo publicar cambios y cómo instalarla en el iPhone.
- `DECISIONES.md`: lo que decidiste por tu cuenta.
- Mensaje final: URL publicada, pasos de instalación en iPhone y lista corta de lo que cambió respecto a la v1.
