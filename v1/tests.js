// Tests del programador de semana y de la progresión.
// Ejecutar:  node tests.js
// Carga los bloques <script id="app-data"> y <script id="app-logic"> de index.html,
// así la app sigue siendo un único archivo y los tests prueban el mismo código.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const block = id => {
  const m = new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`).exec(html);
  if (!m) throw new Error(`No se encontró <script id="${id}"> en index.html`);
  return m[1];
};
const L = vm.runInNewContext(block('app-data') + '\n' + block('app-logic') + `
;({ CONTENT, scheduleWeek, ruleViolations, scoreWeek, compareSolutions, evaluateWeek, enumerateWeeks, buildSession,
   phaseForWeek, programWeekFromDates, programStatus, proteinRange, buildMobilitySteps, normalizeState,
   syncCalendarWeek, mondayOfISO, weeklyAverages, capSets, combinations, intenseStreaks,
   roundsForWeek, roundIntervals, sprintIntervals, cardioIntervals });`);

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ' + name); }
  catch (e) { failed++; console.log('  FALLA  ' + name + '\n        ' + e.message); }
}
const eq = (a, b, msg) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b, msg);
const DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const fmtWeek = w => w.map((c, i) => `${DAYS[i]}:${c}`).join(' ');

console.log('\nProgramador de semana');

test('Lunes y jueves → MMA, INF, EXB, MMA, EXA, SUP, DES', () => {
  eq(L.scheduleWeek([0, 3]).week, ['MMA', 'INF', 'EXB', 'MMA', 'EXA', 'SUP', 'DES']);
});
test('Martes y viernes → EXA, MMA, INF, EXB, MMA, SUP, DES', () => {
  eq(L.scheduleWeek([1, 4]).week, ['EXA', 'MMA', 'INF', 'EXB', 'MMA', 'SUP', 'DES']);
});

test('Los dos casos de la tabla ganan sin empate frente a cualquier otra solución válida', () => {
  for (const mma of [[0, 3], [1, 4]]) {
    const r = L.scheduleWeek(mma);
    const all = L.enumerateWeeks(r.mmaDays, [0, 1, 2, 3, 4, 5].filter(d => !mma.includes(d)), ['INF', 'SUP', 'EXA', 'EXB'], []);
    for (const other of all) {
      if (other.key === r.best.key) continue;
      assert.ok(L.compareSolutions(r.best, other, false) < 0,
        `Empate o derrota frente a ${fmtWeek(other.week)} (MMA ${mma})`);
    }
  }
});

const pairs = L.combinations([0, 1, 2, 3, 4], 2);
test(`Las ${pairs.length} combinaciones de 2 días (lunes–viernes) cumplen las 5 reglas o avisan`, () => {
  for (const mma of pairs) {
    const r = L.scheduleWeek(mma);
    const w = r.week;
    const label = `MMA ${mma.map(d => DAYS[d])}: ${fmtWeek(w)}`;
    assert.strictEqual(w[6], 'DES', 'Domingo no es descanso. ' + label);
    for (const s of ['INF', 'SUP', 'EXA', 'EXB']) assert.strictEqual(w.filter(x => x === s).length, 1, `${s} no aparece una vez. ${label}`);
    assert.strictEqual(w.filter(x => x === 'MMA').length, 2, label);
    const v = L.ruleViolations(w);
    // Si hay incumplimientos, solo pueden ser de las reglas relajables (4 y 3) y deben estar declarados para el aviso.
    for (const x of v) {
      assert.ok([3, 4].includes(x.rule), `Regla ${x.rule} incumplida. ${label}`);
      assert.ok(r.relaxedRules.includes(x.rule), `Incumplimiento sin aviso. ${label}`);
    }
    eq(r.dropped, [], label);
  }
});

test('Ninguna semana (cualquier combinación de 0–6 días de MMA) pone INF el día antes de MMA ni incumple 2 o 5', () => {
  for (let k = 0; k <= 6; k++) {
    for (const mma of L.combinations([0, 1, 2, 3, 4, 5], k)) {
      const r = L.scheduleWeek(mma);
      const label = `MMA ${mma.map(d => DAYS[d])}: ${fmtWeek(r.week)}`;
      for (const x of L.ruleViolations(r.week)) assert.ok(![1, 2, 5].includes(x.rule), `Regla ${x.rule}. ${label}`);
      for (let d = 0; d < 6; d++) assert.ok(!(r.week[d] === 'INF' && r.week[d + 1] === 'MMA'), label);
      for (const alt of r.alternatives) for (const x of alt.violations) assert.ok(![1, 2, 5].includes(x.rule), 'Alternativa: ' + label);
    }
  }
});

test('1 día de MMA: los días sobrantes son descanso', () => {
  const r = L.scheduleWeek([2]);
  eq(r.week.filter(x => x === 'DES').length, 2);
  eq(r.dropped, []);
});

test('3 o más días de MMA: prioriza INF, SUP, EXA, EXB y avisa de lo que no cabe', () => {
  const r3 = L.scheduleWeek([0, 2, 4]);
  eq(r3.dropped, ['EXB']);
  for (const s of ['INF', 'SUP', 'EXA']) assert.ok(r3.week.includes(s));
  const r4 = L.scheduleWeek([0, 1, 3, 4]);
  assert.ok(r4.dropped.length >= 2, 'Con 4 días de MMA solo caben 2 sesiones');
  assert.ok(r4.week.includes('INF'), 'INF tiene prioridad');
});

test('Las alternativas son 2–3 soluciones válidas distintas de la recomendada', () => {
  const r = L.scheduleWeek([0, 3]);
  assert.ok(r.alternatives.length >= 2 && r.alternatives.length <= 3);
  for (const a of r.alternatives) assert.notStrictEqual(a.key, r.best.key);
});

console.log('\nProgresión de 12 semanas');

const sup = (week, extra = {}) => L.buildSession('SUP', Object.assign({ week }, extra));
const inf = (week, extra = {}) => L.buildSession('INF', Object.assign({ week }, extra));
const exa = (week, extra = {}) => L.buildSession('EXA', Object.assign({ week }, extra));
const item = (s, id) => s.items.find(i => i.id === id);
const step = (s, id) => s.steps.find(x => x.id === id);
const sprintStep = s => step(s, 'S3').text;

test('Semana 1: A1 4 × 6–8 RIR 2–3, A2 4 series, accesorios 3 series con su rango, 6 sprints de 15 s', () => {
  eq(item(sup(1), 'A1').prescription, '4 × 6–8, RIR 2–3');
  eq(item(sup(1), 'A2').prescription, '4 × 5');
  eq(item(inf(1), 'A2').prescription, '4 × 4');
  eq(item(sup(1), 'B1').prescription, '3 × 5–8');
  eq(item(sup(1), 'D2').prescription, '3 × 8–12');
  eq(item(inf(1), 'B').prescription, '3 × 6–8 por pierna');
  assert.ok(sprintStep(exa(1)).startsWith('6 × 15 s'));
});
test('Semana 4: A1 3 × 5 carga −10%, A2 3 series, accesorios 2 series, 4 sprints', () => {
  eq(item(sup(4), 'A1').prescription, '3 × 5, carga −10%');
  eq(item(sup(4), 'A2').prescription, '3 × 5');
  eq(item(sup(4), 'C1').prescription, '2 × 6–8');
  eq(item(sup(4), 'F').prescription, '2 × 8 + 2 × 30 s');
  assert.ok(sprintStep(exa(4)).startsWith('4 × 15 s'));
});
test('Semana 6: A1 4 × 4–6 RIR 2, accesorios 3 × 6–10, 8 sprints, isométrico en dominadas', () => {
  eq(item(sup(6), 'A1').prescription, '4 × 4–6, RIR 2');
  eq(item(sup(6), 'A2').prescription, '4 × 5');
  eq(item(sup(6), 'C2').prescription, '3 × 6–10');
  eq(item(sup(6), 'B2').prescription, '3 × 6 por lado');
  assert.ok(sprintStep(exa(6)).startsWith('8 × 15 s'));
  assert.ok(item(sup(6), 'B1').notes.some(n => n.hl && n.hl.includes('10 s arriba')));
  assert.ok(!item(sup(4), 'B1').notes.some(n => n.hl), 'El isométrico no aparece antes de la semana 5');
});
test('Semana 8: A1 3 × 4 carga −10%, A2 3 series, accesorios 2 series, 5 sprints', () => {
  eq(item(inf(8), 'A1').prescription, '3 × 4, carga −10%');
  eq(item(inf(8), 'A2').prescription, '3 × 4');
  eq(item(inf(8), 'C').prescription, '2 × 8');
  assert.ok(sprintStep(exa(8)).startsWith('5 × 15 s'));
});
test('Semana 10: A1 5 × 3 RIR 2, A2 5 × 4, accesorios 2–3 × 6–8, 10 sprints de 10 s, round 2 de derribos', () => {
  eq(item(sup(10), 'A1').prescription, '5 × 3, RIR 2');
  eq(item(sup(10), 'A2').prescription, '5 × 4');
  eq(item(inf(10), 'A2').prescription, '5 × 4');
  eq(item(sup(10), 'C1').prescription, '2–3 × 6–8');
  assert.ok(sprintStep(exa(10)).startsWith('10 × 10 s'));
  assert.ok(step(exa(10), 'S2').text.startsWith('5 × 3 penetration steps por lado'));
  assert.ok(step(exa(10), 'S4').sub[1].startsWith('Round 2, entrada explosiva + sprawl: 6 × (entrada explosiva + sprawl inmediato)'));
});
test('Semana 12: prueba de 3RM, A2 y accesorios 2 series, sprints libres', () => {
  eq(item(sup(12), 'A1').prescription, 'Prueba de 3RM en press banca y peso muerto');
  eq(item(inf(12), 'A1').prescription, 'Prueba de 3RM en press banca y peso muerto');
  eq(item(sup(12), 'A2').prescription, '2 × 5');
  eq(item(sup(12), 'D1').prescription, '2 × 6–10');
  assert.ok(sprintStep(exa(12)).startsWith('Libre'));
});

console.log('\nOpciones');

test('"Tengo solo 40 min" en SUP: quita D2 y F y deja 3 series en todo', () => {
  const s = sup(10, { short: true });
  eq(s.items.map(i => i.id), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'E']);
  eq(item(s, 'A1').prescription, '3 × 3, RIR 2');
  eq(item(s, 'A2').prescription, '3 × 4');
  eq(item(s, 'C1').prescription, '2–3 × 6–8');
  eq(item(sup(1, { short: true }), 'B1').prescription, '3 × 5–8');
});
test('"Tengo solo 40 min" en INF: quita D y E y deja 3 series en A y B', () => {
  const s = inf(10, { short: true });
  eq(s.items.map(i => i.id), ['A1', 'A2', 'B', 'C']);
  eq(item(s, 'A1').prescription, '3 × 3, RIR 2');
  eq(item(s, 'A2').prescription, '3 × 4');
  eq(item(s, 'B').prescription, '2–3 × 6–8 por pierna');
  eq(item(inf(1, { short: true }), 'A1').prescription, '3 × 6–8, RIR 2–3');
});
test('"Me siento sobrecargado": A1 a 3 series, accesorios a 2, sprints −40%', () => {
  eq(item(sup(6, { overloaded: true }), 'A1').prescription, '3 × 4–6, RIR 2');
  eq(item(sup(6, { overloaded: true }), 'C1').prescription, '2 × 6–10');
  assert.ok(sprintStep(exa(6, { overloaded: true })).startsWith('5 × 15 s'));   // 8 − 40% = 4,8 → 5
  assert.ok(sprintStep(exa(10, { overloaded: true })).startsWith('6 × 10 s'));  // 10 − 40% = 6
});
test('Rack: semanas impares peso muerto, pares sentadilla trasera', () => {
  eq(item(inf(5, { rack: true }), 'A1').name, 'Peso muerto convencional con barra');
  eq(item(inf(6, { rack: true }), 'A1').name, 'Sentadilla trasera');
  eq(item(inf(6), 'A1').name, 'Peso muerto convencional con barra');
});
test('"Ya aguanto 40 s": E pasa a dominadas con toalla 3 × 3–5', () => {
  eq(item(sup(1, { hang40: true }), 'E').name, 'Dominadas con toalla');
  eq(item(sup(1, { hang40: true }), 'E').prescription, '3 × 3–5');
  eq(item(sup(1), 'E').name, 'Colgarse de toallas en la barra (agarre de gi)');
});
test('Etiquetas de grappling: B1, E, C, E2; Express A (calentamiento, entradas, rounds); Express B (grappling técnico)', () => {
  eq(sup(1).items.filter(i => i.grappling).map(i => i.id), ['B1', 'E']);
  eq(inf(1).items.filter(i => i.grappling).map(i => i.id), ['C', 'E2']);
  eq(exa(1).steps.filter(s => s.grappling).map(s => s.id), ['S1', 'S2', 'S4']);
  eq(L.buildSession('EXB', { week: 1 }).steps.filter(s => s.grappling).map(s => s.id), ['S2']);
});

console.log('\nExpress A y B (plan 3)');

test('Express A: 5 pasos con los títulos del plan', () => {
  eq(exa(1).steps.map(s => s.title), ['Calentamiento específico en tatami, 6 min', 'Entradas de derribo, 5 min', 'Sprints, 12 min', 'Rounds de lucha, 12 min', 'Cuello y vuelta a la calma, 4 min']);
  eq(exa(1).meta.title, 'Express A: intervalos + lucha');
});
test('Semanas normales: entradas 4 × 4 por lado y round 2 de sombra de lucha', () => {
  for (const w of [1, 4, 7, 8, 12]) {
    assert.ok(step(exa(w), 'S2').text.startsWith('4 × 4 penetration steps por lado'), 'semana ' + w);
    assert.ok(!step(exa(w), 'S2').hl, 'semana ' + w);
    eq(L.roundsForWeek(w).map(r => r.name), ['Round 1, saco', 'Round 2, sombra de lucha', 'Round 3, suelo desde abajo', 'Round 4, saco en el suelo']);
  }
});
test('Semanas 9–11: entradas 5 × 3 por lado y round 2 = 6 × (entrada explosiva + sprawl inmediato)', () => {
  for (const w of [9, 10, 11]) {
    assert.ok(step(exa(w), 'S2').text.startsWith('5 × 3 penetration steps por lado'), 'semana ' + w);
    assert.ok(step(exa(w), 'S2').hl.includes('máxima explosividad'));
    const r2 = L.roundsForWeek(w)[1];
    assert.ok(r2.changed && r2.text.startsWith('6 × (entrada explosiva + sprawl inmediato) con 20 s de descanso'), 'semana ' + w);
    assert.ok(step(exa(w), 'S4').hl);
  }
});
test('Sprints: texto y alternativa en casa con N y duración de la fase', () => {
  eq(sprintStep(exa(6)), '8 × 15 s a máximo esfuerzo con 75 s caminando.');
  eq(step(exa(6), 'S3').sub, ['Alternativa en casa: 8 × 15 s de sprawl + levantada a máxima velocidad.']);
});
test('Temporizador de rounds: 4 × 2 min con 1 min de descanso y nombre de cada round', () => {
  const iv = L.roundIntervals(1);
  eq(iv.map(x => [x.kind, x.seconds]), [['work', 120], ['rest', 60], ['work', 120], ['rest', 60], ['work', 120], ['rest', 60], ['work', 120]]);
  eq(iv.filter(x => x.kind === 'work').map(x => x.label), ['Round 1, saco', 'Round 2, sombra de lucha', 'Round 3, suelo desde abajo', 'Round 4, saco en el suelo']);
  eq(L.roundIntervals(10)[2].label, 'Round 2, entrada explosiva + sprawl');
});
test('Temporizador de sprints: trabajo / 75 s, N veces según la fase', () => {
  const w1 = L.sprintIntervals(1, false);
  eq(w1.filter(x => x.kind === 'work').length, 6);
  eq([w1[0].seconds, w1[1].seconds, w1.length], [15, 75, 11]);
  const w10 = L.sprintIntervals(10, false);
  eq([w10.filter(x => x.kind === 'work').length, w10[0].seconds], [10, 10]);
  eq(L.sprintIntervals(6, true).filter(x => x.kind === 'work').length, 5);   // descarga: −40 %
  eq(L.sprintIntervals(12, false, 4).filter(x => x.kind === 'work').length, 4); // semana 12: libre
  eq(L.sprintIntervals(12, false).filter(x => x.kind === 'work').length, 6);
});
test('Express B: carrera 18–20 min, grappling técnico 10 min y movilidad 10 min', () => {
  const b = L.buildSession('EXB', { week: 1 });
  eq(b.meta.title, 'Express B: aeróbico + grappling técnico');
  eq(b.steps.map(s => s.title), ['Carrera continua, 18–20 min', 'Grappling técnico en tatami, 10 min', 'Movilidad, 10 min']);
  eq(b.steps[1].sub.length, 5);
});
test('Express B: selector Carrera / Soga / Saco cambia el bloque 1 (por defecto, carrera)', () => {
  const t = mode => L.buildSession('EXB', { week: 1, cardio: mode }).steps[0];
  eq([t('run').title, t('rope').title, t('bag').title], ['Carrera continua, 18–20 min',
    'Soga, 6–8 bloques de 2 min con 30 s de descanso', 'Saco a ritmo suave, rounds de 2 min con 1 min de descanso']);
  eq(L.buildSession('EXB', { week: 1 }).steps[0].cardio, 'run');
  eq(t('xyz').cardio, 'run');
  eq([t('rope').id, t('bag').id, t('rope').timer], ['S1', 'S1', 'cardio']);
});
test('Express B: temporizador del bloque aeróbico según la opción', () => {
  eq(L.cardioIntervals('run').map(x => [x.kind, x.seconds]), [['work', 1200]]);
  eq(L.cardioIntervals('run', 18)[0].seconds, 1080);
  const rope = L.cardioIntervals('rope');
  eq([rope.filter(x => x.kind === 'work').length, rope[0].seconds, rope[1].seconds, rope.length], [8, 120, 30, 15]);
  eq(L.cardioIntervals('rope', 3).filter(x => x.kind === 'work').length, 6);   // 6–8 bloques
  const bag = L.cardioIntervals('bag');
  eq([bag.filter(x => x.kind === 'work').length, bag[0].seconds, bag[1].seconds], [7, 120, 60]);
  eq(bag[0].label, 'Saco a ritmo suave, round 1 de 7');
});
test('Express B: grappling técnico sin cambio de cadera y con "¿Cómo se hace?" en cada movimiento', () => {
  const sub = L.buildSession('EXB', { week: 1 }).steps[1].sub;
  assert.ok(sub.every(x => !/cambio de cadera|hip switch/i.test(x.text)));
  eq(sub[4].text, '1 min de flujo libre encadenando puente, escape de cadera, paso a cuatro apoyos, sit-out, levantada y sprawl (y vuelta al suelo para repetir).');
  const H = L.CONTENT.exb.howTo;
  eq(Object.keys(H).length, 8);
  assert.ok(sub.every(x => x.how.length && x.how.every(k => H[k])));
  eq(L.CONTENT.exb.howToOrder.slice().sort(), Object.keys(H).sort());
});
test('Notas: texto de las sesiones express y uso del tatami', () => {
  const tat = n => typeof n === 'object' && n.title === 'Uso del tatami';
  assert.ok(exa(1).notes.some(tat) && exa(1).notes.includes(L.CONTENT.expressText));
  assert.ok(L.buildSession('EXB', { week: 1 }).notes.some(tat));
  assert.ok(inf(1).notes.some(tat));
  assert.ok(L.buildSession('EXB', { week: 1 }).notes[0].endsWith('se pone a prueba cansado en Express A.'));
});
test('Recordatorio de carbohidratos solo en MMA y Express A', () => {
  eq(['MMA', 'EXA', 'EXB', 'SUP', 'INF', 'DES'].map(c => L.buildSession(c, { week: 1 }).carbs), [true, true, false, false, false, false]);
});

console.log('\nFechas, nutrición y datos');

test('Semana del programa = floor((hoy − inicio) / 7) + 1', () => {
  eq(L.programWeekFromDates('2026-10-19', '2026-10-19'), 1);
  eq(L.programWeekFromDates('2026-10-19', '2026-10-25'), 1);
  eq(L.programWeekFromDates('2026-10-19', '2026-10-26'), 2);
  eq(L.programWeekFromDates('2026-08-03', '2026-10-21'), 12);
  eq(L.programWeekFromDates('2026-10-26', '2026-10-21'), 0);
});
test('Más de 12 semanas → programa completado; semana manual tiene prioridad', () => {
  const st = { startDate: '2026-01-05', manualWeek: null };
  const s = L.programStatus(st, '2026-10-21');
  assert.ok(s.completed);
  eq(L.programStatus(Object.assign({}, st, { manualWeek: 6 }), '2026-10-21').week, 6);
});
test('Proteína: 75 kg → 120–165 g, repartida en 3–5 comidas', () => {
  const p = L.proteinRange(75);
  eq([p.min, p.max], [120, 165]);
  eq(p.perMeal[0], { meals: 3, min: 40, max: 55 });
  eq(L.proteinRange(null), null);
});
test('Movilidad: rutina completa y media rutina', () => {
  eq(L.buildMobilitySteps(false).length, 20);
  eq(L.buildMobilitySteps(true).length, 10);
});
test('Estado: valores por defecto y datos corruptos', () => {
  const s = L.normalizeState({ mmaDays: [3, 0, 9, 'x', 3], weight: 'abc', manualWeek: 40, log: [{ date: 'mal' }, { date: '2026-10-20', weight: '80.5' }] }, '2026-10-21');
  eq(s.mmaDays, [0, 3]);
  eq(s.weight, null);
  eq(s.manualWeek, null);
  eq(s.startDate, '2026-10-19');
  eq(s.log, [{ date: '2026-10-20', weight: 80.5, waist: null }]);
  eq(L.normalizeState('basura', '2026-10-21').mmaDays, [0, 3]);
});
test('Las casillas se reinician al cambiar de semana (y no dentro de la misma)', () => {
  const s = L.normalizeState({ weekKey: '2026-10-12', checks: { '0|MMA|S1': true }, overloaded: true, short: { 1: true } }, '2026-10-21');
  const same = L.syncCalendarWeek(Object.assign({}, s, { weekKey: '2026-10-19' }), '2026-10-25');
  eq(same.weekKey, '2026-10-19');
  const next = L.syncCalendarWeek(s, '2026-10-21');
  eq([next.weekKey, next.checks, next.short, next.overloaded], ['2026-10-19', {}, {}, false]);
  const c = L.normalizeState({ weekKey: '2026-10-12', cardio: { 2: 'rope', 4: 'malo' } }, '2026-10-21');
  eq(c.cardio, { 2: 'rope' });
  eq(L.syncCalendarWeek(c, '2026-10-21').cardio, {});
});
test('Peso promedio semanal', () => {
  eq(L.weeklyAverages([{ date: '2026-10-19', weight: 80 }, { date: '2026-10-21', weight: 81 }, { date: '2026-10-27', weight: 79 }]),
    [{ monday: '2026-10-19', avg: 80.5, n: 2 }, { monday: '2026-10-26', avg: 79, n: 1 }]);
});

console.log(`\n${passed} correctos, ${failed} fallidos\n`);
process.exit(failed ? 1 : 0);
