# Mi Plan MMA

**Abrir la app:** https://areyna-dev.github.io/plan-mma/

App web instalable (PWA) para seguir el plan de recomposición y cardio para MMA del 16 de diciembre de 2026 al 14 de marzo de 2027. Funciona sin internet, en español, pensada para iPhone y también usable en la PC.

Tus datos (peso, cintura, sueño, cargas, dolor del pie, casillas marcadas) **viven solo en tu dispositivo** (localStorage). No hay servidor ni cuenta. Para pasarlos entre la PC y el iPhone, o para tener copia, usa **Ajustes → Exportar / Importar**. La app te recuerda hacer una copia cada semana.

## Pantallas

| Pantalla | Qué hace |
| --- | --- |
| Hoy | La sesión del día con casillas por serie, descanso automático al marcar una serie, "Dormí menos de 6 h", movilidad, cuello y recordatorios. |
| Semana | Eliges tus clases de mañana y noche; la app arma la semana con las reglas fijas, da 2 alternativas y avisa si alguna regla no se puede cumplir. |
| Plan | Línea de tiempo de las fases, hitos y progresión por semana. |
| Pie | Etapa del pie (1–4), prueba de 5 minutos, registro de dolor con sugerencia de subir o bajar etapa, escalera de patadas. |
| Movilidad | Rutinas guiadas con temporizador y "¿Cómo se hace?". |
| Cuello | Etapas A y B con temporizador guiado y reglas de seguridad. |
| Cardio | Intervalos de la semana con temporizador, modalidad según el pie, zonas. |
| Comida | Calorías y macros con tu peso promedio, ajuste semanal de ±150 kcal. |
| Progreso | Peso, cintura, sueño, gráfico, promedios semanales, cargas con sugerencia, pruebas y fotos. |
| Recuperación | Prioridades, señales de descarga (botón "Hacer descarga esta semana") y señales para ir al médico. |
| Fuentes | Estudios en los que se apoya el plan. |
| Ajustes | Mantenimiento, hora de dormir, clases por defecto, semana manual, exportar/importar, reiniciar. |

## Abrir en local

Necesitas [Node.js](https://nodejs.org) 18 o más reciente.

```bash
npm start            # sirve la app en http://localhost:8080
npm test             # corre los tests (node --test)
```

También puedes abrir `index.html` con doble clic, pero así no funcionan el modo sin conexión ni la instalación: para eso hace falta servirla por http.

Para probar en el iPhone dentro de tu red de casa: `node tools/serve.js 8080 --lan` y abre `http://IP-de-tu-PC:8080` en Safari. El modo sin conexión y la instalación completa solo funcionan por https, es decir, en la versión publicada.

## Publicar cambios

La app se publica con GitHub Pages desde la rama `main`, carpeta raíz.

1. Haz tus cambios y corre `npm test`.
2. **Sube el número de versión** en `sw.js` (por ejemplo `const VERSION = '2.0.1'`). Si no lo cambias, los teléfonos que ya la tienen instalada seguirán usando la copia guardada.
3. `git add -A && git commit -m "Lo que cambiaste" && git push`

Cada push a `main` actualiza la app en 1–2 minutos. Al abrirla, el iPhone muestra **"Hay una versión nueva, toca para actualizar"**; al tocar, se recarga con la versión nueva. Tus datos no se tocan.

## Instalar en el iPhone

1. Abre la dirección publicada en **Safari** (tiene que ser Safari).
2. Toca el botón **Compartir** (el cuadrado con la flecha hacia arriba).
3. Baja y toca **"Agregar a pantalla de inicio"**, luego **Agregar**.
4. Abre **Plan MMA** desde el icono. Se abre a pantalla completa y funciona sin internet desde la primera vez que cargó.

Notas para iPhone:
- El sonido del temporizador se activa con tu primer toque; sube el volumen y quita el modo silencio si no lo oyes.
- iOS no permite vibración desde la web, así que los avisos son solo sonoros y visuales.
- La pantalla se mantiene encendida durante el temporizador si tu iOS lo permite (16.4 o más reciente).
- Si borras la app de la pantalla de inicio, iOS borra también sus datos. Exporta antes.

## Estructura

```
index.html            estructura y meta etiquetas de iOS
styles.css            diseño (claro y oscuro automáticos)
app.js                interfaz, temporizador, exportar/importar, service worker
logic.js              lógica pura: fechas, fases, planificador semanal, pie, comida
data/plan.js          todo el contenido del plan
sw.js                 caché sin conexión y aviso de versión nueva
manifest.webmanifest  datos para instalar la app
icons/                iconos (180, 192, 512 y maskable)
tests/                tests con node --test
tools/serve.js        servidor local
v1/                   la app anterior (un solo archivo), como referencia
```

El contenido sale de tu `plan.md`, que **no se sube** al repositorio porque tiene datos personales (está en `.gitignore`). Si cambias el plan, edita `data/plan.js`.

Las decisiones tomadas están en [DECISIONES.md](DECISIONES.md).
