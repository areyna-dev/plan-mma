/* Contenido del plan "Plan de Recomposición y Cardio de Élite (16 dic – 14 mar)".
 *
 * Fuente: plan.md (no se sube al repositorio porque tiene datos personales).
 * Aquí no hay datos personales: los gramos y las calorías se calculan con el peso que registres en la app.
 * Las pocas decisiones propias están en DECISIONES.md.
 *
 * Este archivo solo tiene datos. La lógica está en logic.js.
 */
(function (root) {
  'use strict';

  const SETUP_LANDMINE = 'Montaje casero: mete un extremo de la barra en una esquina entre dos paredes, con una toalla gruesa para que no resbale ni raye, y apoya un saco o un disco contra la base. Si el extremo se mueve, no lo uses. Pon los discos solo en el otro extremo, con tope.';

  const PLAN = {
    meta: {
      title: 'Plan de Recomposición y Cardio de Élite',
      range: '16 dic – 14 mar',
      tz: 'America/Lima',
      start: '2026-12-16',
      end: '2027-03-14',
      week1: '2026-12-28',
      measureStart: '2026-12-17',
      goal: 'En 13 semanas: bajar unos 2–3 kg de grasa, ganar 0,5–1 kg de músculo y mejorar fuerza, cardio de combate y flexibilidad, sin cortar peso.'
    },

    source: 'Contenido tomado de tu plan (plan.md, 2 dic 2026).',

    sixRules: [
      'Dormir 7,5–8 h y una siesta corta.',
      'Proteína de 2,0–2,4 g/kg al día.',
      'Déficit pequeño: 200–300 kcal por debajo de tu mantenimiento.',
      'Pesas 3 días por semana (2 si haces 6 clases de MMA), siempre con progresión.',
      'Una sesión de intervalos fuertes y una de aeróbico fácil; la clase pone el resto de la intensidad.',
      'Volver al impacto (saltos, carrera, patadas) por etapas, según cómo responda tu pie.'
    ],

    /* ---------- Fases ---------- */
    phases: [
      { id: 'R', label: 'Reentrada', name: 'Recuperar el hábito y volver al impacto', from: '2026-12-16', to: '2026-12-27', weeks: [0, 0],
        change: '3 series por ejercicio, RIR 3; intervalos 3 × 4 min solo en etapa del pie 3 o 4; calorías: mantenimiento −200 a −300.',
        sets: 'three', rir: 'RIR 3', kcal: 'deficit', noPlyo: true },
      { id: 'W1', label: 'Semanas 1–3', name: 'Base y recomposición', from: '2026-12-28', to: '2027-01-17', weeks: [1, 3],
        change: 'Series completas, RIR 2–3; intervalos 4 × 4 min; calorías: mantenimiento −200 a −300.',
        sets: 'full', rir: 'RIR 2–3', kcal: 'deficit' },
      { id: 'W4', label: 'Semana 4', name: 'Descarga', from: '2027-01-18', to: '2027-01-24', weeks: [4, 4],
        change: 'Descarga: la mitad de las series, misma carga; intervalos 3 × 4 min; calorías a mantenimiento.',
        sets: 'half', rir: 'misma carga', kcal: 'maintenance', deload: true },
      { id: 'W5', label: 'Semanas 5–6', name: 'Fuerza', from: '2027-01-25', to: '2027-02-07', weeks: [5, 6],
        change: '+1 serie en el ejercicio principal, RIR 1–2; intervalos 4 × 5 min y luego 4 × 6 min.',
        sets: 'mainPlus1', rir: 'RIR 1–2', kcal: 'deficit' },
      { id: 'W7', label: 'Semana 7', name: 'Fuerza y potencia', from: '2027-02-08', to: '2027-02-14', weeks: [7, 7],
        change: 'Pares pesado + explosivo; intervalos 4 × 6 min.',
        sets: 'full', rir: 'RIR 2', pairs: true, kcal: 'deficit' },
      { id: 'W8', label: 'Semana 8', name: 'Descarga', from: '2027-02-15', to: '2027-02-21', weeks: [8, 8],
        change: 'Descarga: la mitad de las series, misma carga; intervalos 3 × 4 min; calorías a mantenimiento.',
        sets: 'half', rir: 'misma carga', kcal: 'maintenance', deload: true },
      { id: 'W9', label: 'Semanas 9–10', name: 'Potencia y cardio específico', from: '2027-02-22', to: '2027-03-07', weeks: [9, 10],
        change: 'Principal 5 × 3, RIR 2, y saltos si el pie lo permite; intervalos 4 × 4 min en saco a ritmo de pelea.',
        sets: 'power', rir: 'RIR 2', kcal: 'deficit' },
      { id: 'W11', label: 'Semana 11', name: 'Pruebas', from: '2027-03-08', to: '2027-03-14', weeks: [11, 11],
        change: 'Ligera; pruebas el sábado 13; intervalos libres; calorías a mantenimiento.',
        sets: 'half', rir: 'RIR 3', kcal: 'maintenance', light: true }
    ],

    /* Intervalos fuertes por semana (n bloques × min). 0 = reentrada. */
    intervals: {
      0: { n: 3, min: 4, minFoot: 3 },
      1: { n: 4, min: 4 }, 2: { n: 4, min: 4 }, 3: { n: 4, min: 4 },
      4: { n: 3, min: 4 },
      5: { n: 4, min: 5 }, 6: { n: 4, min: 6 },
      7: { n: 4, min: 6 },
      8: { n: 3, min: 4 },
      9: { n: 4, min: 4, bag: true }, 10: { n: 4, min: 4, bag: true },
      11: { n: 3, min: 4, free: true }
    },
    intervalShape: { warm: 10, rec: 3, cool: 5 },

    milestones: [
      { date: '2026-12-16', label: 'Prueba del pie y pruebas base de cardio y movilidad' },
      { date: '2026-12-17', label: 'Medidas de partida: peso, cintura y fotos en ayunas' },
      { date: '2026-12-28', label: 'Empieza la fase 1' },
      { date: '2026-12-31', label: 'Desde fin de mes: 5–6 clases fijas por semana' },
      { date: '2027-01-18', label: 'Descarga (semana 4)' },
      { date: '2027-01-31', label: 'Pruebas de movilidad' },
      { date: '2027-02-08', label: 'Empieza la fase 2' },
      { date: '2027-02-15', label: 'Descarga (semana 8)' },
      { date: '2027-03-13', label: 'Pruebas finales' }
    ],
    testDates: [
      { date: '2026-12-16', label: 'Base', cardio: true, mobility: true },
      { date: '2027-01-31', label: 'Intermedia', cardio: false, mobility: true },
      { date: '2027-03-13', label: 'Final', cardio: true, mobility: true }
    ],
    completed: 'Plan completado. En marzo vuelves a clases en la universidad y pasas a mantenimiento: 2 días de pesas y 1 de intervalos',
    mainDef: '"Ejercicio principal" = el primero de cada sesión: press banca en A, sentadilla búlgara en B y peso muerto en C.',

    /* Semana del 16 al 20 dic: tabla "Esta semana" del plan (clases de MMA: mié, vie y sáb por la mañana). */
    thisWeek: {
      from: '2026-12-16', to: '2026-12-20',
      title: 'Esta semana (clases: mié, vie y sáb por la mañana)',
      after: 'Del 21 al 27 dic coloca las piezas según tus clases, con pesas A, B y C a 3 series y RIR 3. La Navidad cae el 25: mira la nota de comida.',
      days: {
        '2026-12-16': { am: true, items: [], text: 'MMA en etapa 3 si pasas la prueba: técnica, patadas ligeras al saco y sparring ligero; sin patadas a máxima potencia. Primera comida del plan.' },
        '2026-12-17': { am: false, items: [{ code: 'A' }], text: 'Pesas A: 3 series, RIR 3, flexiones normales en vez de pliométricas. Movilidad de tobillo y cadera, 10 min. Pesada y medidas en ayunas.' },
        '2026-12-18': { am: true, items: [], text: 'MMA.' },
        '2026-12-19': { am: true, items: [], text: 'MMA por la mañana. En la tarde, caminata de 30 min si el pie lo tolera.' },
        '2026-12-20': { am: false, items: [{ code: 'B' }], text: 'Pesas B: 3 series, RIR 3, con las alternativas de tu etapa. Movilidad, 10 min.' }
      }
    },

    /* ---------- Planificador ---------- */
    classes: {
      morningDays: [0, 2, 5],
      nightDays: [0, 1, 2, 3, 4],
      defaults: { morning: [0, 2, 5], night: [] }
    },
    piecesTable: {
      head: ['Clases de MMA', 'Pesas', 'Intervalos fuertes', 'Aeróbico fácil', 'Descanso total'],
      rows: [
        ['3 (solo las de la mañana)', '3 (A, B y C)', '1', '1', '1 día'],
        ['4', '3 (A, B y C)', '1', '1', '1 día'],
        ['5', '3 (A, B y C)', '1, o una clase muy dura cuenta', 'Opcional', '1 día'],
        ['6', '2 (A y C corta)', 'Ninguno: las clases ya lo cubren', 'Ninguno', '1 día'],
        ['7', 'Aviso: falta el día de descanso total; quita una clase', '', '', '']
      ],
      extra: 'La C corta dura 40 min: peso muerto, zancada y puente a una pierna, 3 series de cada uno. Si un día no puedes entrenar, mueve la pieza al siguiente día libre; no la dobles. Movilidad activa 2 veces por semana.'
    },
    rules: [
      'Un día completo de descanso por semana, sin MMA ni pesas.',
      'Las pesas de piernas pesadas (C) no van el día antes de una clase de sparring o de ritmo alto. La app no sabe qué clase será dura, así que no pone la C completa el día antes de ninguna clase.',
      'Los intervalos fuertes no van el día antes de la pesa C.',
      'Las pesas van separadas de la clase por varias horas; si la clase es por la mañana, las pesas van en la tarde, al menos 6 h después.',
      'Máximo 3 días seguidos con doble sesión (pesas y MMA).',
      'Todo el trabajo de grappling y suelo va sobre el tatami; los saltos y el peso muerto, sobre suelo firme.',
      'Si dormiste menos de 6 h, esa mañana haz la mitad de las series y salta los intervalos.'
    ],

    /* ---------- Pesas ---------- */
    weightRules: [
      'Tres sesiones de 50–55 min con 8–12 series duras por grupo grande a la semana, siempre a 1–3 repeticiones del fallo.',
      'Cerca del fallo, no en el fallo. RIR 2 = terminas la serie sintiendo que podrías hacer 2 repeticiones más.',
      'Rango completo y controlado, bajando en 2–3 s.',
      'Pares A1 + A2 (pesado + explosivo): haz el pesado, descansa lo indicado y haz el explosivo.',
      'Saltos y pesos siempre sobre suelo firme; el tatami queda para el trabajo de suelo.'
    ],
    warmup: '6 min: 2 min de cuerda o sombra, círculos de hombro y cadera, y 1–2 series ligeras del primer ejercicio.',
    sessions: {
      A: {
        title: 'Pesas A', sub: 'Superior y potencia, ~50 min',
        rows: [
          { id: 'A1', name: 'Press banca con barra', sets: 4, reps: '4–6', rest: '60 s', restSec: 60, note: 'Baja en 2–3 s.', main: true, lift: 'banca', upper: true },
          { id: 'A2', name: 'Flexiones pliométricas (las manos despegan)', sets: 4, reps: '5', rest: '2 min', restSec: 120, note: 'Máxima velocidad; para si se vuelven lentas.', kind: 'pushup', explosive: true },
          { id: 'B1', name: 'Dominadas, agarre medio', sets: 4, reps: '5–8', rest: '90 s', restSec: 90, note: 'Lastra con mancuerna entre los pies si pasas de 8.', lift: 'dominadas', upper: true },
          { id: 'B2', name: 'Golpes explosivos al saco (1-2)', sets: 3, reps: '6', suffix: 'por lado', rest: '60 s', restSec: 60, note: 'Velocidad, no fuerza bruta.' },
          { id: 'C1', name: 'Press landmine a una mano', sets: 3, reps: '8–10', suffix: 'por brazo', rest: '60 s', restSec: 60, note: 'RIR 2. Sin montaje: press militar con mancuernas.',
            how: SETUP_LANDMINE + ' De pie frente a la barra, sujeta el extremo cargado con una mano a la altura del hombro, con el codo adelante. Empuja hacia arriba y adelante hasta estirar el brazo, sin arquear la espalda baja. Baja en 2–3 s. También puedes hacerlo en media rodilla. El recorrido en diagonal se parece más a un golpe que el press vertical.' },
          { id: 'C2', name: 'Remo a una mano con mancuerna', sets: 3, reps: '8–10', suffix: 'por lado', rest: '60 s', restSec: 60, note: 'Pausa de 1 s arriba.' },
          { id: 'D1', name: 'Fondos en paralelas', sets: 3, reps: '6–10', rest: '60 s', restSec: 60, note: 'Si molesta el hombro, baja menos.' },
          { id: 'D2', name: 'Curl con barra Z', sets: 2, reps: '10–12', rest: '45 s', restSec: 45, note: 'RIR 1–2.' },
          { id: 'E', name: 'Rollout con barra + plancha lateral', sets: 3, reps: '8 + 30 s', rest: '45 s', restSec: 45, note: 'Core anti-extensión y anti-rotación.' }
        ]
      },
      B: {
        title: 'Pesas B', sub: 'Cuerpo completo moderado, ~50 min. Las piernas van moderadas porque al día siguiente hay clase',
        rows: [
          { id: 'A', name: 'Sentadilla búlgara con mancuernas', sets: 3, reps: '8', suffix: 'por pierna', rest: '90 s', restSec: 90, note: 'RIR 2–3; baja profundo y controlado.', main: true, kind: 'bulgarian' },
          { id: 'B', name: 'Press inclinado con mancuernas', sets: 3, reps: '8–10', rest: '90 s', restSec: 90, note: 'Banco a ~30°.' },
          { id: 'C', name: 'Remo con barra recta (o remo landmine)', sets: 3, reps: '8', rest: '90 s', restSec: 90, note: 'Tronco a ~45°, sin impulso.' },
          { id: 'D', name: 'Puente de glúteo en el suelo con mancuerna o mochila', sets: 3, reps: '10–12', rest: '60 s', restSec: 60, note: 'Pausa de 1–2 s arriba.' },
          { id: 'E', name: 'Extensión de cuádriceps en máquina', sets: 2, reps: '12–15', rest: '45 s', restSec: 45, note: 'RIR 1–2.' },
          { id: 'F', name: 'Elevación de gemelos a una pierna', sets: 3, reps: '12', rest: '30 s', restSec: 30, note: 'Rango completo.', kind: 'calf' },
          { id: 'G', name: 'Colgarse de una toalla en la barra', sets: 3, reps: '20–40 s', rest: '60 s', restSec: 60, note: 'Agarre de gi para el grappling.' },
          { id: 'H', name: 'Rotación landmine (giro de tronco)', sets: 3, reps: '8', suffix: 'por lado', rest: '45 s', restSec: 45, note: 'Gira desde la cadera con los brazos estirados; potencia de golpe.',
            how: SETUP_LANDMINE + ' Sujeta el extremo cargado con las dos manos, brazos estirados frente al pecho. Lleva la barra de una cadera a la otra girando desde la cadera y los pies, sin doblar los brazos.' }
        ]
      },
      C: {
        title: 'Pesas C', sub: 'Piernas y cadena posterior, ~55 min',
        rows: [
          { id: 'A1', name: 'Peso muerto convencional con barra', sets: 4, reps: '3–5', rest: '60 s', restSec: 60, note: 'Espalda neutra; sobre suelo firme.', main: true, lift: 'muerto', short: true },
          { id: 'A2', name: 'Salto vertical con contramovimiento', sets: 4, reps: '4', rest: '2 min', restSec: 120, note: 'Aterrizaje suave, suelo firme.', kind: 'jump', explosive: true },
          { id: 'B', name: 'Zancada caminando con mancuernas', sets: 3, reps: '10', suffix: 'por pierna', rest: '90 s', restSec: 90, note: 'Paso largo, torso erguido.', kind: 'lunge', short: true },
          { id: 'C', name: 'Peso muerto rumano con mancuernas', sets: 3, reps: '8–10', rest: '90 s', restSec: 90, note: 'Baja hasta sentir el estiramiento en los isquios.' },
          { id: 'D', name: 'Puente de glúteo a una pierna con mancuerna', sets: 3, reps: '8–10', suffix: 'por lado', rest: '60 s', restSec: 60, note: 'Es el movimiento del puente (upa).', short: true },
          { id: 'E', name: 'Paseo del granjero con mancuernas pesadas', sets: 3, reps: '40 s', rest: '60 s', restSec: 60, note: 'Agarre y core para el clinch.' },
          { id: 'F', name: 'Plancha frontal', sets: 3, reps: '40 s', rest: '45 s', restSec: 45, note: 'Costillas abajo, glúteos apretados.' }
        ]
      }
    },
    cShort: 'C corta (40 min): peso muerto, zancada y puente a una pierna, 3 series de cada uno.',
    cException: 'C a RIR 3 y sin saltos, porque mañana hay clase.',
    pairNote: 'Par pesado + explosivo: haz el pesado, descansa lo indicado y haz el explosivo.',
    progress: 'Cuando completes todas las series en el tope del rango con el RIR indicado, sube 2,5 kg en tren superior o 5 kg en tren inferior. Si tus discos no permiten ese salto, sube repeticiones o baja en 3 s.',
    rirTip: 'RIR = repeticiones en reserva. RIR 2 = terminas la serie sintiendo que podrías hacer 2 repeticiones más.',
    timing: {
      tarde: 'En la tarde, al menos 6 h después de la clase.',
      manana: 'En la mañana; la clase es de noche.'
    },

    /* ---------- Otras sesiones del planificador ---------- */
    other: {
      INT: { title: 'Intervalos fuertes', sub: '35–40 min: calentamiento, bloques de trabajo con 3 min de recuperación activa y vuelta a la calma.' },
      AER: { title: 'Aeróbico fácil', sub: '35–40 min en zona fácil: hablas en frases completas. Después, la movilidad activa.' },
      MOV: { title: 'Movilidad activa', sub: '20 min de fuerza en los rangos extremos.' },
      MMA: { title: 'Clase de MMA', sub: 'Calentamiento antes de la clase y enfriamiento después. El grappling y el suelo, sobre el tatami.' },
      REST: { title: 'Descanso total', sub: 'Sin MMA ni pesas. Si quieres, la movilidad base.' },
      FREE: { title: 'Día libre', sub: 'Sin sesión asignada. Movilidad base opcional.' }
    },

    /* ---------- Pie ---------- */
    foot: {
      defaultStage: 3,
      intro: 'Tras un golpe fuerte, el plan se adapta a cómo responde tu pie, no al calendario. Mientras no tengas diagnóstico, usa 3/10 de dolor como tope.',
      stages: {
        1: { name: 'Etapa 1', title: 'Proteger', when: 'Dolor al caminar de más de 3/10, cojera o hinchazón.',
             yes: 'Pesas de tren superior, core, movilidad de cadera, caminata corta; MMA solo con técnica de manos y movimiento sin apoyar fuerte.',
             no: 'Saltos, carrera, patadas con la pierna golpeada, sparring.',
             up: { sessions: 3, maxPain: 3 } },
        2: { name: 'Etapa 2', title: 'Carga sin impacto', when: 'Caminas 30 min sin pasar de 3/10 y haces 10 elevaciones de talón a una pierna.',
             yes: 'Pesas completas sin saltos, caminata rápida, intervalos de golpes al saco de pie sin patadas, MMA con técnica y grappling suave.',
             no: 'Saltos grandes, carrera, patadas fuertes.',
             up: { sessions: 2, maxPain: 3 } },
        3: { name: 'Etapa 3', title: 'Impacto suave', when: '2 días seguidos sin pasar de 3/10 en la etapa 2 y 10 saltitos suaves sin dolor.',
             yes: 'Trote suave de 10 min, saltos bajos, patadas ligeras al saco, sparring ligero.',
             no: 'Intervalos de carrera, patadas a máxima potencia.',
             up: { sessions: 3, maxPain: 2 } },
        4: { name: 'Etapa 4', title: 'Plan completo', when: '3 sesiones en la etapa 3 con dolor de 2/10 o menos y nada al día siguiente.',
             yes: 'Plan completo.', no: 'Nada.' }
      },
      /* Cambios en los ejercicios por etapa. null = el ejercicio del plan. */
      swaps: {
        1: { pushup: 'Flexiones normales, bajando en 3 s', pushupNote: 'Baja en 3 s, sube controlado.', jump: 'Swing con mancuerna', jumpReps: '8', jumpNote: 'Empuja con la cadera, espalda neutra.',
             bulgarian: 'Sentadilla goblet con mancuerna, sin pie en la banca', bulgarianSuffix: '',
             lunge: 'Peso muerto rumano a dos piernas', lungeSuffix: '', lungeNote: 'Baja hasta sentir el estiramiento en los isquios.', calf: 'Gemelos a dos piernas' },
        2: { pushup: 'Flexiones normales, bajando en 3 s', pushupNote: 'Baja en 3 s, sube controlado.', jump: 'Swing con mancuerna', jumpReps: '8', jumpNote: 'Empuja con la cadera, espalda neutra.',
             bulgarian: 'Sentadilla goblet con mancuerna, sin pie en la banca', bulgarianSuffix: '',
             lunge: 'Peso muerto rumano a dos piernas', lungeSuffix: '', lungeNote: 'Baja hasta sentir el estiramiento en los isquios.', calf: 'Gemelos a dos piernas' },
        3: { jump: 'Salto vertical suave' },
        4: {}
      },
      swapTable: {
        head: ['Ejercicio del plan', 'Etapas 1 y 2', 'Etapas 3 y 4'],
        rows: [
          ['Flexiones pliométricas (A2 de pesas A)', 'Flexiones normales, bajando en 3 s', 'Flexiones pliométricas'],
          ['Salto vertical (A2 de pesas C)', 'Swing con mancuerna, 4 × 8', 'Salto vertical suave, luego completo'],
          ['Sentadilla búlgara', 'Sentadilla goblet con mancuerna, sin pie en la banca', 'Búlgara'],
          ['Zancada caminando', 'Peso muerto rumano a dos piernas', 'Zancada'],
          ['Gemelos a una pierna', 'Gemelos a dos piernas', 'A una pierna'],
          ['Carrera o cuerda en intervalos', 'Golpes al saco de pie, sin patadas', 'Trote suave, luego cuerda y carrera']
        ]
      },
      test: {
        title: 'Prueba del pie y la pierna (5 min)',
        intro: 'Hazla antes de la clase, sobre suelo firme. Si hay hinchazón, dolor puntual sobre un hueso o no puedes apoyar, ve primero al médico.',
        questions: [
          { q: 'Camina 5 min a ritmo normal. ¿Fue sin cojera y con dolor de 3/10 o menos?', no: 1 },
          { q: 'Haz 10 elevaciones de talón con las dos piernas y 10 con la pierna golpeada. ¿Sin dolor fuerte?', no: 1 },
          { q: 'Haz 10 saltitos suaves en el sitio. ¿Sin dolor?', no: 2, yes: 3 }
        ]
      },
      upRule: 'Sube de etapa tras 2–3 sesiones sin que el dolor pase de 3/10 ni amanezca peor. Para pasar a la etapa 4: 3 sesiones en la etapa 3 con dolor de 2/10 o menos y nada al día siguiente.',
      downRule: 'Si el dolor pasa de 3/10 o amanece peor, baja una etapa.',
      mornings: [ { id: 'mejor', label: 'Mejor' }, { id: 'igual', label: 'Igual' }, { id: 'peor', label: 'Peor' } ],
      kicks: {
        title: 'Si te frena el miedo: escalera de patadas',
        intro: 'Dedica 2–3 sesiones a cada paso. Si el dolor aparece solo al chocar con algo duro y se va en minutos, es esperable; si queda un punto doloroso sobre el hueso o amanece peor, hazlo evaluar. No patees objetos duros: acondiciona la espinilla solo con el saco.',
        steps: ['Patada al aire a media fuerza', 'Al saco pesado, con la espinilla, al 50%', 'Al saco al 75%', 'Al saco a potencia']
      },
      doctor: [
        'No puedes apoyar el pie o caminas cojeando.',
        'La hinchazón o el morado crece.',
        'Dolor puntual sobre un hueso.',
        'El dolor te despierta de noche.',
        'Sientes adormecimiento.',
        'Llevas más de 2 semanas sin mejorar.'
      ]
    },

    /* ---------- Cuello ---------- */
    neck: {
      intro: 'Un cuello fuerte ayuda a resistir golpes, derribos y estrangulaciones. Que reduzca las conmociones aún no está probado: entrénalo como complemento, no como escudo. 5–8 min al final de las pesas A, B y C, y una serie rápida de isométricos antes de la clase.',
      stages: {
        A: { name: 'Etapa A', from: '2026-12-17', to: '2027-01-13', title: 'Isométricos con las manos',
             effort: [{ until: '2026-12-30', text: 'Las 2 primeras semanas, a la mitad de tu esfuerzo.' }, { text: 'Ahora a 70–80% de tu esfuerzo.' }],
             rows: [
               { name: 'Isométrico de frente (flexión)', dose: '2 × 8 s', sets: 2, seconds: 8, how: 'Palma en la frente; empuja con el cuello sin que la cabeza se mueva.' },
               { name: 'Isométrico de nuca (extensión)', dose: '2 × 8 s', sets: 2, seconds: 8, how: 'Manos entrelazadas atrás de la cabeza; empuja hacia atrás.' },
               { name: 'Isométrico lateral', dose: '2 × 8 s por lado', sets: 2, seconds: 8, sides: true, how: 'Palma sobre la oreja; empuja hacia el lado, a cada lado.' },
               { name: 'Retracción de mentón', dose: '2 × 10, mantén 3 s', sets: 2, reps: 10, how: 'Lleva el mentón hacia atrás, como haciendo doble mentón, y mantén 3 s.' },
               { name: 'Encogimientos de hombros con mancuernas', dose: '3 × 12', sets: 3, reps: 12, how: 'Sube los hombros hacia las orejas y haz pausa 1 s arriba.' }
             ] },
        B: { name: 'Etapa B', from: '2027-01-14', to: '2027-03-14', title: 'Dinámicos con carga ligera',
             rows: [
               { name: 'Flexión de cuello boca arriba', dose: '2 × 12', sets: 2, reps: 12, how: 'Acostado en la banca con la cabeza fuera del borde; disco de 2,5 kg sobre la frente, sujeto con una mano; baja y sube lento, sin ir al límite.' },
               { name: 'Extensión de cuello boca abajo', dose: '2 × 12', sets: 2, reps: 12, how: 'Igual, boca abajo, con el disco sobre la nuca sujeto con una mano.' },
               { name: 'Flexión lateral de cuello', dose: '2 × 10 por lado', sets: 2, reps: 10, sides: true, how: 'Acostado de lado en la banca; disco sobre la sien, sujeto con una mano.' },
               { name: 'Isométricos en 4 direcciones', dose: '2 × 8 s por dirección, a 70–80%', sets: 2, seconds: 8, dirs: ['de frente', 'de nuca', 'lado izquierdo', 'lado derecho'], how: 'Igual que en la etapa A: la mano empuja y el cuello no deja que la cabeza se mueva.' },
               { name: 'Puente de cuello parcial sobre el tatami', dose: '2 × 10–15 s', sets: 2, seconds: 12, how: 'Boca arriba con los pies y la cabeza apoyados, manos en el pecho; sube un poco la cadera y sostén sin mover la cabeza.' }
             ] }
      },
      preClass: 'Antes de la clase: una serie rápida de isométricos de cuello (8 s de frente, de nuca y a cada lado).',
      safety: [
        'Sin dolor, mareo, hormigueo en los brazos ni dolor de cabeza: si aparece, para.',
        'Sube la carga cada 1–2 semanas, nunca con sacudidas ni rebotes.',
        'Nada de rotación con peso ni de puente de cuello completo cargado.',
        'Si tuviste un golpe fuerte en la cabeza o el cuello hace poco, o tienes dolor cervical, ve al médico antes de empezar.'
      ]
    },

    /* ---------- Movilidad ---------- */
    mobility: {
      periods: [
        { id: 1, label: 'Hasta el 17 ene', to: '2027-01-17', text: 'Rutina base; contraer-relajar (PNF) solo en isquiotibiales.' },
        { id: 2, label: '18 ene – 7 feb', to: '2027-02-07', text: 'PNF también en flexores de cadera y aductores; 3 series en los 3 estiramientos que más te limiten.' },
        { id: 3, label: '8 feb – 14 mar', to: '2027-03-14', text: 'Sentadilla profunda con carga y elevaciones de pierna con pausa de 5 s arriba.' }
      ],
      routines: [
        { id: 'base', title: 'Rutina diaria base', when: '10–12 min, después de entrenar o antes de dormir. En los días de clase haz la mitad (una serie de cada uno) al terminar.',
          items: [
            { name: 'Estocada baja con la rodilla en el suelo', sets: 2, seconds: 45, sides: true, use: 'Patadas altas, guardia, postura',
              byPeriod: { 2: 'Añade PNF: empuja 5 s contra el suelo, relaja y baja más.', 3: 'Añade PNF: empuja 5 s contra el suelo, relaja y baja más.' },
              how: 'Rodilla de atrás sobre una toalla, pie de adelante apoyado; aprieta el glúteo de la pierna de atrás y empuja la cadera hacia adelante sin arquear la espalda baja. Para más estiramiento, apoya el pie de atrás contra una pared.' },
            { name: 'Rana o mariposa sentado', sets: 2, seconds: 60, use: 'Guardia abierta, patadas laterales',
              byPeriod: { 2: 'Añade PNF: aprieta 5 s las rodillas hacia arriba, relaja y deja caer más.', 3: 'Añade PNF: aprieta 5 s las rodillas hacia arriba, relaja y deja caer más.' },
              how: 'Sentado con las plantas juntas (mariposa) o con las rodillas abiertas y la cadera atrás (rana); deja caer las rodillas con la espalda larga, sin empujarlas con las manos.' },
            { name: 'Pierna estirada en el suelo con toalla (PNF)', sets: 2, seconds: 45, sides: true, use: 'Patadas altas, sprawl',
              how: 'Acostado, toalla en la planta del pie, sube la pierna estirada hasta sentir tensión; empuja 5 s contra la toalla a la mitad de tu fuerza, relaja y baja más. Repite 3 veces.' },
            { name: 'Postura de paloma', sets: 2, seconds: 45, sides: true, use: 'Rotación de cadera, guardia',
              how: 'Pierna de adelante doblada con el pie cerca de la cadera contraria, pierna de atrás estirada y cadera cuadrada; baja el pecho solo si la rodilla no duele.' },
            { name: 'Rotación en cuadrupedia (libro abierto)', sets: 2, reps: 8, sides: true, use: 'Rotación en golpes y escapes',
              how: 'De lado, rodillas dobladas y brazos juntos al frente; abre el brazo de arriba hacia atrás siguiendo la mano con la mirada, sin despegar las rodillas.' },
            { name: 'Estiramiento en marco de puerta', sets: 2, seconds: 45, use: 'Compensa el press y la guardia cerrada',
              how: 'Antebrazos en el marco a la altura del hombro. Da un paso adelante hasta notar el pecho, sin encoger los hombros.' }
          ] },
        { id: 'activa', title: 'Movilidad activa', when: '2 veces por semana, 20 min. Fuerza en los rangos extremos: da soltura en las patadas y el suelo. Haz una después del aeróbico fácil.',
          items: [
            { name: 'Sentadilla profunda con mancuerna al pecho, pausa abajo', sets: 3, seconds: 30, byPeriod: { 3: 'Con más carga.' },
              how: 'Talones en el suelo, codos empujando las rodillas hacia fuera.' },
            { name: 'Transiciones 90/90 de cadera', sets: 2, reps: 8, sides: true,
              how: 'Sentado con las dos rodillas a 90°; gira las rodillas al otro lado sin usar las manos si puedes.' },
            { name: 'Sentadilla cossack', sets: 2, reps: 8, sides: true,
              how: 'Piernas bien separadas; baja sobre una pierna con la otra estirada y el talón apoyado, con la punta del pie hacia arriba.' },
            { name: 'Elevación de pierna recta de pie, sin impulso', sets: 2, reps: 8, sides: true, byPeriod: { 3: 'Pausa de 5 s arriba.' },
              how: 'Sin impulso, sube la pierna estirada lo más alto que puedas con control y mantén 3 s.' },
            { name: 'Patada lateral lenta al aire', sets: 2, reps: 6, sides: true,
              how: 'Sube la patada lateral despacio y mantén 3 s en el punto más alto.' },
            { name: 'Círculos lentos de hombro con el brazo estirado', sets: 2, reps: 5, sides: true,
              how: 'Rango máximo sin arquear la espalda.' }
          ] },
        { id: 'antes', title: 'Calentamiento antes de la clase', when: '6 min. Antes de la clase no hagas holds largos: estira menos de 60 s por músculo.',
          items: [
            { name: 'Marcha con rodillas altas y talones al glúteo', sets: 2, seconds: 20, how: 'Sube la temperatura.' },
            { name: 'Balanceo de pierna al frente, agarrado a la pared', sets: 1, reps: 10, sides: true, how: 'Cadera lista para las patadas.' },
            { name: 'Balanceo de pierna al lado, agarrado a la pared', sets: 1, reps: 10, sides: true, how: 'Cadera lista para las patadas.' },
            { name: 'Sentadilla cossack dinámica', sets: 1, reps: 8, sides: true, how: 'Aductores y tobillo.' },
            { name: 'Rotación torácica en cuadrupedia', sets: 1, reps: 8, sides: true, how: 'Golpes y escapes.' },
            { name: 'Círculos de hombro y de cuello suaves', sets: 1, reps: 10, how: '10 de cada uno: articulaciones listas.' },
            { name: 'Sombra con patadas y desplazamientos a ritmo suave', sets: 1, seconds: 120, how: 'Pasa de la movilidad a la técnica.' }
          ] },
        { id: 'despues', title: 'Enfriamiento después de la clase', when: '6–8 min: la mitad de la rutina base con holds de 45–60 s y 1 min de respiración lenta.',
          items: [
            { name: 'Estocada baja con la rodilla en el suelo', sets: 1, seconds: 45, sides: true, how: 'Aprieta el glúteo de la pierna de atrás y empuja la cadera hacia adelante.' },
            { name: 'Rana o mariposa sentado', sets: 1, seconds: 60, how: 'Deja caer las rodillas con la espalda larga.' },
            { name: 'Pierna estirada en el suelo con toalla', sets: 1, seconds: 45, sides: true, how: 'Empuja 5 s contra la toalla, relaja y baja más.' },
            { name: 'Postura de paloma', sets: 1, seconds: 45, sides: true, how: 'Cadera cuadrada; baja el pecho solo si la rodilla no duele.' },
            { name: 'Rotación en cuadrupedia (libro abierto)', sets: 1, reps: 8, sides: true, how: 'Abre el brazo de arriba siguiendo la mano con la mirada.' },
            { name: 'Estiramiento en marco de puerta', sets: 1, seconds: 45, how: 'Paso adelante hasta notar el pecho.' },
            { name: 'Respiración lenta', sets: 1, seconds: 60, how: 'Inhala por la nariz y suelta el aire despacio.' }
          ] },
        { id: 'pie', title: 'Pie y tobillo', when: 'Cada día, 3 min.',
          items: [
            { name: 'Círculos de tobillo', sets: 2, reps: 10, sides: true, how: 'Círculos amplios y lentos en los dos sentidos.' },
            { name: 'Elevaciones de talón lentas', sets: 2, reps: 15, how: 'Sube en 1 s y baja en 3 s.' },
            { name: 'Equilibrio a una pierna', sets: 3, seconds: 30, sides: true, how: 'Rodilla un poco flexionada; mirada al frente.' },
            { name: 'Rodilla a la pared (tobillo)', sets: 2, reps: 10, sides: true, how: 'Pie a 10 cm de la pared; lleva la rodilla a tocarla sin despegar el talón y aleja el pie poco a poco.' }
          ] },
        { id: 'cuello', title: 'Movilidad de cuello', when: 'Cada día, 2 min.',
          items: [
            { name: 'Inclinación lateral con la mano ayudando suave', sets: 2, seconds: 30, sides: true, how: 'Lleva la oreja hacia el hombro y deja que la mano ayude, sin tirar.' },
            { name: 'Rotaciones lentas', sets: 1, reps: 10, sides: true, how: 'Gira la cabeza despacio hasta donde llegue sin dolor.' }
          ] }
      ],
      rules: [
        'Ganas más rango con 10 minutos casi todos los días que con una sesión larga a la semana.',
        'Antes de entrenar, estira menos de 60 s por músculo: no resta fuerza. Los holds de 60 s o más, después de entrenar o por la noche.',
        'No abandones la rutina en las semanas de descarga: si dejas de estirar, el rango baja.',
        'Las pesas también cuentan: la sentadilla profunda, la búlgara y el peso muerto rumano suman a tu flexibilidad.',
        'Mide la altura de tu patada y la distancia del split lateral cada 3 semanas. Si no mejoran en 3 semanas, sube a 3 series o suma una sesión de movilidad activa.'
      ]
    },

    /* ---------- Cardio ---------- */
    cardio: {
      intro: 'Una sesión fuerte y una fácil por semana bastan; el resto de la intensidad ya la pone la clase de MMA.',
      warmDetail: 'Trote suave o cuerda y 3 aceleraciones de 20 s.',
      coolDetail: 'Caminando.',
      recDetail: 'Recuperación activa, esfuerzo 4–5 de 10.',
      modalityByFoot: {
        1: 'Golpes al saco de pie, sin patadas', 2: 'Golpes al saco de pie, sin patadas',
        3: 'Cuerda o golpes al saco (sin intervalos de carrera todavía)', 4: 'Carrera (cuesta si hay) o cuerda'
      },
      bagRounds: 'Rounds al saco a ritmo de pelea sostenido',
      hardRounds: 'Si esa semana ya tuviste 3 rounds muy duros en clase, baja a 3 × 4 min.',
      freeWeek: 'Semana de pruebas: los intervalos son libres. Si los haces, que sean suaves.',
      zones: { head: ['Zona', 'Cómo se siente', '% FC máxima', 'Uso'],
        rows: [
          ['Fácil', 'Hablas en frases completas', '60–75%', 'Aeróbico fácil'],
          ['Fuerte', 'Solo dices palabras sueltas (esfuerzo 8–9 de 10)', '90–95%', 'Los bloques de trabajo'],
          ['Recuperación', 'Respiras controlado (esfuerzo 4–5 de 10)', '60–70%', 'Entre bloques']
        ],
        note: 'Si no conoces tu FC máxima, usa el pulso más alto que alcances al final del test de 2 km; la fórmula 220 − edad puede fallar por 10 latidos o más. Sin reloj, guíate por el esfuerzo.' },
      easyByFoot: { 1: 'Caminata rápida', 2: 'Caminata rápida', 3: 'Trote suave, cuerda o bicicleta', 4: 'Trote suave, cuerda o bicicleta' },
      easy: { title: 'Aeróbico fácil (35–40 min)',
        text: 'Trote suave, cuerda o bicicleta en zona fácil; con el pie en etapa 1 o 2, caminata rápida. Alternativa: 8 rounds de 4 min de manoplas ligeras, de técnica y a ritmo conversacional, con alguien que solo sostenga las manoplas: nada de sparring. Después, haz la movilidad activa.' }
    },

    /* ---------- Comida ---------- */
    food: {
      protein: [2.0, 2.4], fat: [0.8, 1.0], carbsMin: 4,
      maintenance: 2950, deficit: [200, 300],
      maintenanceWeeks: [4, 8, 11],
      step: 150,
      countFrom: '2026-12-28',
      intro: 'Lo que más pesa es la proteína alta y un déficit pequeño: así bajas grasa sin frenar el músculo ni el rendimiento. Ritmo esperado: −0,1 a −0,3 kg por semana.',
      maintenanceNote: 'Tu mantenimiento real aún no se conoce: el plan parte de ~2.950 kcal (suele estar entre 2.700 y 3.000) y lo corriges con tu peso.',
      rules: { items: [
        { id: 'fast', text: 'Si pierdes más de 0,5 kg por semana 2 semanas seguidas: sube 150 kcal, en carbohidratos.', delta: 150 },
        { id: 'stall', text: 'Si tu promedio semanal no se mueve en 2–3 semanas (cuenta desde el 30 dic) o sube más de 0,2 kg en 2 semanas: baja 150 kcal.', delta: -150 },
        { id: 'strength', text: 'Si tu fuerza baja 2 sesiones seguidas: sube 150–200 kcal y revisa el sueño.', delta: 150 }
      ] },
      dayPlan: { title: 'Día tipo con lo que hay en casa (~2.700 kcal, ~160 g de proteína)', meals: [
        ['7:45', 'Desayuno', '3 huevos, 2 panes, 1 plátano, café', '550 kcal, 25 g'],
        ['11:00', 'Después de pesas', 'Yogur natural o griego, 40 g de avena y 1 fruta', '300 kcal, 20 g'],
        ['13:00', 'Almuerzo', '170 g de pollo, carne o pescado, 2 tazas de arroz, menestra o verduras y ensalada', '800 kcal, 45 g'],
        ['17:00', 'Antes de clase', 'Sándwich de pollo (2 panes, 100 g) y 1 fruta', '400 kcal, 30 g'],
        ['22:00', 'Cena', '150 g de pescado o carne, 1,5 tazas de arroz o papa, ensalada y 2 huevos', '650 kcal, 40 g']
      ], note: 'Reparte la proteína en 4–5 comidas y no dependas solo de los huevos. Los días de clase por la mañana, adelanta el desayuno a las 6:30 y deja el almuerzo como comida fuerte.' },
      supplements: { items: [
        ['Creatina monohidrato', '3–5 g al día, todos los días, sin fase de carga.'],
        ['Café', 'Antes de pesas o intervalos; no después de las 4 pm, porque quita sueño.'],
        ['Agua', '3–3,5 L al día y más en días de clase; la orina clara es tu guía.']
      ] },
      notes: { items: [
        ['Navidad y Año Nuevo', 'Si comes más esos días, vuelve al plan en la siguiente comida, sin compensar.'],
        ['Reinicio', 'Tras semanas sin cuidar la comida, tu peso puede estar más arriba. El peso del jueves 17 en ayunas es tu punto de partida y el promedio del 17 al 23 dic es tu base; no recortes comida por una subida en los primeros días.'],
        ['Descargas', 'En las semanas de descarga come a mantenimiento.']
      ] },
      carbsReminder: 'Come carbohidratos 1–2 h antes de la clase o los intervalos; no bajes de 4–5 g por kg al día.'
    },

    /* ---------- Sueño, progreso, recuperación ---------- */
    sleep: { hours: '7,5–8 h', text: 'Dormir 7,5–8 h y una siesta corta puede rendirte más que sumar una sesión de entrenamiento.', bedtimeDefault: '23:30',
      schedule: [
        ['7:30', 'Levantarte'],
        ['14:30', 'Siesta de 20–30 min (alarma puesta)'],
        ['20:00–21:30', 'Clase de MMA'],
        ['22:00', 'Ducha y cena'],
        ['23:30', 'Cama, sin pantallas los últimos 20–30 min']
      ] },
    tests: {
      cardio: { title: 'Test de 2 km', text: 'Corre 2 km lo más rápido que puedas; anota el tiempo y el pulso 1 min después de terminar. Esperado: menos tiempo y un pulso que cae más rápido.',
        fields: [ { id: 'tiempo', label: 'Tiempo', unit: 'min:s', mode: 'text' }, { id: 'pulso', label: 'Pulso 1 min después', unit: 'lpm', mode: 'numeric' } ] },
      mobility: { title: 'Prueba de movilidad', fields: [
        { id: 'frontal', label: 'Patada frontal al aire (altura)', unit: 'cm' },
        { id: 'lateral', label: 'Patada lateral al aire (altura)', unit: 'cm' },
        { id: 'split', label: 'Split lateral (distancia entre pies)', unit: 'cm' },
        { id: 'sentadilla', label: 'Sentadilla profunda con talones en el suelo', unit: 'sí/no' }
      ] }
    },
    lifts: [
      { id: 'banca', name: 'Press banca', step: 2.5, session: 'A', row: 'A1' },
      { id: 'muerto', name: 'Peso muerto', step: 5, session: 'C', row: 'A1' },
      { id: 'dominadas', name: 'Dominadas', step: 2.5, session: 'A', row: 'B1' }
    ],
    measures: [
      'Peso: en ayunas, después del baño, mismo lugar; usa el promedio semanal.',
      'Cintura: cinta a la altura del ombligo, de pie, sin meter el abdomen; promedia 3 medidas. Cada 2 semanas.',
      'Fuerza: press banca y peso muerto de 5 reps y dominadas máximas; anota carga y reps.'
    ],
    photos: 'Toca hacerte fotos de progreso: frente, lado y espalda, misma luz y pose. La app no las guarda: quedan en tu galería.',

    recovery: {
      signals: [
        'Fuerza estancada o a la baja 2 sesiones seguidas.',
        'Pulso en reposo 5 o más latidos sobre lo normal 3 mañanas seguidas.',
        'Sueño malo 3 noches seguidas o desgana constante para entrenar.',
        'Dolor articular que no cede.',
        'Peso bajando más de 0,5 kg por semana.'
      ],
      deload: 'Hacer descarga esta semana',
      deloadText: 'La semana se vuelve descarga: la mitad de las series con la misma carga, un intervalo menos y calorías a mantenimiento.',
      doctor: [
        'Mareos al levantarte o desmayo.',
        'Dolor en el pecho o latidos raros.',
        'Dolor de cabeza y niebla mental tras golpes en la cabeza.',
        'Mareo, hormigueo en los brazos o dolor de cabeza al trabajar el cuello.',
        'Las señales del pie de la pestaña Pie.'
      ]
    },

    /* ---------- Fuentes (las de plan.md) ---------- */
    sources: [
      { group: 'Cardio', items: [
        ['Vasconcelos 2020: HIIT en deportes de combate (JSCR)', 'https://pubmed.ncbi.nlm.nih.gov/31904713/'],
        ['Yue 2025: HIIT en deportes de combate olímpicos (Frontiers in Physiology)', 'https://www.frontiersin.org/articles/10.3389/fphys.2025.1576676/full'],
        ['Ma 2023: HIIT y VO2max en atletas de élite (Heliyon)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10279791/'],
        ['Oliveira 2024: entrenamiento polarizado vs. otros (Sports Medicine)', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11329428/'],
        ['Helgerud 2007: intervalos aeróbicos de alta intensidad (MSSE)', 'https://pubmed.ncbi.nlm.nih.gov/17414804/'],
        ['Seiler 2013: intensidad y duración total del trabajo en intervalos', 'https://pubmed.ncbi.nlm.nih.gov/21812820/']
      ] },
      { group: 'Pesas y composición corporal', items: [
        ['Refalo 2025: proteína y masa magra en déficit', 'https://scholars.duke.edu/publication/1665427'],
        ['Ensayo 2026: recomposición con proteína alta', 'https://link.springer.com/article/10.1007/s00421-026-06209-6'],
        ['Revisión de recomposición corporal en adultos', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC13757920/'],
        ['Murphy y Koehler: déficit energético y masa magra', 'https://portal.fis.tum.de/en/publications/energy-deficiency-impairs-resistance-training-gains-in-lean-mass-/'],
        ['Volumen de pesas durante restricción calórica (2022)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9012799'],
        ['Garthe 2011: ritmo de pérdida de peso en atletas', 'https://duo.uio.no/handle/10852/28711'],
        ['INSEP: reducción de masa grasa en deportistas', 'https://books.openedition.org/insep/1964'],
        ['Meta-análisis de dosis-respuesta de volumen 2025 (resumen)', 'https://www.setforset.com/blogs/news/how-many-sets-to-build-muscle'],
        ['Refalo 2023: proximidad al fallo e hipertrofia', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9935748/'],
        ['Wolf 2025: parciales en rango largo vs. rango completo', 'https://peerj.com/articles/18904'],
        ['Eddens 2018: orden de fuerza y resistencia', 'https://link.springer.com/article/10.1007/s40279-017-0784-1'],
        ['Thapa 2024: entrenamiento complejo-contraste', 'https://researchonline.jcu.edu.au/85251/']
      ] },
      { group: 'Movilidad', items: [
        ['Dosis de estiramiento estático (Sports Medicine 2025)', 'https://pubmed.ncbi.nlm.nih.gov/39614059/'],
        ['Estiramiento y rango de movimiento: tipo y duración (2018)', 'https://pubmed.ncbi.nlm.nih.gov/29506306/'],
        ['Efectos crónicos del estiramiento en el rango de movimiento (2024)', 'https://pubmed.ncbi.nlm.nih.gov/37301370/'],
        ['Pérdida de rango tras dejar de estirar (2025)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12638565'],
        ['Kay y Blazevich 2012: estiramiento estático agudo', 'https://pure.northampton.ac.uk/en/publications/9dad3ad2-7459-44ac-bfc8-4c5e7c33292e']
      ] },
      { group: 'Sueño', items: [
        ['Cunha 2023: intervenciones de sueño en atletas', 'https://link.springer.com/article/10.1186/s40798-023-00599-z'],
        ['Meta-análisis 2022: pérdida de sueño y rendimiento físico', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9584849/'],
        ['Revisión 2024: sueño en atletas', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11779686/']
      ] },
      { group: 'Lesión y reentrenamiento', items: [
        ['Guía de retorno al running: modelo de monitoreo del dolor', 'https://runnersconnect.net/returning-from-running-injury/'],
        ['Sistema de semáforo para volver a correr (irunfar)', 'https://www.irunfar.com/joes-stoplight-system-for-optimal-post-injury-return-to-running'],
        ['Qué dolor es aceptable al entrenar (Well+Good)', 'https://wellandgood.com/?p=862003'],
        ['Pérdida y recuperación de fuerza y potencia tras un parón (Sports Medicine 2013)', 'https://pubmed.ncbi.nlm.nih.gov/23529287/'],
        ['Parón y reentrenamiento en entrenamiento de pesas (ensayo 2024)', 'https://pubmed.ncbi.nlm.nih.gov/39364857/'],
        ['Detraining: parón corto (Mujika y Padilla 2000)', 'https://pubmed.ncbi.nlm.nih.gov/10966148/']
      ] },
      { group: 'Cuello y movilidad', items: [
        ['Meta-análisis BJSM 2024: ejercicio y fuerza del cuello', 'https://lup.lub.lu.se/record/9813f4df-cf28-40a0-9f39-c2dcfe08fdf1'],
        ['Daly 2021: protocolos de fuerza de cuello en deportes de colisión', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7838928/'],
        ['Silverman: tamaño y fuerza del cuello y conmoción', 'https://pure.psu.edu/en/publications/risk-reduction-of-concussion-in-athletes-do-neck-size-or-neck-str/'],
        ['Programa de isométricos de cuello de 5 semanas', 'https://www.sportsinjurybulletin.com/diagnose--treat/brace-yourself--neck-strength-in-combat-sport'],
        ['Ensayo de fuerza de cuello de 6 semanas en rugby (Lincoln)', 'https://researcharchive.lincoln.ac.nz/server/api/core/bitstreams/7d48efb0-e39c-41ca-83a1-280012d5bfdc/content'],
        ['Entrenamiento de resistencia y rango de movimiento (Sports Medicine 2023)', 'https://pubmed.ncbi.nlm.nih.gov/36622555/'],
        ['Fuerza vs. estiramiento para el rango de movimiento (Healthcare 2021)', 'https://pubmed.ncbi.nlm.nih.gov/33917036/']
      ] }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = PLAN;
  else root.PLAN = PLAN;
})(this);
