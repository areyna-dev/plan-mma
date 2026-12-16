# Especificación: App "Mi Semana MMA + Fuerza"

> Instrucción para Claude Code: construye la aplicación descrita en este documento. Todo el contenido de entrenamiento (ejercicios, series, reglas, textos) está aquí y debe usarse **tal cual**, sin inventar ni omitir nada. Si algo es ambiguo, elige la opción más simple y déjalo anotado en un README.

---

## 1. Objetivo de la app

Una aplicación de escritorio para PC donde el usuario:

1. Marca qué días de la semana tendrá MMA (normalmente 2 días entre lunes y viernes; cambian cada semana).
2. Indica la fecha de inicio del programa (para saber en qué semana de las 12 está).
3. Recibe automáticamente la semana completa: qué sesión toca cada día y el detalle de cada sesión (calentamiento, ejercicios, series, repeticiones, descansos, notas), ajustado a la fase del programa.
4. Puede consultar en cualquier momento: rutina de movilidad, enfoque grappling, nutrición (con calculadora de proteína), recuperación y fuentes.

Todo en español.

## 2. Requisitos técnicos

- **Stack recomendado:** una app web local de un solo archivo `index.html` (HTML + CSS + JavaScript puro, sin servidor ni dependencias de internet), que se abre con doble clic en cualquier navegador. Opcional: empaquetarla con Electron o Tauri si es sencillo, pero el HTML suelto debe funcionar por sí solo.
- Guardar en `localStorage`: días de MMA de la semana actual, fecha de inicio del programa, peso corporal y las casillas marcadas como completadas. Envolver toda lectura/escritura en `try/catch`.
- Separar el **contenido** (sesiones, ejercicios, fases, textos) en un objeto/JSON de datos dentro del código, y la **lógica** (programador de semana) en funciones puras y testeables.
- Diseño limpio, legible, modo claro/oscuro, que funcione bien en pantalla de PC y también en ventana estrecha.
- Botón "Imprimir / Guardar PDF" de la semana generada (usar `window.print()` con estilos de impresión).
- Casillas para marcar cada ejercicio como hecho (se reinician al cambiar de semana).
- Incluir tests del programador de semana (archivo de tests simple en JS que se pueda ejecutar con Node, o una página `tests.html`).

## 3. Entrada del usuario

- **Días de MMA:** casillas de lunes a viernes (permitir también sábado por si acaso). Lo normal son 2 días.
- **Fecha de inicio del programa:** selector de fecha. Semana actual del programa = `floor((hoy - inicio) / 7) + 1`. Si pasa de 12, mostrar "Programa completado: reinicia el ciclo desde la semana 1 con cargas más altas" y permitir reiniciar.
- **Peso corporal (kg):** para la calculadora de proteína.
- Opción manual para elegir la semana del programa (1–12) sin depender de la fecha.

## 4. Lógica de programación de la semana (núcleo de la app)

### 4.1 Sesiones a repartir

Cada semana hay 7 días. El domingo siempre es **Descanso**. Los días de MMA los marca el usuario. En los días restantes de lunes a sábado se colocan estas 4 sesiones, cada una exactamente una vez:

| Código | Sesión | Intensidad | Duración |
| --- | --- | --- | --- |
| `INF` | Fuerza y potencia: tren inferior | Alta | 55–60 min |
| `SUP` | Fuerza y potencia: tren superior | Alta | 55–60 min |
| `EXA` | Express A: intervalos + lucha | Alta (corta) | 40 min |
| `EXB` | Express B: aeróbico + grappling técnico | Baja–media | 40 min |
| `MMA` | MMA | Alta | Libre |
| `DES` | Descanso (caminata o movilidad opcional, 20–30 min) | Muy baja | — |

Si sobran días libres (por ejemplo, el usuario marca solo 1 día de MMA), los días sobrantes son `DES` con movilidad. Si faltan días (3 o más de MMA), priorizar en este orden: `INF`, `SUP`, `EXA`, `EXB` y avisar qué sesión no cupo.

### 4.2 Reglas obligatorias (restricciones duras)

1. `INF` nunca el día anterior a un `MMA` (piernas cargadas empeoran desplazamientos, patadas y derribos).
2. Al menos 48 h entre `INF` y `SUP`: no pueden ir en días consecutivos.
3. `EXA` nunca el día anterior a `INF`.
4. Máximo 3 días intensos seguidos (intensos = `MMA`, `INF`, `SUP`, `EXA`). Contar la secuencia dentro de lunes–domingo (el domingo de descanso corta la racha).
5. Domingo siempre `DES`.

### 4.3 Preferencias (para elegir entre soluciones válidas)

Puntuar cada solución válida y escoger la de mejor puntaje:

- +2 si `EXB` (día suave) va justo después de una racha de 2–3 días intensos.
- +1 si `INF` no va justo después de un día de `MMA` (llegar fresco a piernas).
- +1 por cada par `MMA`/sesión de fuerza que quede separado al menos un día.
- −1 por cada racha de exactamente 3 días intensos.
- En empate, elegir la solución que coloque una sesión de fuerza el sábado.

### 4.4 Algoritmo

Fuerza bruta: generar todas las permutaciones de `[INF, SUP, EXA, EXB]` sobre los días libres de lunes a sábado (máximo 4! × combinaciones de días = trivial), descartar las que violan reglas duras y quedarse con la de mayor puntaje.

Si **ninguna** solución cumple todas las reglas: relajar primero la regla 4, luego la regla 3 (nunca relajar 1, 2 ni 5) y mostrar un aviso visible explicando qué regla se incumple y por qué.

Mostrar también un botón "Ver alternativas" con las otras 2–3 mejores soluciones válidas.

### 4.5 Casos de prueba (deben pasar)

| MMA | Resultado esperado (L M X J V S D) |
| --- | --- |
| Lunes y jueves | MMA, INF, EXB, MMA, EXA, SUP, DES |
| Martes y viernes | EXA, MMA, INF, EXB, MMA, SUP, DES |

Además, testear para todas las combinaciones de 2 días entre lunes y viernes que: se cumplen las 5 reglas (o hay aviso), cada sesión aparece una vez y el domingo es descanso. Si para algún caso de la tabla el algoritmo encuentra otra solución válida con igual o mejor puntaje, ajustar los pesos de las preferencias para que estos dos casos den exactamente lo esperado.

Regla extra que la app debe mostrar como recordatorio: si algún día el usuario hace MMA y pesas el mismo día, pesas primero (o separadas por 6+ horas).

## 5. Progresión de 12 semanas (modifica las sesiones)

| Semanas | Fase | Ejercicio principal A1 (press banca en SUP, peso muerto en INF) | A2 | Accesorios (B en adelante) | Sprints en Express A |
| --- | --- | --- | --- | --- | --- |
| 1–3 | Base y músculo | 4 × 6–8, RIR 2–3 | 4 series | 3 × 8–12 (usar el rango de cada ejercicio) | 6 sprints de 15 s |
| 4 | Descarga corta | 3 × 5, carga −10% | 3 series | 2 series | 4 sprints de 15 s |
| 5–7 | Fuerza | 4 × 4–6, RIR 2 | 4 series | 3 × 6–10 | 8 sprints de 15 s |
| 8 | Descarga corta | 3 × 4, carga −10% | 3 series | 2 series | 5 sprints de 15 s |
| 9–11 | Potencia | 5 × 3, RIR 2 | 5 × 4 (saltos / flexiones explosivas) | 2–3 × 6–8 | 10 sprints de 10 s |
| 12 | Descarga y test | Prueba de 3RM en press banca y peso muerto | 2 series | 2 series | Libre |

Reglas de fase que la app aplica automáticamente:

- **Semana 5 en adelante:** en la última serie de dominadas (SUP, B1), sostener 10 s arriba con el mentón sobre la barra.
- **Semanas 9–11:** en Express A, el bloque de entradas de derribo pasa a 5 × 3 por lado a máxima explosividad, y el round 2 (sombra de lucha) se cambia por 6 × (entrada explosiva + sprawl inmediato) con 20 s de descanso.
- **Cómo progresar (mostrar siempre):** cuando completes todas las series en el tope del rango con el RIR indicado, sube 2,5 kg en tren superior o 5 kg en tren inferior.
- **RIR** = repeticiones en reserva. Mostrar una ayuda emergente: "RIR 2 = terminas la serie sintiendo que podrías hacer 2 repeticiones más".

En la vista de semana, los números de series/reps que dependen de la fase deben mostrarse ya calculados para la semana actual, no la tabla genérica.

## 6. Contenido de cada sesión

### 6.1 SUP — Fuerza y potencia: tren superior (55–60 min)

Objetivo: golpe más potente, tirón y agarre fuertes para el grappling, y hombros blindados.

**Versión corta (40 min), para días apretados:** eliminar D2 y F y dejar 3 series en todo. La app debe ofrecer un interruptor "Tengo solo 40 min" por día.

**Calentamiento (6 min):** 2 min de cuerda o sombra, círculos de hombro, 10 flexiones lentas, 10 remos ligeros con mancuerna por lado.

| Bloque | Ejercicio | Series × reps | Descanso | Notas |
| --- | --- | --- | --- | --- |
| A1 | Press banca con barra (pesado) | 4 × 3–5 | 60 s hacia A2 | RIR 2, bajada controlada |
| A2 | Flexiones pliométricas (despegar manos) | 4 × 5 | 2 min | Máxima velocidad; para si se vuelven lentas |
| B1 | Dominadas prono, agarre medio | 4 × 5–8 | 60 s | Si haces más de 8, lastra con mancuerna entre los pies |
| B2 | 6 golpes rápidos al saco (1-2 a máxima velocidad) | 4 × 6 por lado | 90 s | Potencia específica de golpeo |
| C1 | Press militar sentado con mancuernas | 3 × 6–8 | 45 s | RIR 1–2 |
| C2 | Remo con barra recta | 3 × 6–8 | 60 s | Tronco a 45°, sin impulso |
| D1 | Fondos en paralelas | 3 × 6–10 | 60 s | Lastra si haces más de 10; no bajes más allá de 90° si molesta el hombro |
| D2 | Curl con barra Z | 2 × 8–12 | 45 s | RIR 1; ayuda a jalar y controlar en el clinch |
| E | Colgarse de toallas en la barra (agarre de gi) | 3 × 20–40 s | 60 s | Grappling: agarre; progresa a dominadas con toalla |
| F | Rueda o rollout con barra + plancha lateral | 3 × 8 + 3 × 30 s | 45 s | Core anti-extensión y anti-rotación |

Nota: A1 y A2 cambian según la fase (sección 5). "A1 → A2" se hace como par de contraste: serie pesada, 60 s, serie explosiva, 2 min, repetir.

### 6.2 INF — Fuerza y potencia: tren inferior (55–60 min)

Objetivo: explosividad para derribos y patadas, piernas fuertes y cadena posterior sólida.

**Versión corta (40 min), para días apretados:** eliminar D y E y dejar 3 series en A y B.

**Calentamiento (7 min):** 2 min de skipping, 10 sentadillas sin peso, 10 zancadas con giro de tronco, 10 puentes de glúteo, 3 saltos verticales suaves.

| Bloque | Ejercicio | Series × reps | Descanso | Notas |
| --- | --- | --- | --- | --- |
| A1 | Peso muerto convencional con barra | 4 × 3–5 | 60 s hacia A2 | RIR 2; espalda neutra |
| A2 | Salto vertical con contramovimiento o salto al cajón | 4 × 4 | 2 min | Aterrizaje suave; máxima altura |
| B | Sentadilla búlgara con mancuernas (pie trasero en banca) | 3 × 6–8 por pierna | 90 s | Fuerza unilateral, clave para el sprawl y las patadas |
| C | Hip thrust con barra (espalda en banca) | 3 × 8 | 75 s | Pausa 1 s arriba |
| D | Extensión de cuádriceps en máquina | 2 × 10–15 | 45 s | RIR 1; protege la rodilla |
| E1 | Elevación de gemelos a una pierna con mancuerna | 3 × 12 | 30 s | Rango completo |
| E2 | Paseo del granjero con mancuernas pesadas | 3 × 30 m o 40 s | 60 s | Agarre y core para el clinch |

Nota: si el usuario activa la opción "Tengo rack de sentadilla" (en ajustes), alternar cada semana A1 entre peso muerto y sentadilla trasera 4 × 3–5 (semanas impares peso muerto, pares sentadilla).

Texto general de las sesiones express a mostrar: "Las dos sesiones cortas construyen el gas para pelear y son tus días extra de grappling: A es intensa (sprints + lucha a ritmo de pelea) y B es suave (aeróbico + grappling técnico). Todo el trabajo de suelo y lucha va sobre el tatami; los sprints, fuera."

### 6.3 EXA — Express A: intervalos + lucha (40 min, alta intensidad)

1. **Calentamiento específico en tatami, 6 min:** 2 min de skipping y desplazamientos en guardia de lucha; luego 2 vueltas de 5 escapes de cadera, 5 puentes, 5 sit-outs y 3 sprawls suaves.
2. **Entradas de derribo, 5 min:** 4 × 4 penetration steps por lado, alternando la pierna adelantada, cada uno con cambio de nivel desde la guardia; 20 s de descanso. Máxima velocidad con técnica limpia: si la rodilla golpea fuerte el tatami o pierdes la postura, para. (Semanas 9–11: 5 × 3 por lado a máxima explosividad.)
3. **Sprints, 12 min:** N × 15 s a máximo esfuerzo (N y duración según la fase, sección 5) con 75 s caminando. Alternativa en casa: N × 15 s de sprawl + levantada a máxima velocidad.
4. **Rounds de lucha, 12 min:** 4 rounds de 2 min con 1 min de descanso.
   - Round 1, saco: combinaciones que terminan en cambio de nivel y entrada de derribo (de golpeo a derribo).
   - Round 2, sombra de lucha: desplazamiento en guardia, fintas, cambios de nivel, entradas, sprawl y vuelta a la guardia, sin parar. (Semanas 9–11: se cambia por 6 × (entrada explosiva + sprawl inmediato) con 20 s de descanso.)
   - Round 3, suelo desde abajo: escape de cadera, levantada técnica, sit-out, puente y giro (upa), en cadena.
   - Round 4, saco en el suelo (si puedes descolgarlo; si no, repite el round 2): pasar a montada, golpes cortos, transición a control lateral y a la espalda.
5. **Cuello y vuelta a la calma, 4 min:** 2 × 15 s de puente de cuello isométrico suave (solo sin molestias cervicales) y caminar. El core ya se trabaja en el bloque F del tren superior.

La app debe incluir un temporizador de rounds para el paso 4 (2 min de trabajo / 1 min de descanso, con aviso sonoro y el nombre del round en pantalla) y otro para los sprints (15 s / 75 s, repetido N veces según la fase).

### 6.4 EXB — Express B: aeróbico + grappling técnico (40 min, baja–media)

1. **Carrera continua, 18–20 min** a ritmo conversacional (deberías poder hablar en frases completas). Si no puedes salir: soga, 6–8 bloques de 2 min con 30 s de descanso, o saco a ritmo suave, rounds de 2 min con 1 min de descanso, siempre pudiendo hablar. La app debe ofrecer un selector "Carrera / Soga / Saco" en el día de Express B que cambie este bloque (y su temporizador).
2. **Grappling técnico en tatami, 10 min** a ritmo suave, buscando técnica perfecta, no cansancio: 2 min de desplazamiento en guardia con cambios de nivel lentos; 10 penetration steps lentos por lado; escapes de cadera (camarón) de un extremo al otro del tatami; 5 levantadas técnicas por lado; 1 min de flujo libre encadenando puente, escape de cadera, paso a cuatro apoyos, sit-out, levantada y sprawl (y vuelta al suelo para repetir). No incluir el cambio de cadera (hip switch).

Explicaciones a mostrar (botón "¿Cómo se hace?" junto a cada movimiento):

- **Desplazamiento en guardia con cambios de nivel:** piernas algo más separadas que los hombros, rodillas flexionadas, espalda recta, manos al frente. Pasos cortos sin cruzar los pies; cada tanto baja la cadera doblando las rodillas, sin inclinar la espalda ni bajar la cabeza, y vuelve a subir.
- **Penetration step:** desde la guardia, baja el nivel y da un paso largo hacia adelante, como entrando a un derribo.
- **Escape de cadera (camarón):** boca arriba, apoya un pie, empuja y ponte de lado llevando la cadera hacia atrás, como encogiéndote; crea espacio cuando alguien está encima.
- **Puente (upa):** boca arriba, pies cerca de los glúteos, empuja la cadera arriba con fuerza apoyándote en pies y hombros; puedes girar hacia un hombro al subir.
- **Paso a cuatro apoyos:** tras el camarón, sigue girando hacia ese lado, mete la rodilla de abajo y queda en manos y rodillas.
- **Sit-out:** desde cuatro apoyos, pasa una pierna por debajo del cuerpo y gira para quedar sentado mirando al otro lado.
- **Levantada técnica:** sentado, mano derecha atrás y pie izquierdo en el suelo, la otra mano protegiendo la cara; empuja para levantar la cadera, pasa la pierna derecha por debajo hacia atrás, lejos, y queda de pie en guardia. Cinco por lado. No te levantes de frente.
- **Sprawl:** desde la guardia, lanza las piernas hacia atrás y deja caer la cadera al suelo para frenar un derribo; vuelve rápido a la guardia.
3. **Movilidad, 10 min:** la rutina diaria completa (sección 7).

Texto explicativo a mostrar: "El cardio largo y frecuente es el que más frena la fuerza y la potencia, así que el volumen de carrera se mantiene moderado. Los intervalos son eficientes en tiempo; la pérdida de grasa la decide sobre todo la dieta. La técnica de grappling se practica fresca y suave aquí, y se pone a prueba cansado en Express A."

### 6.4.1 Uso del tatami (mostrar como nota)

El tatami se usa para: calentamiento y rounds de suelo de Express A, grappling técnico de Express B, puentes, cuello, core y movilidad. **No** se usa para pesas (peso muerto, búlgara, paseo del granjero necesitan suelo firme) ni para los saltos del bloque A2 (el suelo blando quita reactividad).

### 6.5 MMA

Mostrar: "Entrenamiento de MMA. Al terminar: media rutina de movilidad (una serie de cada estiramiento). Hidratación: pésate antes y después; repón ~1,5 L de agua con algo de sal por cada kilo perdido. Come carbohidratos 1–2 h antes."

### 6.6 DES — Descanso

"Descanso real. Opcional: caminata o movilidad suave 20–30 min."

## 7. Rutina de movilidad diaria (10–12 min)

Hacer casi todos los días, después de entrenar o antes de dormir. En días de MMA, solo la mitad (una serie de cada uno).

| Zona | Ejercicio | Tiempo | Para qué sirve en MMA |
| --- | --- | --- | --- |
| Flexores de cadera | Estocada baja con rodilla en el suelo | 2 × 45 s por lado | Patadas altas, guardia, postura |
| Aductores | Rana o mariposa sentado | 2 × 60 s | Guardia abierta, patadas laterales |
| Isquiotibiales | Pierna estirada en el suelo con toalla | 2 × 45 s por lado | Patadas altas, sprawl |
| Glúteo / rotadores | Postura de paloma | 2 × 45 s por lado | Rotación de cadera, guardia |
| Columna torácica | Rotación en cuadrupedia (libro abierto) | 2 × 8 por lado | Rotación en golpes y escapes |
| Pectoral / hombro | Estiramiento en marco de puerta | 2 × 45 s | Compensa el press banca y la guardia cerrada |

Reglas de estiramiento a mostrar:

- Antes de entrenar: estiramientos dinámicos y, si quieres, estáticos de menos de 60 s por músculo (no restan fuerza).
- Holds de 60 s o más: mejor después de entrenar o por la noche.

Opcional (bonito de tener): temporizador integrado para la rutina de movilidad que avance solo de un estiramiento a otro.

## 8. Enfoque grappling (≈15% del entrenamiento)

Unos 50 minutos semanales de trabajo específico, repartidos en 4 días además del MMA. El tatami es para todo el trabajo de suelo y lucha; las pesas siguen en suelo firme.

| Sesión | Trabajo de grappling | Tiempo aprox. |
| --- | --- | --- |
| Tren superior | Dominadas (B1), colgarse de toallas (E), isométrico arriba desde la semana 5 | 10 min |
| Tren inferior | Extensión de cadera (C) como base del puente; paseo del granjero (E2) para agarre y clinch | 6 min |
| Express A | Calentamiento de suelo, entradas de derribo y 3 rounds de lucha a ritmo de pelea | 20 min |
| Express B | Grappling técnico a ritmo suave | 10 min |
| Movilidad diaria | Paloma, rana y rotación torácica: guardia y escapes | 5 min |

La idea: la técnica se practica fresca y suave (Express B) y se pone a prueba cansado y rápido (Express A).

Progresión: cuando aguante 40 s colgado de las toallas, cambiar E de SUP por dominadas con toalla 3 × 3–5 (añadir en la app un interruptor "Ya aguanto 40 s" que haga este cambio). En semanas 9–11, los cambios de Express A descritos en la sección 5.

Marcar visualmente (por ejemplo, con una etiqueta "Grappling") los ejercicios de esta tabla dentro de cada sesión.

## 9. Nutrición (pestaña propia)

- **Calculadora de proteína:** con el peso del usuario, mostrar el rango 1,6–2,2 g/kg/día y sugerir repartirlo en 3–5 comidas (mostrar gramos por comida). Ejemplo de referencia: 75 kg → 120–165 g.
- **Calorías:** déficit moderado de aprox. 300–500 kcal por debajo de mantenimiento para bajar grasa sin hundir el rendimiento; si el peso no baja en 3 semanas, ajustar.
- **Carbohidratos alrededor del entrenamiento:** en días de MMA e intervalos, comer carbohidratos 1–2 h antes (arroz, papa, avena, fruta).
- **Creatina monohidrato 3–5 g/día:** sin fase de carga.
- **Hidratación:** pesarse antes y después del MMA; reponer ~1,5 L con algo de sal por cada kilo perdido.
- **Seguimiento:** peso promedio semanal, perímetro de cintura cada 2 semanas y marcas en los básicos. Opcional: un pequeño registro donde el usuario anote peso y cintura y vea un gráfico simple.

En los días de MMA y Express A de la vista semanal, mostrar un recordatorio breve de carbohidratos pre-entreno.

## 10. Recuperación (pestaña propia o panel)

En orden de importancia:

1. Dormir 7–9 h; es lo que más influye en rendimiento y composición corporal.
2. Proteína diaria cubierta.
3. Descanso real el domingo.
4. Señales para bajar la carga una semana: fuerza estancada 2 sesiones seguidas, dolor articular que no cede, sueño malo o desgana constante. Añadir un botón "Me siento sobrecargado" que convierta la semana actual en semana de descarga (series de A1 a 3, accesorios a 2 series, sprints −40%).

## 11. Principios científicos (pestaña "Por qué está hecho así")

| Principio | Qué dice la evidencia | Cómo se aplica |
| --- | --- | --- |
| Interferencia cardio–fuerza | La interferencia depende de la modalidad, frecuencia y duración del cardio; la potencia es lo que más se resiente. En personas entrenadas afecta sobre todo la fuerza de piernas. | Cardio corto e intenso en vez de largas carreras; nunca cardio largo antes de piernas. |
| Orden dentro de la sesión | Hacer fuerza antes que resistencia favorece la fuerza de tren inferior. | Si se combinan en un día: pesas primero, cardio después. |
| Volumen mínimo eficaz | Un meta-análisis de 67 estudios (2025) sitúa el mínimo para crecer en ~4 series semanales por músculo y la mejor relación esfuerzo/resultado entre 5 y 10. | 6–10 series duras por músculo a la semana. |
| Cerca del fallo, no al fallo | Entrenar al fallo no supera a quedarse cerca para hipertrofia. | 1–3 repeticiones en reserva; básicos pesados nunca al fallo. |
| Contraste para potencia | Alternar un ejercicio pesado con uno rápido ayuda a mejorar la velocidad del segundo; la evidencia a largo plazo aún es limitada. | Cada sesión de fuerza empieza con un par pesado + explosivo. |

Texto adicional: las revisiones sobre MMA coinciden en que el deporte exige fuerza, potencia, flexibilidad y ambos sistemas energéticos, y advierten del riesgo de sobreentrenamiento. Por eso el plan dosifica, no acumula.

## 12. Fuentes (pestaña, con enlaces clicables)

- Wilson et al. 2012 — Concurrent training: meta-análisis de interferencia (JSCR): https://search.pedro.org.au/search-results/record-detail/34457
- Petré et al. 2021 — Entrenamiento concurrente y fuerza según nivel de entrenamiento: https://pmc.ncbi.nlm.nih.gov/articles/PMC8053170
- Eddens et al. 2018 — Orden de ejercicios dentro de la sesión (Sports Medicine): https://link.springer.com/article/10.1007/s40279-017-0784-1
- Resumen del meta-análisis de dosis-respuesta 2025 (67 estudios): https://www.setforset.com/blogs/news/how-many-sets-to-build-muscle
- Refalo et al. 2023 — Proximidad al fallo e hipertrofia: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9935748/
- Revisión 2022 — Secuencias de entrenamiento para fuerza, velocidad y salto: https://lida.sport-iat.de/ta/Record/4078243?lng=en
- Thapa et al. 2024 — Revisión sobre entrenamiento complejo-contraste: https://researchonline.jcu.edu.au/85251/
- Revisión sistemática 2019 — Características físicas de atletas de MMA: https://lida.sport-iat.de/ta/Record/4053980?lng=en
- La Bounty et al. 2011 — Consideraciones de fuerza y acondicionamiento en MMA: https://vuir.vu.edu.au/7535/
- Viana et al. 2019 — Intervalos vs. cardio continuo para pérdida de grasa (BJSM): https://pubmed.ncbi.nlm.nih.gov/30765340/
- Wewege et al. 2017 — HIIT/SIT vs. cardio continuo y grasa corporal: https://pesquisa.bvsalud.org/ses/resource/es/mdl-28513103
- Kay y Blazevich 2012 — Estiramiento estático agudo y rendimiento: https://pure.northampton.ac.uk/en/publications/9dad3ad2-7459-44ac-bfc8-4c5e7c33292e
- Warneke et al. 2024 — Déficit de fuerza tras estiramiento: https://doaj.org/article/c9ed6653d18647408f444d101de5e38f
- Morton et al. 2018 — Proteína y ganancias de masa muscular (BJSM): https://openrepository.aut.ac.nz/items/8dea98a4-4e37-4c60-be43-4b6ece0bd9a5

## 13. Pantallas sugeridas

1. **Mi semana (pantalla principal):** selector de días de MMA arriba, semana del programa y fase visibles ("Semana 6 · Fase de fuerza"), y 7 tarjetas (lunes a domingo) con la sesión de cada día. Al hacer clic en una tarjeta se despliega la sesión completa con casillas. Resaltar el día de hoy. Mostrar avisos si alguna regla tuvo que relajarse.
2. **Movilidad:** tabla + temporizador opcional.
3. **Grappling:** tabla de la sección 8.
4. **Nutrición:** calculadora y pautas.
5. **Recuperación:** pautas y botón de descarga.
6. **Por qué está hecho así:** principios y fuentes.
7. **Ajustes:** fecha de inicio, peso, "Tengo rack", "Ya aguanto 40 s colgado", reiniciar programa, exportar/importar datos en JSON.

## 14. Criterios de aceptación

- Al marcar lunes y jueves como MMA, la semana sale: MMA, Tren inferior, Express B, MMA, Express A, Tren superior, Descanso.
- Al marcar martes y viernes: Express A, MMA, Tren inferior, Express B, MMA, Tren superior, Descanso.
- Ninguna semana generada coloca tren inferior el día antes de MMA.
- Las series/reps de A1, A2, accesorios y sprints cambian correctamente según la semana del programa (probar semanas 1, 4, 6, 8, 10 y 12).
- El interruptor de 40 min recorta los bloques indicados en cada sesión.
- En semanas 9–11, Express A muestra las entradas de derribo a 5 × 3 por lado y el round 2 cambiado; en el resto de semanas, la versión normal.
- Los temporizadores de sprints y de rounds de lucha funcionan con aviso sonoro y muestran el nombre de cada round.
- Los datos persisten al cerrar y volver a abrir.
- Todo el texto de este documento aparece en la app; nada inventado.
- Incluye un README breve con cómo abrir la app.
