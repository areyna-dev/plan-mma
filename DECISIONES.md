# Decisiones

Lo que decidí mientras construía la v2 sin pedir confirmación, como indica `actualizar-app-mma-v2.md`. Cada punto dice qué se eligió y por qué.

## 1. Falta `plan.md`: contenido provisional

`actualizar-app-mma-v2.md` pide sacar todo el contenido de `plan.md`. Ese archivo no estaba en la carpeta ni en Google Drive. Me indicaste usar `actualizar-app-mma-v2.md` como fuente principal y lo demás como referencia, así que:

- Lo que `actualizar-app-mma-v2.md` dice de forma explícita (fechas, fases, intervalos por semana, reglas de la semana, los 3 casos del planificador, etapas del pie, cuello A y B, periodos de movilidad, reglas de comida, señales de descarga) está tal cual y **no** está marcado.
- Lo que tenía que venir de `plan.md` y no estaba en ninguna parte se completó con la v1 (`plan-app-mma3.md`) o con criterio propio. En la app aparece con la etiqueta **provisional** y en el código con `prov: true` en `data/plan.js`.

Para cambiarlo cuando tengas `plan.md`: edita solo `data/plan.js`, quita `prov: true` de lo que corrijas, sube la versión en `sw.js` y publica.

Contenido provisional:

| Parte | De dónde salió |
| --- | --- |
| Ejercicios, series, reps y descansos de las pesas A, B y C | Reconstruidos con la estructura de la v1 y lo que la especificación nombra (búlgara, flexiones explosivas, saltos, zancada, gemelos, peso muerto como principal de C, etc.). |
| Calentamiento de pesas | v1. |
| Textos de reemplazo del pie por etapa (flexiones, saltos, búlgara, zancada, gemelos, carrera) | Deducidos de "la etapa ajusta flexiones, saltos, búlgara, zancada, gemelos y carrera/cuerda". |
| Las 3 preguntas de la prueba de 5 minutos del pie | Propias: cada "no" deja la etapa 1, 2 o 3; tres "sí" llevan a la 4. |
| Escalera de patadas (4 pasos) y señales del pie para ir al médico | Propias, conservadoras. |
| Ejercicios del cuello en las etapas A y B | Isométricos suaves en A y con banda en B, con reglas de seguridad. |
| Ejercicios de las rutinas de movilidad (base, activa, antes y después de clase, pie, cuello) y sus "¿Cómo se hace?" | v1 y propias. La progresión por periodos (30 → 45 → 60 s en la base; 1 → 2 → 3 rondas en la activa) sí sale de la especificación. |
| Aeróbico fácil y tabla de zonas | Propias (Z2, 30–40 min). |
| Día tipo de comida, complementos y notas | Propias. Las reglas de ajuste (±150 kcal) y los rangos de macros sí salen de la especificación. |
| Pruebas de cardio y movilidad (qué medir) | Propias: misma prueba de cardio en cada fecha; pared, sentadilla y alcance para movilidad. |
| Señales generales para ir al médico | Propias. |
| Fuentes | Las 14 de la v1. |
| Tabla "Esta semana" del 16 al 20 de diciembre | No se pudo reproducir; la app muestra un aviso y usa la semana generada. |

## 2. Planificador semanal

Los 3 casos obligatorios salen exactos (hay tests). Para llegar a ellos tuve que fijar reglas que la especificación no dice de forma explícita:

- **"Doble sesión"** es un día con MMA más pesas, intervalos o aeróbico. La movilidad no cuenta.
- **Pesas C completa** solo va en un día sin clase. Si no cabe, se usa la variante con RIR 3 y sin saltos (o la C corta con 6 días de MMA).
- **No pesas en días con dos clases.** Intervalos y aeróbico tampoco.
- **Regla "C no antes de MMA":** si no se puede cumplir, se relaja en este orden: permitir C el día antes de MMA en su variante suave, permitir C en un día con clase, permitir más de 3 días seguidos con carga. Si aun así no hay solución, se quita primero el aeróbico, luego los intervalos y al final pesas B. Cada regla rota sale como aviso en Semana.
- **Puntuación** para elegir entre soluciones válidas: +3 si el descanso cae en domingo, +2 si el orden es A → B → C, −3 por intervalos o aeróbico en un día de clase de mañana, −1 por intervalos el día después de C, −1 por cada par de días de pesas seguidos, −2 por pesas en sábado, un pequeño premio por repartir las pesas en la semana y −5 si hace falta la variante de C.
- **Turno de las pesas:** con clase solo de mañana van en la tarde; con clase solo de noche van en la mañana.
- **Movilidad activa** se pone 1 o 2 veces, preferentemente en días sin clase, el día de C o el anterior, y no en días con pesas si hay otra opción. Nunca en el día de descanso.
- Las **2 alternativas** son las siguientes mejores soluciones distintas que cumplen las mismas reglas.

## 3. Fechas y semanas

- Todo se calcula con la fecha de Lima (America/Lima), aunque el teléfono esté en otra zona.
- Del 16 al 27 de diciembre es la **reentrada** (semana 0). La semana 1 empieza el lunes 28 de diciembre.
- Después del 14 de marzo la app dice "plan completado" y ofrece **empezar un bloque nuevo** o **reiniciar desde la semana 1**. Las dos opciones desplazan las fechas del plan para que empiece este lunes; tus registros se conservan.
- **Semana manual** en Ajustes por si te adelantas o te atrasas. Hoy lo avisa con un banner.
- Cada lunes las clases vuelven al horario por defecto y la app pide revisarlas. Las casillas de más de una semana se borran para no llenar el almacenamiento.

## 4. Sesiones

- "Dormí menos de 6 h" se guarda por día: ese día las series se reducen a la mitad (redondeando hacia arriba) y no hay intervalos.
- La descarga se activa por semana desde Recuperación: mitad de series con la misma carga, intervalos 3 × 4 min y calorías a mantenimiento.
- Al marcar una serie arranca solo el descanso de ese ejercicio. Desmarcar no lo arranca.
- La sugerencia de carga sube solo si hiciste el tope del rango de reps con la técnica del plan y nunca en descarga.
- El pie sugiere subir de etapa tras 3 sesiones seguidas buenas en la etapa actual (dolor de 3/10 o menos y sin amanecer peor) y bajar si el dolor pasa de 3 o el pie amanece peor. La sugerencia nunca cambia la etapa sola: tú confirmas.

## 5. Comida

- Las calorías usan el **promedio de la última semana** de peso, no el último peso, para no reaccionar a un día suelto.
- Sin peso registrado la pantalla pide registrarlo en lugar de inventar un número.
- El ajuste semanal compara los promedios de las últimas semanas: +150 kcal si bajaste más de 0,5 kg en una semana; −150 kcal solo si el promedio no bajó en 2 semanas seguidas. En las semanas a mantenimiento no se ajusta. El botón "Aplicar" cambia tu mantenimiento; no se aplica solo.

## 6. Diseño

- Usé las guías de diseño que tienes instaladas (Emil Kowalski, frontend-design y mobile-native).
- Paleta de esquina roja y esquina azul del octágono sobre un gris de lona; tipografía redondeada del sistema (SF Pro Rounded en el iPhone), sin fuentes descargadas para que funcione sin internet.
- Un solo elemento llamativo: el **temporizador**, una hoja inferior que cambia de color según el paso (rojo trabajo, azul descanso, verde mantener o fácil) y se puede agrandar. Todo lo demás es tranquilo, al estilo de las listas agrupadas de iOS.
- Botones de al menos 44 px, respuesta al tocar con `scale(0.97)`, animaciones de menos de 300 ms, `prefers-reduced-motion` respetado, hover solo con ratón, sin resaltado gris al tocar, inputs de 16 px para que iOS no haga zoom, zonas seguras del notch, claro y oscuro automáticos.
- En la PC la navegación pasa a una barra lateral.

## 7. iPhone

- El audio se activa en el primer toque (requisito de iOS). No hay vibración porque iOS no la permite en la web.
- Wake Lock para que la pantalla no se apague durante el temporizador, cuando el sistema lo permite.
- Exportar usa la hoja de compartir del iPhone (puedes guardarlo en Archivos o mandártelo) y en la PC descarga un archivo.

## 8. Técnico

- Sin dependencias ni paso de compilación: HTML, CSS y JS. Los tests usan `node --test`.
- El service worker sirve todo desde la caché (primero caché) para que abra al instante sin internet. Cambiar `VERSION` en `sw.js` crea una caché nueva y muestra el aviso de actualización.
- Todo acceso a localStorage va en try/catch; si el navegador lo bloquea, la app avisa que no puede guardar.
- La v1 se guardó en `v1/` como referencia y no se publica como parte de la app (no está enlazada).
- El servidor local escucha solo en este equipo por defecto; `--lan` lo abre a tu red.
- Los archivos `plan-app-mma*.md` y `actualizar-app-mma-v2.md` quedan en el repositorio porque son la especificación. No contienen datos personales.
