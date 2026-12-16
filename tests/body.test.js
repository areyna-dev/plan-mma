'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');

const ctx = (foot, week) => ({ phase: L.phaseForWeek(week || 2), week: week || 2, foot, date: '2027-01-20' });
const names = s => s.rows.map(r => r.name);

test('Etapa del pie: cambios de la tabla del plan', () => {
  const a1 = L.buildWeights('A', ctx(1));
  assert.ok(names(a1).includes('Flexiones normales, bajando en 3 s'));
  const c2 = L.buildWeights('C', ctx(2));
  const sw = c2.rows.find(r => r.id === 'A2');
  assert.equal(sw.name, 'Swing con mancuerna');
  assert.equal(L.rowText(sw), '4 × 8');
  const z = c2.rows.find(r => r.id === 'B');
  assert.equal(z.name, 'Peso muerto rumano a dos piernas');
  assert.equal(z.suffix, '', 'a dos piernas: sin "por pierna"');
  const b1 = L.buildWeights('B', ctx(1));
  assert.equal(b1.rows.find(r => r.id === 'A').name, 'Sentadilla goblet con mancuerna, sin pie en la banca');
  assert.equal(b1.rows.find(r => r.id === 'F').name, 'Gemelos a dos piernas');
  assert.equal(L.buildWeights('C', ctx(3)).rows.find(r => r.id === 'A2').name, 'Salto vertical suave');
  const c4 = L.buildWeights('C', ctx(4));
  assert.ok(names(c4).includes('Salto vertical con contramovimiento'));
  assert.ok(names(c4).includes('Zancada caminando con mancuernas'));
});

test('Semanas 9–10: saltos solo si el pie lo permite', () => {
  assert.equal(L.buildWeights('C', ctx(2, 9)).rows.find(r => r.id === 'A2').name, 'Swing con mancuerna');
  assert.equal(L.buildWeights('C', ctx(4, 9)).rows.find(r => r.id === 'A2').name, 'Salto vertical con contramovimiento');
});

test('Prueba del pie: los 3 pasos del plan', () => {
  assert.equal(L.footStageFromAnswers([false]), 1, 'falla caminar: etapa 1');
  assert.equal(L.footStageFromAnswers([true, false]), 1, 'falla elevaciones: etapa 1');
  assert.equal(L.footStageFromAnswers([true, true, false]), 2, 'falla solo saltitos: etapa 2');
  assert.equal(L.footStageFromAnswers([true, true, true]), 3, 'pasa las 3: etapa 3');
  assert.equal(L.footStageFromAnswers([true]), null);
});

test('Sugerencias del pie: subir según la etapa, bajar si empeora', () => {
  const e = (pain, morning, stage) => ({ date: '2026-12-20', pain, morning, stage });
  assert.equal(L.footSuggestion([e(3, 'igual', 2), e(2, 'mejor', 2)], 2).dir, 1, 'etapa 2: 2 sesiones');
  assert.equal(L.footSuggestion([e(2, 'igual', 3), e(3, 'mejor', 3), e(1, 'igual', 3)], 3).dir, 0, 'etapa 3 pide dolor de 2/10 o menos');
  assert.equal(L.footSuggestion([e(2, 'igual', 3), e(2, 'mejor', 3), e(1, 'igual', 3)], 3).dir, 1);
  assert.equal(L.footSuggestion([e(2, 'igual', 3), e(5, 'igual', 3)], 3).dir, -1);
  assert.equal(L.footSuggestion([e(1, 'peor', 3)], 3).dir, -1);
  assert.equal(L.footSuggestion([], 3), null);
});

test('Cuello: etapa A del 17 dic al 13 ene, B desde el 14 ene', () => {
  assert.equal(L.neckStage('2026-12-16'), null);
  assert.equal(L.neckStage('2026-12-17'), 'A');
  assert.equal(L.neckStage('2027-01-13'), 'A');
  assert.equal(L.neckStage('2027-01-14'), 'B');
  assert.equal(L.buildWeights('A', Object.assign(ctx(3), { date: '2027-01-14' })).neck.stage, 'B');
});

test('Movilidad: dosis del plan y progresión por fechas', () => {
  assert.equal(L.mobilityPeriod('2027-01-17'), 1);
  assert.equal(L.mobilityPeriod('2027-01-18'), 2);
  assert.equal(L.mobilityPeriod('2027-02-08'), 3);
  const base = L.PLAN.mobility.routines.find(r => r.id === 'base');
  assert.equal(L.routineDose(base.items[0], base, 1).text, '2 × 45 s por lado');
  assert.equal(L.routineDose(base.items[0], base, 1).note, null);
  assert.ok(L.routineDose(base.items[0], base, 2).note.includes('PNF'));
  assert.equal(L.routineDose(base.items[1], base, 1).text, '2 × 60 s');
  const steps = L.routineSteps('base', 1, false);
  assert.ok(steps.some(s => s.label.endsWith('lado derecho')), 'avanza por lado');
  assert.ok(steps.some(s => s.kind === 'reps'));
  const neck = L.neckSteps('B');
  assert.equal(neck.filter(s => s.label.startsWith('Isométricos en 4 direcciones')).length, 8, '2 series × 4 direcciones');
  assert.equal(L.neckEffort('2026-12-20'), 'Las 2 primeras semanas, a la mitad de tu esfuerzo.');
  assert.equal(L.neckEffort('2027-01-05'), 'Ahora a 70–80% de tu esfuerzo.');
});

test('Comida: proteína, grasa, carbohidratos y calorías', () => {
  const f = L.foodTargets(80, 2950, false);
  assert.deepEqual(f.protein, [160, 192]);
  assert.deepEqual(f.fat, [64, 80]);
  assert.deepEqual(f.kcal, [2650, 2750]);
  assert.equal(f.target.kcal, 2700);
  assert.equal(f.target.carbs, Math.round((2700 - 4 * 176 - 9 * 72) / 4));
  assert.deepEqual(L.foodTargets(80, 2950, true).kcal, [2950, 2950]);
  assert.equal(L.foodTargets(null, 2950), null);
});

test('Ajuste de calorías con las reglas del plan', () => {
  const w = (m, avg) => ({ monday: m, avg });
  assert.equal(L.kcalAdjustment([w('2027-01-04', 80), w('2027-01-11', 79.3)], false).delta, 0, 'una semana rápida: aún no');
  assert.equal(L.kcalAdjustment([w('2027-01-04', 80), w('2027-01-11', 79.4), w('2027-01-18', 78.8)], false).delta, 150, '2 semanas seguidas: +150');
  assert.equal(L.kcalAdjustment([w('2027-01-04', 80), w('2027-01-11', 80), w('2027-01-18', 80)], false).delta, -150, 'no se mueve en 2 semanas: −150');
  assert.equal(L.kcalAdjustment([w('2027-01-04', 80), w('2027-01-11', 79.8), w('2027-01-18', 80.3)], false).delta, -150, 'sube más de 0,2 kg: −150');
  assert.equal(L.kcalAdjustment([w('2026-12-14', 80), w('2026-12-21', 80), w('2026-12-28', 80)], false).delta, 0, 'cuenta desde el 30 dic');
  assert.equal(L.kcalAdjustment([w('2027-01-04', 80), w('2027-01-11', 79.8), w('2027-01-18', 79.6)], false).delta, 0, 'a ritmo');
  assert.equal(L.kcalAdjustment([w('a', 80), w('b', 79)], true).delta, 0);
});

test('Fuerza que baja 2 sesiones seguidas', () => {
  const e = (kg, reps) => ({ lift: 'banca', kg, reps });
  assert.equal(L.strengthDrop([e(70, 6), e(70, 5), e(67.5, 5)]), 'Press banca');
  assert.equal(L.strengthDrop([e(70, 5), e(70, 6), e(67.5, 5)]), null);
});

test('Fuerza: sube 2,5 kg o 5 kg al llegar al tope del rango', () => {
  const c = { phase: L.phaseForWeek(2) };
  assert.equal(L.liftSuggestion('banca', { kg: 70, reps: 8 }, c).up, 2.5);
  assert.equal(L.liftSuggestion('muerto', { kg: 120, reps: 8 }, c).up, 5);
  assert.equal(L.liftSuggestion('banca', { kg: 70, reps: 5 }, c).up, 0);
  assert.equal(L.liftSuggestion('banca', { kg: 70, reps: 6 }, { phase: c.phase, deload: true }).up, 0, 'en descarga no sube');
});

test('Estado: valores por defecto, datos corruptos y cambio de semana', () => {
  const s = L.normalizeState({ classes: { morning: [9, 2], night: ['x', 1] }, foot: 7, maintenance: 'abc', log: [{ date: 'mal' }, { date: '2026-12-20', weight: '80,5' }] }, '2026-12-21');
  assert.deepEqual(s.classes, { morning: [0, 2, 5], night: [] }, 'semana nueva: horario por defecto');
  assert.equal(s.foot, 3);
  assert.equal(s.maintenance, 2950);
  assert.deepEqual(s.log, [{ date: '2026-12-20', weight: 80.5, waist: null, sleep: null }]);
  const same = L.syncWeek(Object.assign({}, s, { classes: { morning: [0], night: [1] } }), '2026-12-24');
  assert.deepEqual(same.classes, { morning: [0], night: [1] }, 'misma semana: se conservan');
  assert.equal(L.normalizeState('basura', '2026-12-21').version, 2);
});
