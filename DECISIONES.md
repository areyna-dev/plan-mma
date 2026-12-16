# Decisiones

Lo que decidí mientras construía la v2 sin pedir confirmación, como indica `actualizar-app-mma-v2.md`. Cada punto dice qué se eligió y por qué.

## 1. Contenido: sale de `plan.md`

Todo el contenido (pesas A, B y C con el press landmine y la rotación landmine, pie, cuello, movilidad, cardio, comida, sueño, pruebas, fuentes y la tabla "Esta semana" del 16 al 20 dic) sale de `plan.md` y está en `data/plan.js`. Ya no hay nada marcado como provisional.

**Privacidad:** `plan.md` tiene datos personales (nombre, peso, altura, % de grasa, horario y familia). Por eso:
- `plan.md` está en `.gitignore` y **no se sube** al repositorio público.
- `data/plan.js` no tiene tu nombre, tu peso ni tu altura. Los gramos de proteína, grasa y carbohidratos se calculan con el peso que registres en la app, que solo vive en tu teléfono.
- La alternativa de manoplas dice "con alguien que solo sostenga las manoplas", sin nombrar a nadie.

Decisiones propias donde el plan no decide:

| Tema | Decisión |
| --- | --- |
| Prueba del pie, si fallas solo el paso 2 (elevaciones de talón) | Etapa 1, porque las elevaciones a una pierna son el requisito para estar en la etapa 2. |
| Cuántas sesiones buenas para subir de etapa | 1 → 2: 3 sesiones con dolor de 3/10 o menos; 2 → 3: 2 sesiones (el plan dice "2 días seguidos"); 3 → 4: 3 sesiones con dolor de 2/10 o menos y sin amanecer peor. La app solo sugiere; tú confirmas. |
| Flexiones en la reentrada | El 17 dic el plan pide flexiones normales; se aplica a toda la reentrada (16–27 dic), por prudencia. |
| Regla 2 (C no antes de sparring o clase de ritmo alto) | La app no sabe qué clase será dura, así que no pone la C completa el día antes de ninguna clase. |
| Intervalos en etapa 3 del pie | Cuerda o golpes al saco, porque la etapa 3 no permite intervalos de carrera. |
| Semana 11 | Intervalos libres: la app los muestra como opcionales (3 × 4 min suaves). |
| Descarga adelantada (botón de Recuperación) | Mitad de series con la misma carga, un intervalo menos y calorías a mantenimiento, como dice el plan. Las descargas fijas (semanas 4 y 8) usan 3 × 4 min. |
| Ajuste de calorías | +150 kcal si el promedio baja más de 0,5 kg dos semanas seguidas; −150 kcal si no se mueve en 2 semanas o sube más de 0,2 kg en 2 semanas, contando solo desde la semana del 28 dic. Si la fuerza baja 2 sesiones seguidas (carga × reps estimada), la app sugiere +150 kcal. Nada se aplica solo. |
| Isométricos en 4 direcciones (cuello, etapa B) | El temporizador los recorre de frente, de nuca, izquierda y derecha. El puente parcial usa 12 s (el plan dice 10–15 s). |
| Pruebas | Test de 2 km el 16 dic y el 13 mar; movilidad el 16 dic, el 31 ene y el 13 mar. Las medidas de partida (peso, cintura, fotos) son el 17 dic, y las fotos se recuerdan cada 2 semanas desde ese día. |
| Hora de dormir por defecto | 23:30, del horario sugerido del plan. Se cambia en Ajustes. |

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
- Los archivos `plan-app-mma*.md` y `actualizar-app-mma-v2.md` quedan en el repositorio porque son la especificación de la app y no tienen datos personales. `plan.md` no se sube.
