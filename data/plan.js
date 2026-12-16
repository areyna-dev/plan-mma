/* Contenido del plan "Plan de Recomposición y Cardio de Élite (16 dic – 14 mar)".
 *
 * Fuentes:
 *  - actualizar-app-mma-v2.md: fechas, fases, reglas del planificador, comida, cardio, pie, cuello y pantallas.
 *  - v1 (plan-app-mma3.md): ejercicios, calentamientos, movilidad y fuentes reutilizados.
 *  - Todo lo marcado con `prov: true` es provisional: falta plan.md y hay que revisarlo cuando llegue.
 *    Ver DECISIONES.md.
 *
 * Este archivo solo tiene datos. La lógica está en logic.js.
 */
(function (root) {
  'use strict';

  const PLAN = {
    meta: {
      title: 'Plan de Recomposición y Cardio de Élite',
      range: '16 dic – 14 mar',
      tz: 'America/Lima',
      start: '2026-12-16',
      end: '2027-03-14',
      week1: '2026-12-28'
    },

    provisional: {
      title: 'Contenido provisional',
      text: 'Falta plan.md. Lo marcado como provisional se tomó de la v1 o se dedujo de las instrucciones. Revísalo con tu plan.'
    },

    /* ---------- Fases (sección 5) ---------- */
    phases: [
      { id: 'R', label: 'Reentrada', from: '2026-12-16', to: '2026-12-27', weeks: [0, 0],
        change: '3 series por ejercicio, RIR 3; intervalos 3 × 4 min solo en etapa del pie 3 o 4.',
        sets: 'three', rir: 'RIR 3', kcal: 'deficit' },
      { id: 'W1', label: 'Semanas 1–3', name: 'Base', from: '2026-12-28', to: '2027-01-17', weeks: [1, 3],
        change: 'Series completas, RIR 2–3; intervalos 4 × 4 min.',
        sets: 'full', rir: 'RIR 2–3', kcal: 'deficit' },
      { id: 'W4', label: 'Semana 4', name: 'Descarga', from: '2027-01-18', to: '2027-01-24', weeks: [4, 4],
        change: 'Descarga: la mitad de las series, misma carga; intervalos 3 × 4 min; calorías a mantenimiento.',
        sets: 'half', rir: 'misma carga', kcal: 'maintenance', deload: true },
      { id: 'W5', label: 'Semanas 5–6', name: 'Carga', from: '2027-01-25', to: '2027-02-07', weeks: [5, 6],
        change: '+1 serie en el ejercicio principal, RIR 1–2; intervalos 4 × 5 min (sem. 5) y 4 × 6 min (sem. 6).',
        sets: 'mainPlus1', rir: 'RIR 1–2', kcal: 'deficit' },
      { id: 'W7', label: 'Semana 7', name: 'Contraste', from: '2027-02-08', to: '2027-02-14', weeks: [7, 7],
        change: 'Pares pesado + explosivo; intervalos 4 × 6 min.',
        sets: 'full', rir: 'RIR 2', pairs: true, kcal: 'deficit' },
      { id: 'W8', label: 'Semana 8', name: 'Descarga', from: '2027-02-15', to: '2027-02-21', weeks: [8, 8],
        change: 'Descarga, igual que la semana 4.',
        sets: 'half', rir: 'misma carga', kcal: 'maintenance', deload: true },
      { id: 'W9', label: 'Semanas 9–10', name: 'Potencia', from: '2027-02-22', to: '2027-03-07', weeks: [9, 10],
        change: 'Principal 5 × 3, RIR 2, y saltos si el pie lo permite; intervalos 4 × 4 min en saco a ritmo de pelea.',
        sets: 'power', rir: 'RIR 2', kcal: 'deficit' },
      { id: 'W11', label: 'Semana 11', name: 'Ligera y pruebas', from: '2027-03-08', to: '2027-03-14', weeks: [11, 11],
        change: 'Ligera; pruebas finales el sábado 13 de marzo; calorías a mantenimiento.',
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
      11: { n: 3, min: 4 },
      deload: { n: 3, min: 4 }
    },
    intervalShape: { warm: 10, rec: 3, cool: 5 },

    milestones: [
      { date: '2026-12-16', label: 'Prueba del pie' },
      { date: '2026-12-17', label: 'Pruebas base de cardio y movilidad' },
      { date: '2026-12-31', label: 'Inicio de 5–6 clases fijas' },
      { date: '2027-01-18', label: 'Descarga (semana 4)' },
      { date: '2027-01-31', label: 'Pruebas intermedias' },
      { date: '2027-02-15', label: 'Descarga (semana 8)' },
      { date: '2027-03-13', label: 'Pruebas finales' }
    ],
    testDates: ['2026-12-17', '2027-01-31', '2027-03-13'],
    completed: 'Plan completado: pasa a mantenimiento (2 días de pesas y 1 de intervalos)',
    mainDef: '"Ejercicio principal" = el primer ejercicio de cada sesión (A1 en las pesas A y C: press banca y peso muerto; A en las pesas B: sentadilla búlgara).',
    thisWeekNote: 'Del 16 al 20 de diciembre plan.md trae una tabla "Esta semana". Aún no está en la app (falta plan.md), así que se muestra la semana generada.',

    /* ---------- Planificador (sección 6) ---------- */
    classes: {
      morningDays: [0, 2, 5],
      nightDays: [0, 1, 2, 3, 4],
      defaults: { morning: [0, 2, 5], night: [] }
    },
    piecesTable: {
      head: ['Días de MMA', 'Pesas', 'Intervalos fuertes', 'Aeróbico fácil', 'Descanso total'],
      rows: [
        ['3', 'A, B y C', '1', '1', '1 día'],
        ['4', 'A, B y C', '1', '1', '1 día'],
        ['5', 'A, B y C', '1', 'Opcional', '1 día'],
        ['6', 'A y C corta', '0', '0', '1 día'],
        ['7', 'Aviso: falta el día de descanso total; sugiere quitar una clase', '', '', '']
      ],
      extra: 'Además: movilidad activa 1–2 veces por semana en días ligeros.'
    },
    rules: [
      'Un día completo de descanso, sin MMA ni pesas (domingo si se puede).',
      'Pesas C no van el día antes de un día de MMA. Si es inevitable: con 5 días, "C a RIR 3 y sin saltos"; con 6 días, "C corta" (peso muerto, zancada y puente a una pierna, 3 series de cada uno).',
      'Los intervalos no van el día antes de pesas C.',
      'Las pesas van separadas de la clase: si ese día la clase es solo de noche, las pesas van en la mañana; si es solo de mañana, van en la tarde (al menos 6 h después). Si ese día hay clase de mañana y de noche, no hay pesas.',
      'Máximo 3 días seguidos con doble sesión (pesas y MMA).',
      'Si marco "dormí menos de 6 h", ese día: la mitad de las series y sin intervalos.'
    ],

    /* ---------- Pesas ---------- */
    sessions: {
      A: {
        title: 'Pesas A', sub: 'Tren superior: empuje, tirón y agarre', prov: true,
        warmup: '2 min de sombra suave, círculos de hombro, 10 flexiones lentas, 10 remos ligeros con mancuerna por lado.',
        rows: [
          { id: 'A1', name: 'Press banca con barra', sets: 4, reps: '6–8', rest: '60 s hacia A2', restSec: 60, note: 'Bajada controlada.', main: true, lift: 'banca', upper: true },
          { id: 'A2', name: 'Flexiones explosivas', sets: 4, reps: '5', rest: '2 min', restSec: 120, note: 'Máxima velocidad; para si se vuelven lentas.', kind: 'pushup', explosive: true },
          { id: 'B1', name: 'Dominadas prono, agarre medio', sets: 4, reps: '5–8', rest: '90 s', restSec: 90, note: 'Si haces más de 8, lastra con mancuerna entre los pies.', lift: 'dominadas', upper: true },
          { id: 'B2', name: 'Remo con barra recta', sets: 3, reps: '6–8', rest: '60 s', restSec: 60, note: 'Tronco a 45°, sin impulso.' },
          { id: 'C1', name: 'Fondos en paralelas', sets: 3, reps: '6–10', rest: '60 s', restSec: 60, note: 'No bajes más allá de 90° si molesta el hombro.' },
          { id: 'C2', name: 'Colgarse de toallas en la barra', sets: 3, reps: '20–40 s', rest: '60 s', restSec: 60, note: 'Agarre para el grappling.' },
          { id: 'D', name: 'Rueda o rollout + plancha lateral', sets: 3, reps: '8 + 30 s', rest: '45 s', restSec: 45, note: 'Core anti-extensión y anti-rotación.' }
        ]
      },
      B: {
        title: 'Pesas B', sub: 'Pierna a una pierna y hombro', prov: true,
        warmup: '2 min de marcha o bici suave, 10 sentadillas sin peso, 10 zancadas con giro de tronco, 10 puentes de glúteo.',
        rows: [
          { id: 'A', name: 'Sentadilla búlgara con mancuernas', sets: 4, reps: '6–8', suffix: 'por pierna', rest: '90 s', restSec: 90, note: 'Pie trasero en banca. Fuerza a una pierna para el sprawl y las patadas.', main: true, kind: 'bulgarian' },
          { id: 'B1', name: 'Press militar sentado con mancuernas', sets: 3, reps: '6–8', rest: '60 s', restSec: 60, note: 'RIR 1–2.' },
          { id: 'B2', name: 'Remo con mancuerna a una mano', sets: 3, reps: '8–10', suffix: 'por lado', rest: '60 s', restSec: 60, note: 'Sin girar el tronco.' },
          { id: 'C1', name: 'Extensión de cuádriceps en máquina', sets: 2, reps: '10–15', rest: '45 s', restSec: 45, note: 'Protege la rodilla.' },
          { id: 'C2', name: 'Elevación de gemelos a una pierna', sets: 3, reps: '12', rest: '30 s', restSec: 30, note: 'Rango completo.', kind: 'calf' },
          { id: 'D', name: 'Curl con barra Z', sets: 2, reps: '8–12', rest: '45 s', restSec: 45, note: 'Ayuda a jalar y controlar en el clinch.' },
          { id: 'E', name: 'Golpes rápidos al saco (1-2)', sets: 4, reps: '6', suffix: 'por lado', rest: '90 s', restSec: 90, note: 'Potencia específica de golpeo.' }
        ]
      },
      C: {
        title: 'Pesas C', sub: 'Cadena posterior y potencia', prov: true,
        warmup: '2 min de marcha o bici suave, 10 sentadillas sin peso, 10 zancadas con giro de tronco, 10 puentes de glúteo, 3 saltos verticales suaves (solo si el pie lo permite).',
        rows: [
          { id: 'A1', name: 'Peso muerto convencional con barra', sets: 4, reps: '6–8', rest: '60 s hacia A2', restSec: 60, note: 'Espalda neutra.', main: true, lift: 'muerto', short: true },
          { id: 'A2', name: 'Salto al cajón', sets: 4, reps: '4', rest: '2 min', restSec: 120, note: 'Aterrizaje suave; máxima altura.', kind: 'jump', explosive: true },
          { id: 'B', name: 'Zancada hacia atrás con mancuernas', sets: 3, reps: '8', suffix: 'por pierna', rest: '75 s', restSec: 75, note: 'Rodilla estable, tronco recto.', kind: 'lunge', short: true },
          { id: 'C', name: 'Puente de glúteo a una pierna', sets: 3, reps: '10', suffix: 'por pierna', rest: '60 s', restSec: 60, note: 'Pausa 1 s arriba.', short: true },
          { id: 'D', name: 'Hip thrust con barra', sets: 3, reps: '8', rest: '75 s', restSec: 75, note: 'Pausa 1 s arriba.' },
          { id: 'E', name: 'Paseo del granjero con mancuernas pesadas', sets: 3, reps: '30 m o 40 s', rest: '60 s', restSec: 60, note: 'Agarre y core para el clinch.' }
        ]
      }
    },
    cShort: 'C corta: peso muerto, zancada y puente a una pierna, 3 series de cada uno.',
    cException: 'C a RIR 3 y sin saltos.',
    pairNote: 'Par pesado + explosivo: serie pesada, 60 s, serie explosiva, 2 min, repetir.',
    progress: 'Cuando completes todas las series en el tope del rango con el RIR indicado, sube 2,5 kg en tren superior o 5 kg en tren inferior.',
    rirTip: 'RIR = repeticiones en reserva. RIR 2 = terminas la serie sintiendo que podrías hacer 2 repeticiones más.',
    timing: {
      tarde: 'En la tarde, al menos 6 h después de la clase.',
      manana: 'En la mañana; la clase es de noche.'
    },

    /* ---------- Otras sesiones del planificador ---------- */
    other: {
      INT: { title: 'Intervalos fuertes', sub: '10 min de calentamiento, bloques de trabajo con 3 min de recuperación y 5 min de vuelta a la calma.' },
      AER: { title: 'Aeróbico fácil', sub: '30–40 min en zona 2: puedes hablar en frases completas.', prov: true },
      MOV: { title: 'Movilidad activa', sub: 'La rutina de movilidad activa completa.' },
      MMA: { title: 'Clase de MMA', sub: 'Calentamiento antes de la clase y enfriamiento después.' },
      REST: { title: 'Descanso total', sub: 'Sin MMA ni pesas. Si quieres, la movilidad base.' },
      FREE: { title: 'Día libre', sub: 'Sin sesión asignada. Movilidad base opcional.' }
    },

    /* ---------- Pie ---------- */
    foot: {
      prov: true,
      defaultStage: 3,
      intro: 'La etapa del pie ajusta sola las flexiones, los saltos, la búlgara, la zancada, los gemelos y la carrera o cuerda.',
      stages: {
        1: { name: 'Etapa 1', title: 'Proteger', when: 'Duele al apoyar o al caminar.',
             pushup: 'Flexiones con rodillas apoyadas', jump: null, bulgarian: 'Sentadilla a banco con las dos piernas', lunge: 'Puente de glúteo a dos piernas',
             calf: 'Gemelos: isométrico sentado', calfReps: '30 s', cardio: 'Golpes al saco (sin carrera ni cuerda)' },
        2: { name: 'Etapa 2', title: 'Carga suave', when: 'Caminas sin dolor; molesta al cargar a una pierna.',
             pushup: 'Flexiones normales, lentas', jump: null, bulgarian: 'Búlgara sin peso, rango corto', lunge: 'Zancada estática con apoyo, sin peso',
             calf: 'Gemelos a dos piernas, lento', cardio: 'Golpes al saco (sin carrera ni cuerda)' },
        3: { name: 'Etapa 3', title: 'Fuerza', when: 'Cargas a una pierna sin dolor; saltar todavía molesta.',
             pushup: null, jump: 'Salto al cajón bajo: sube saltando y baja caminando', bulgarian: null, lunge: null,
             calf: 'Gemelos a una pierna, sin rebote', cardio: 'Carrera suave en llano o bici; cuerda todavía no' },
        4: { name: 'Etapa 4', title: 'Impacto', when: 'Saltas y corres sin dolor.',
             pushup: null, jump: null, bulgarian: null, lunge: 'Zancada caminando con mancuernas',
             calf: 'Gemelos a una pierna con mancuerna', cardio: 'Carrera o cuerda' }
      },
      noJump: 'Sin saltos en esta etapa del pie.',
      test: {
        title: 'Prueba de 5 minutos',
        intro: 'Responde con sinceridad. El dolor se mide de 0 a 10.',
        questions: [
          { q: '¿Puedes caminar 5 minutos con dolor de 3/10 o menos?', no: 1 },
          { q: '¿Puedes hacer 15 elevaciones de talón con una pierna con dolor de 3/10 o menos?', no: 2 },
          { q: '¿Puedes hacer 20 saltitos suaves en el sitio con dolor de 3/10 o menos y sin cojear?', no: 3, yes: 4 }
        ]
      },
      upRule: 'Sube de etapa tras 2–3 sesiones con dolor de 3/10 o menos y sin amanecer peor.',
      downRule: 'Baja de etapa si empeora: dolor de más de 3/10 o amaneces peor.',
      mornings: [ { id: 'mejor', label: 'Mejor' }, { id: 'igual', label: 'Igual' }, { id: 'peor', label: 'Peor' } ],
      kicks: {
        title: 'Escalera de patadas para el miedo',
        intro: '2–3 sesiones por paso. Pasa al siguiente cuando el paso te salga sin miedo ni dolor.',
        steps: ['Al aire al 50%', 'Al saco al 50%', 'Al saco al 75%', 'Al saco con potencia']
      },
      doctor: [
        'Dolor que empeora semana a semana aunque bajes la carga.',
        'Hinchazón, moretón o calor que no baja en 48 h.',
        'No puedes apoyar el pie o cojeas al caminar.',
        'Dolor por la noche o en reposo.',
        'Hormigueo, adormecimiento o cambio de color en el pie.',
        'Dolor fuerte al presionar un punto del hueso.'
      ]
    },

    /* ---------- Cuello ---------- */
    neck: {
      prov: true,
      intro: 'Se añade solo al final de las pesas A, B y C.',
      stages: {
        A: { name: 'Etapa A', from: '2026-12-17', to: '2027-01-13', title: 'Isométricos suaves',
             rows: [
               { name: 'Retracción de barbilla (doble mentón)', dose: '2 × 10, pausa 2 s', sets: 2, reps: 10 },
               { name: 'Isométrico hacia delante (mano en la frente)', dose: '2 × 10 s, 30% de fuerza', sets: 2, seconds: 10 },
               { name: 'Isométrico hacia atrás (manos en la nuca)', dose: '2 × 10 s, 30% de fuerza', sets: 2, seconds: 10 },
               { name: 'Isométrico lateral (mano en la sien)', dose: '2 × 10 s por lado, 30% de fuerza', sets: 2, seconds: 10, sides: true }
             ] },
        B: { name: 'Etapa B', from: '2027-01-14', to: '2027-03-14', title: 'Fuerza',
             rows: [
               { name: 'Retracción de barbilla boca arriba, cabeza despegada', dose: '3 × 8, pausa 3 s', sets: 3, reps: 8 },
               { name: 'Isométricos en 4 direcciones', dose: '3 × 15 s por dirección, 50–60% de fuerza', sets: 3, seconds: 15 },
               { name: 'Extensión de cuello boca abajo en banco', dose: '3 × 12, sin peso o con toalla', sets: 3, reps: 12 },
               { name: 'Encogimientos de hombros con mancuernas', dose: '3 × 12', sets: 3, reps: 12 }
             ] }
      },
      safety: [
        'Nunca con dolor: la molestia no pasa de 2/10 ni baja al brazo.',
        'Movimientos lentos, sin tirones ni rebotes.',
        'Sin puentes de cuello completos ni peso sobre la cabeza.',
        'Para si notas mareo, hormigueo o dolor que baja al brazo, y consulta.',
        'Sube la fuerza solo si al día siguiente no hay molestia.'
      ]
    },

    /* ---------- Movilidad ---------- */
    mobility: {
      periods: [
        { id: 1, label: 'Hasta el 17 ene', to: '2027-01-17' },
        { id: 2, label: '18 ene – 7 feb', to: '2027-02-07' },
        { id: 3, label: '8 feb – 14 mar', to: '2027-03-14' }
      ],
      routines: [
        { id: 'base', title: 'Rutina diaria base', when: 'Casi todos los días, después de entrenar o antes de dormir.',
          progress: { seconds: [30, 45, 60] }, prov: true,
          items: [
            { name: 'Estocada baja con rodilla en el suelo', sets: 2, hold: true, sides: true, use: 'Patadas altas, guardia, postura',
              how: 'Rodilla de atrás en el suelo, pie de delante adelantado. Lleva la cadera hacia delante sin arquear la espalda hasta notar el estiramiento delante de la cadera de atrás.' },
            { name: 'Rana o mariposa sentado', sets: 2, hold: true, use: 'Guardia abierta, patadas laterales',
              how: 'Sentado, junta las plantas de los pies y deja caer las rodillas hacia fuera. Espalda recta; inclínate un poco hacia delante si quieres más.' },
            { name: 'Pierna estirada en el suelo con toalla', sets: 2, hold: true, sides: true, use: 'Patadas altas, sprawl',
              how: 'Boca arriba, toalla en la planta del pie. Sube la pierna estirada hasta notar la parte de atrás del muslo, sin despegar la cadera.' },
            { name: 'Postura de paloma', sets: 2, hold: true, sides: true, use: 'Rotación de cadera, guardia',
              how: 'Pierna de delante doblada cruzada bajo el cuerpo, la de atrás estirada. Baja la cadera recta hacia el suelo y apóyate en las manos.' },
            { name: 'Rotación en cuadrupedia (libro abierto)', sets: 2, reps: 8, sides: true, use: 'Rotación en golpes y escapes',
              how: 'En cuatro apoyos, una mano detrás de la cabeza. Gira el pecho abriendo el codo hacia el techo y vuelve despacio.' },
            { name: 'Estiramiento en marco de puerta', sets: 2, hold: true, use: 'Compensa el press banca y la guardia cerrada',
              how: 'Antebrazos en el marco a la altura del hombro. Da un paso adelante hasta notar el pecho, sin encoger los hombros.' }
          ] },
        { id: 'activa', title: 'Movilidad activa', when: '1–2 veces por semana en días ligeros (el planificador la coloca).',
          progress: { rounds: [1, 2, 3] }, prov: true,
          items: [
            { name: 'Círculos de cadera en cuadrupedia', sets: 1, reps: 5, sides: true, how: 'En cuatro apoyos, levanta una rodilla y dibuja el círculo más grande que puedas con ella, despacio, sin mover el tronco.' },
            { name: 'Transiciones 90/90', sets: 1, reps: 8, sides: true, how: 'Sentado con las dos rodillas dobladas a 90°, gira las rodillas de un lado al otro sin usar las manos.' },
            { name: 'Sentadilla profunda con pausa', sets: 1, seconds: 30, how: 'Baja a sentadilla profunda con los talones en el suelo; empuja las rodillas hacia fuera con los codos.' },
            { name: 'Rotación en cuadrupedia (libro abierto)', sets: 1, reps: 8, sides: true, how: 'En cuatro apoyos, una mano detrás de la cabeza. Gira el pecho abriendo el codo hacia el techo y vuelve despacio.' },
            { name: 'Estocada con alcance', sets: 1, reps: 6, sides: true, how: 'Da una zancada larga, apoya la mano del mismo lado en el suelo y sube el otro brazo hacia el techo girando el pecho.' },
            { name: 'Gato-camello', sets: 1, reps: 10, how: 'En cuatro apoyos, redondea la espalda hacia arriba y luego húndela, vértebra a vértebra.' }
          ] },
        { id: 'antes', title: 'Calentamiento antes de la clase', when: '6–8 min antes de cada clase de MMA.', prov: true,
          items: [
            { name: 'Movilidad articular: cuello, hombros y cadera', sets: 1, seconds: 60, how: 'Círculos lentos de cada articulación, de arriba abajo.' },
            { name: 'Balanceos de pierna adelante y atrás', sets: 1, reps: 10, sides: true, how: 'Apoyado en la pared, balancea la pierna estirada adelante y atrás, cada vez un poco más alto.' },
            { name: 'Balanceos de pierna laterales', sets: 1, reps: 10, sides: true, how: 'De frente a la pared, balancea la pierna de lado a lado por delante del cuerpo.' },
            { name: 'Sentadilla con rotación', sets: 1, reps: 8, how: 'Baja a sentadilla, sube y al subir gira el tronco hacia un lado, alternando.' },
            { name: 'Estocada con giro de tronco', sets: 1, reps: 6, sides: true, how: 'Da una zancada y gira el tronco hacia la pierna de delante.' },
            { name: 'Sombra suave', sets: 1, seconds: 120, how: 'Golpes y desplazamientos al 50%, sueltos.' }
          ] },
        { id: 'despues', title: 'Enfriamiento después de la clase', when: '5–8 min al terminar la clase.', prov: true,
          items: [
            { name: 'Respiración en el suelo', sets: 1, seconds: 60, how: 'Boca arriba, una mano en el pecho y otra en el abdomen. Inhala 4 s por la nariz, exhala 6 s.' },
            { name: 'Postura de paloma', sets: 1, seconds: 45, sides: true, how: 'Pierna de delante doblada cruzada bajo el cuerpo, la de atrás estirada. Baja la cadera recta hacia el suelo.' },
            { name: 'Rana o mariposa sentado', sets: 1, seconds: 60, how: 'Sentado, junta las plantas de los pies y deja caer las rodillas hacia fuera.' },
            { name: 'Pierna estirada en el suelo con toalla', sets: 1, seconds: 45, sides: true, how: 'Boca arriba, toalla en la planta del pie, sube la pierna estirada.' },
            { name: 'Estiramiento en marco de puerta', sets: 1, seconds: 45, how: 'Antebrazos en el marco, paso adelante hasta notar el pecho.' }
          ] },
        { id: 'pie', title: 'Pie y tobillo', when: 'A diario mientras el pie se recupera.', prov: true,
          items: [
            { name: 'Rodar la planta con una pelota', sets: 1, seconds: 60, sides: true, how: 'Sentado, rueda una pelota de tenis bajo la planta, presión media, de talón a dedos.' },
            { name: 'Rodilla a la pared', sets: 1, reps: 10, sides: true, how: 'Pie a un palmo de la pared, lleva la rodilla a tocarla sin levantar el talón.' },
            { name: 'Arrugar una toalla con los dedos', sets: 2, seconds: 30, how: 'Sentado, toalla en el suelo; arrúgala hacia ti con los dedos del pie.' },
            { name: 'Alfabeto con el pie', sets: 1, reps: 1, sides: true, how: 'Pie en el aire, dibuja las letras de la A a la Z moviendo solo el tobillo.' },
            { name: 'Equilibrio a una pierna', sets: 3, seconds: 30, sides: true, how: 'De pie sobre una pierna, rodilla un poco flexionada. Para hacerlo más difícil, cierra los ojos.' }
          ] },
        { id: 'cuello', title: 'Movilidad de cuello', when: 'Antes de la clase o de las pesas.', prov: true,
          items: [
            { name: 'Retracción de barbilla', sets: 1, reps: 10, how: 'Mete la barbilla hacia atrás haciendo doble mentón, sin bajar la cabeza.' },
            { name: 'Rotaciones lentas', sets: 1, reps: 5, sides: true, how: 'Gira la cabeza a un lado hasta donde puedas sin dolor, vuelve al centro.' },
            { name: 'Inclinación lateral', sets: 1, seconds: 20, sides: true, how: 'Lleva la oreja hacia el hombro sin subir el hombro.' },
            { name: 'Flexión y extensión lenta', sets: 1, reps: 8, how: 'Barbilla al pecho y luego mirada al techo, despacio y sin forzar.' }
          ] }
      ],
      rules: [
        'Antes de entrenar: estiramientos dinámicos y, si quieres, estáticos de menos de 60 s por músculo (no restan fuerza).',
        'Holds de 60 s o más: mejor después de entrenar o por la noche.'
      ]
    },

    /* ---------- Cardio ---------- */
    cardio: {
      intro: 'Intervalos: 10 min de calentamiento, N bloques de trabajo con 3 min de recuperación y 5 min de vuelta a la calma.',
      modalityByFoot: {
        1: 'Golpes al saco', 2: 'Golpes al saco', 3: 'Carrera suave en llano o bici', 4: 'Carrera o cuerda'
      },
      bagRounds: 'Rounds en el saco a ritmo de pelea',
      zones: { prov: true, head: ['Zona', 'Cómo se siente', 'Pulso aprox.', 'Para qué'],
        rows: [
          ['Z1', 'Muy fácil, respiras por la nariz', '50–60% FC máx.', 'Recuperación y calentamiento'],
          ['Z2', 'Fácil: puedes hablar en frases completas', '60–70% FC máx.', 'Aeróbico fácil'],
          ['Z3', 'Moderado: hablas a trozos', '70–80% FC máx.', 'Poco; no es el objetivo'],
          ['Z4', 'Duro: solo palabras sueltas', '80–90% FC máx.', 'Bloques de intervalos'],
          ['Z5', 'Máximo', '90–100% FC máx.', 'Pruebas']
        ] },
      easy: { title: 'Aeróbico fácil', text: '30–40 min en Z2. Modalidad según la etapa del pie.', prov: true }
    },

    /* ---------- Comida ---------- */
    food: {
      protein: [2.0, 2.4], fat: [0.8, 1.0],
      maintenance: 2950, deficit: [200, 300],
      maintenanceWeeks: [4, 8, 11],
      step: 150,
      intro: 'Proteína 2,0–2,4 g/kg, grasa 0,8–1,0 g/kg, carbohidratos el resto. Calorías: mantenimiento −200 a −300 kcal; a mantenimiento en las semanas 4, 8 y 11.',
      rules: { prov: true, items: [
        { id: 'fast', text: 'Si el peso baja más de 0,5 kg por semana: +150 kcal (pierdes músculo).', delta: 150 },
        { id: 'stall', text: 'Si el peso promedio no baja en 2 semanas seguidas: −150 kcal.', delta: -150 },
        { id: 'ok', text: 'Si baja entre 0,1 y 0,5 kg por semana: sigue igual.', delta: 0 }
      ] },
      dayPlan: { prov: true, title: 'Día tipo', meals: [
        ['Desayuno', 'Avena con fruta y 3 huevos o yogur griego.'],
        ['Almuerzo', 'Arroz o papa, pollo o pescado, verduras y aceite de oliva.'],
        ['Antes de entrenar (1–2 h)', 'Fruta y pan, o arroz con algo de proteína.'],
        ['Cena', 'Proteína magra, verduras y una porción de carbohidrato si entrenaste.'],
        ['Si te falta proteína', 'Batido de proteína o yogur griego.']
      ] },
      supplements: { prov: true, items: [
        ['Creatina monohidrato', '3–5 g al día, sin fase de carga.'],
        ['Proteína en polvo', 'Solo si no llegas a la proteína con comida.'],
        ['Hidratación', 'Pésate antes y después de la clase; repón ~1,5 L de agua con algo de sal por cada kilo perdido.']
      ] },
      notes: { prov: true, items: [
        ['Navidad y Año Nuevo', 'En las cenas de fiesta come normal y prioriza la proteína. No compenses al día siguiente: vuelve al plan en la siguiente comida.'],
        ['Reinicio', 'Si te sales del plan varios días, no hagas dieta extra. Vuelve a las calorías del plan al día siguiente.']
      ] },
      carbsReminder: 'En días de MMA e intervalos, come carbohidratos 1–2 h antes (arroz, papa, avena, fruta).'
    },

    /* ---------- Sueño, progreso, recuperación ---------- */
    sleep: { hours: '7–9 h', text: 'Dormir 7–9 h es lo que más influye en rendimiento y composición corporal.', bedtimeDefault: '22:30' },
    tests: {
      prov: true,
      cardio: { title: 'Prueba de cardio', text: 'Repite la misma prueba en cada fecha (por ejemplo, 12 min de carrera o 5 rounds de 3 min al saco) y anota el resultado y el pulso al terminar.' },
      mobility: { title: 'Prueba de movilidad', fields: [
        { id: 'pared', label: 'Rodilla a la pared', unit: 'cm' },
        { id: 'sentadilla', label: 'Sentadilla profunda con talones en el suelo', unit: 's' },
        { id: 'alcance', label: 'Alcance sentado (más allá de los pies)', unit: 'cm' }
      ] }
    },
    lifts: [
      { id: 'banca', name: 'Press banca', step: 2.5, session: 'A', row: 'A1' },
      { id: 'muerto', name: 'Peso muerto', step: 5, session: 'C', row: 'A1' },
      { id: 'dominadas', name: 'Dominadas', step: 2.5, session: 'A', row: 'B1' }
    ],
    photos: 'Toca hacerte fotos de progreso (frente, lado y espalda, misma luz). La app no las guarda: quedan en tu galería.',

    recovery: {
      signals: [
        'Fuerza estancada 2 sesiones seguidas.',
        'Pulso en reposo +5 por 3 mañanas.',
        'Sueño malo 3 noches.',
        'Dolor articular.',
        'Peso bajando más de 0,5 kg por semana.'
      ],
      deload: 'Hacer descarga esta semana',
      deloadText: 'La semana se vuelve descarga: la mitad de las series con la misma carga, intervalos 3 × 4 min y calorías a mantenimiento.',
      order: [
        'Dormir 7–9 h.',
        'Proteína diaria cubierta.',
        'Descanso total un día por semana.'
      ],
      doctor: [
        'Dolor en el pecho, falta de aire anormal o palpitaciones al entrenar.',
        'Mareo, hormigueo o dolor que baja al brazo después de trabajar el cuello.',
        'Golpe en la cabeza con dolor de cabeza, vómitos o confusión.',
        'Las señales del pie de la pestaña Pie.'
      ],
      prov: true
    },

    /* ---------- Fuentes (de la v1; plan.md trae las suyas) ---------- */
    sources: { prov: true, items: [
      ['Wilson et al. 2012 — Concurrent training: meta-análisis de interferencia (JSCR)', 'https://search.pedro.org.au/search-results/record-detail/34457'],
      ['Petré et al. 2021 — Entrenamiento concurrente y fuerza según nivel de entrenamiento', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8053170'],
      ['Eddens et al. 2018 — Orden de ejercicios dentro de la sesión (Sports Medicine)', 'https://link.springer.com/article/10.1007/s40279-017-0784-1'],
      ['Resumen del meta-análisis de dosis-respuesta 2025 (67 estudios)', 'https://www.setforset.com/blogs/news/how-many-sets-to-build-muscle'],
      ['Refalo et al. 2023 — Proximidad al fallo e hipertrofia', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9935748/'],
      ['Revisión 2022 — Secuencias de entrenamiento para fuerza, velocidad y salto', 'https://lida.sport-iat.de/ta/Record/4078243?lng=en'],
      ['Thapa et al. 2024 — Revisión sobre entrenamiento complejo-contraste', 'https://researchonline.jcu.edu.au/85251/'],
      ['Revisión sistemática 2019 — Características físicas de atletas de MMA', 'https://lida.sport-iat.de/ta/Record/4053980?lng=en'],
      ['La Bounty et al. 2011 — Consideraciones de fuerza y acondicionamiento en MMA', 'https://vuir.vu.edu.au/7535/'],
      ['Viana et al. 2019 — Intervalos vs. cardio continuo para pérdida de grasa (BJSM)', 'https://pubmed.ncbi.nlm.nih.gov/30765340/'],
      ['Wewege et al. 2017 — HIIT/SIT vs. cardio continuo y grasa corporal', 'https://pesquisa.bvsalud.org/ses/resource/es/mdl-28513103'],
      ['Kay y Blazevich 2012 — Estiramiento estático agudo y rendimiento', 'https://pure.northampton.ac.uk/en/publications/9dad3ad2-7459-44ac-bfc8-4c5e7c33292e'],
      ['Warneke et al. 2024 — Déficit de fuerza tras estiramiento', 'https://doaj.org/article/c9ed6653d18647408f444d101de5e38f'],
      ['Morton et al. 2018 — Proteína y ganancias de masa muscular (BJSM)', 'https://openrepository.aut.ac.nz/items/8dea98a4-4e37-4c60-be43-4b6ece0bd9a5']
    ] }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = PLAN;
  else root.PLAN = PLAN;
})(this);
