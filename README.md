# Mi Semana MMA + Fuerza

App local para planificar la semana de MMA + fuerza (programa de 12 semanas). Todo en español, sin internet ni servidor.

Especificación vigente: **`plan-app-mma3.md`**. Respecto al plan original cambia Express A (intervalos + lucha), Express B (aeróbico + grappling técnico), se añaden los temporizadores de sprints y de rounds, las notas de las sesiones express y del tatami, y el enfoque grappling pasa a ≈15 %.

Novedades del plan 3 (solo Express B): selector **Carrera / Soga / Saco** que cambia el bloque aeróbico y su temporizador, nuevo flujo de grappling técnico (sin cambio de cadera) y botones **"¿Cómo se hace?"** junto a cada movimiento.

## Cómo abrirla

Haz doble clic en **`index.html`**. Se abre en cualquier navegador (Chrome, Edge, Firefox). No hace falta instalar nada.

Los datos (días de MMA, fecha de inicio, peso, casillas, opciones y registro de peso) se guardan en el navegador (`localStorage`). Si cambias de navegador o de equipo, usa **Ajustes → Exportar / Importar datos (JSON)**.

## Tests

Con Node instalado:

```
node tests.js
```

`tests.js` carga el bloque de datos y el de lógica directamente desde `index.html`, así la app sigue siendo un solo archivo y los tests prueban el mismo código. Cubre los dos casos de la especificación, las 10 combinaciones de 2 días de MMA entre lunes y viernes, todas las combinaciones de 0–6 días, las fases (semanas 1, 4, 6, 8, 10 y 12), la versión de 40 min, la descarga por sobrecarga, el rack, la progresión de toallas, el selector y los temporizadores de Express B, los "¿Cómo se hace?", la proteína y el guardado.

## Estructura

`index.html` tiene tres bloques `<script>`:

- `app-data`: el objeto `CONTENT` con todo el contenido (sesiones, ejercicios, fases, textos y fuentes).
- `app-logic`: funciones puras sin DOM (programador de semana, fases, prescripciones, fechas y estado).
- `app-ui`: la interfaz.

No se ha empaquetado con Electron ni con Tauri: el HTML suelto ya cumple el requisito.

## Decisiones tomadas donde el plan era ambiguo

1. **Desempate extra en el programador.** Con MMA martes y viernes, cinco soluciones válidas empatan exactamente en todas las preferencias (incluida "fuerza el sábado"). Cambiar los pesos no basta para separarlas. Por eso, si sigue el empate, se prefiere **EXB justo después de INF** (día suave tras piernas). Después se usa un orden fijo para que el resultado sea siempre el mismo. Con esto los dos casos de la tabla salen exactos y sin empate. Los pesos del plan (+2, +1, +1, −1) no se han cambiado.
2. **"Par MMA/sesión de fuerza separado al menos un día"** se interpreta como "no en días contiguos" (al menos un día entre ambos).
3. **Relajación de reglas.** Primero se intenta cumplir todo. Si no se puede, se permite incumplir la regla 4, y si sigue sin haber solución, también la 3. Entre las semanas válidas se elige la que incumple menos. Con MMA miércoles y jueves no existe ninguna semana que cumpla la regla 4, así que la app la relaja y lo avisa.
4. **3 o más días de MMA.** Se colocan tantas sesiones como días libres haya, en orden de prioridad (INF, SUP, EXA, EXB), relajando reglas si hace falta, y se avisa de las sesiones que no caben. Solo se quitan más sesiones si ni así hay solución.
5. **Accesorios según la fase.** Las series vienen de la fase. Las repeticiones también (6–10 en semanas 5–7 y 6–8 en semanas 9–11), pero solo en los ejercicios que se miden en repeticiones. Los de tiempo o distancia (toallas, paseo del granjero), los golpes al saco (B2), el core (F) y las dominadas con toalla mantienen su medida. En semanas 1–3 y en las de descarga se usa el rango propio de cada ejercicio, como dice el plan.
6. **A1 en las tablas de sesión.** La tabla genérica dice 4 × 3–5 y RIR 2, pero en la vista de semana se muestra siempre lo que toca en la fase (por ejemplo 4 × 6–8, RIR 2–3).
7. **Versión de 40 min.** "3 series" significa como máximo 3: si la fase ya tiene menos (por ejemplo 2–3), no se sube. El interruptor solo aparece en tren superior e inferior y se guarda por día de la semana.
8. **"Me siento sobrecargado".** A1 pasa a 3 series, los accesorios a 2 y los sprints bajan un 40 % (redondeado: 8 → 5, 10 → 6). A2 se limita a 3 series para que siga emparejado con A1, porque el plan no lo menciona. En la semana 12 la prueba de 3RM no cambia. Se desactiva sola al empezar la semana siguiente.
9. **Rack de sentadilla.** En la semana 12 se mantiene el peso muerto, porque la prueba de 3RM es de peso muerto.
10. **Cambio de semana.** Las casillas, los interruptores de 40 min, la descarga y la alternativa elegida se reinician cada lunes. Los días de MMA se conservan como punto de partida y la app muestra un aviso para revisarlos.
11. **Programa terminado (más de 12 semanas).** Aparece el aviso del plan con un botón para reiniciar (la semana 1 empieza el lunes de la semana actual). Mientras tanto se muestra la semana 12. Si la fecha de inicio es futura, se muestra la semana 1.
12. **Ver alternativas.** Muestra las 3 siguientes mejores soluciones válidas y deja usar una de ellas para esta semana.
13. **Temporizador de movilidad.** Da 5 s para colocarse antes de cada estiramiento. La rotación en cuadrupedia (8 repeticiones por lado) espera a que pulses "Hecho, siguiente".
14. **Temporizadores de Express A.** Aparecen como un panel fijo abajo, que sigue visible aunque cambies de pestaña. Antes de empezar hay 5 s para prepararse. Suenan dos tonos agudos al empezar a trabajar, uno grave al empezar el descanso y "3, 2, 1" antes de cada trabajo. Si el navegador lo permite, la pantalla no se apaga mientras corren. No hay descanso tras el último round ni tras el último sprint.
15. **Round 2 en semanas 9–11.** Es "6 × (entrada explosiva + sprawl inmediato) con 20 s de descanso". El plan no da la duración de cada repetición, así que el temporizador le reserva el mismo bloque de 2 min que a los demás rounds y muestra la consigna en pantalla.
16. **Sprints en la semana 12 ("Libre").** El temporizador pide cuántos sprints de 15 s quieres hacer (6 por defecto). Con "Me siento sobrecargado", el temporizador también aplica el −40 %.
17. **Entradas de derribo en semanas 9–11.** El texto del bloque muestra 5 × 3 en lugar de 4 × 4 y, debajo, la nota del plan "5 × 3 por lado a máxima explosividad".
18. **Nota del tatami.** Se muestra en Express A, Express B, tren inferior (donde están el peso muerto, la búlgara, el paseo del granjero y los saltos A2) y en la pestaña Grappling.
19. **Etiqueta "Grappling".** Siguiendo la nueva tabla: en Express A van el calentamiento en tatami, las entradas de derribo y los rounds de lucha; en Express B, el grappling técnico. El puente de cuello ya no aparece en la tabla, así que ya no lleva la etiqueta.
20. **Tabla de grappling.** Tren inferior dice "Extensión de cadera (C)", tal cual el plan, aunque en la sesión el ejercicio C se sigue llamando "Hip thrust con barra (espalda en banca)".
21. **Tipografía.** Para no depender de internet se usan fuentes del sistema: Bahnschrift (incluida en Windows) para títulos y Segoe UI para el texto.
22. **Selector Carrera / Soga / Saco.** Está dentro del bloque 1 de Express B y se guarda por día, como el interruptor de 40 min (se reinicia cada lunes y por defecto es Carrera). Si eliges Soga o Saco, la tarjeta del día lo indica, por ejemplo "Express B (Soga)".
23. **Temporizador del bloque aeróbico.** Carrera: un solo bloque de 18–20 min (20 por defecto). Soga: 6–8 bloques de 2 min con 30 s de descanso (8 por defecto, unos 19,5 min). Saco: rounds de 2 min con 1 min de descanso; el plan no dice cuántos, así que se proponen 7 (unos 20 min, igual que la carrera) y se puede elegir entre 1 y 10. Usa el mismo panel fijo y los mismos sonidos que los temporizadores de Express A.
24. **"No incluir el cambio de cadera".** Es una instrucción para la app, no un texto a mostrar: el cambio de cadera se ha quitado del flujo libre y no aparece en ningún sitio.
25. **"¿Cómo se hace?".** Cada línea del grappling técnico tiene su botón. En la línea del flujo libre hay un botón por movimiento (puente, escape de cadera, paso a cuatro apoyos, sit-out, levantada y sprawl). Las 8 explicaciones también están juntas en la pestaña Grappling. No salen al imprimir.
