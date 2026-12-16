'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');

const ctx = (foot, week) => ({ phase: L.phaseForWeek(week || 2), week: week || 2, foot, date: '2027-01-20' });
const names = s => s.rows.map(r => r.name);

test('Etapa del pie: cambia flexiones, saltos, búlgara, zancada y gemelos', () => {
  const a1 = L.buildWeights('A', ctx(1));
  assert.ok(names(a1).includes('Flexiones con rodillas apoyadas'));
  const c1 = L.buildWeights('C', ctx(1));
  assert.ok(!c1.rows.some(r => r.id === 'A2'), 'etapa 1: sin saltos');
  assert.ok(names(c1).includes('Puente de glúteo a dos piernas'));
  const c3 = L.buildWeights('C', ctx(3));
  assert.ok(names(c3).includes('Salto al cajón bajo: sube saltando y baja caminando'));
  const c4 = L.buildWeights('C', ctx(4));
  assert.ok(names(c4).includes('Salto al cajón'));
  assert.ok(names(c4).includes('Zancada caminando con mancuernas'));
  const b2 = L.buildWeights('B', ctx(2));
  assert.ok(names(b2).includes('Búlgara sin peso, rango corto'));
  assert.ok(names(b2).includes('Gemelos a dos piernas, lento'));
  const b1 = L.buildWeights('B', ctx(1));
  assert.equal(b1.rows.find(r => r.id === 'C2').reps, '30 s');
});

test('Semanas 9–10: saltos solo si el pie lo permite', () => {
  assert.ok(!L.buildWeights('C', ctx(2, 9)).rows.some(r => r.id === 'A2'));
  assert.ok(L.buildWeights('C', ctx(4, 9)).rows.some(r => r.id === 'A2'));
});

test('Prueba del pie de 3 preguntas', () => {
  assert.equal(L.footStageFromAnswers([false]), 1);
  assert.equal(L.footStageFromAnswers([true, false]), 2);
  assert.equal(L.footStageFromAnswers([true, true, false]), 3);
  assert.equal(L.footStageFromAnswers([true, true, true]), 4);
  assert.equal(L.footStageFromAnswers([true]), null);
});

test('Sugerencias del pie: subir tras 3 sesiones buenas, bajar si empeora', () => {
  const e = (pain, morning) => ({ date: '2026-12-20', pain, morning, stage: 3 });
  assert.equal(L.footSuggestion([e(2, 'igual'), e(3, 'mejor')], 3).dir, 0);
  assert.equal(L.footSuggestion([e(2, 'igual'), e(3, 'mejor'), e(1, 'igual')], 3).dir, 1);
  assert.equal(L.footSuggestion([e(2, 'igual'), e(5, 'igual')], 3).dir, -1);
  assert.equal(L.footSuggestion([e(1, 'peor')], 3).dir, -1);
  assert.equal(L.footSuggestion([], 3), null);
});

test('Cuello: etapa A del 17 dic al 13 ene, B desde el 14 ene', () => {
  assert.equal(L.neckStage('2026-12-16'), null);
  assert.equal(L.neckStage('2026-12-17'), 'A');
  assert.equal(L.neckStage('2027-01-13'), 'A');
  assert.equal(L.neckStage('2027-01-14'), 'B');
  assert.equal(L.buildWeights('A', Object.assign(ctx(3), { date: '2027-01-14' })).neck.stage, 'B');
});

test('Movilidad: la progresión cambia por fechas', () => {
  assert.equal(L.mobilityPeriod('2027-01-17'), 1);
  assert.equal(L.mobilityPeriod('2027-01-18'), 2);
  assert.equal(L.mobilityPeriod('2027-02-08'), 3);
  const base = L.PLAN.mobility.routines.find(r => r.id === 'base');
  assert.equal(L.routineDose(base.items[0], base, 1).text, '2 × 30 s por lado');
  assert.equal(L.routineDose(base.items[0], base, 3).text, '2 × 60 s por lado');
  const steps = L.routineSteps('base', 1, false);
  assert.ok(steps.some(s => s.label.endsWith('lado derecho')), 'avanza por lado');
  assert.ok(steps.some(s => s.kind === 'reps'));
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

test('Ajuste de calorías con el promedio semanal', () => {
  const w = (m, avg) => ({ monday: m, avg });
  assert.equal(L.kcalAdjustment([w('2027-01-04', 80), w('2027-01-11', 79.3)], false).delta, 150);
  assert.equal(L.kcalAdjustment([w('2027-01-04', 80), w('2027-01-11', 79.7)], false).delta, 0);
  assert.equal(L.kcalAdjustment([w('a', 80), w('b', 80), w('c', 80.1)], false).delta, -150);
  assert.equal(L.kcalAdjustment([w('a', 80), w('b', 79)], true).delta, 0);
});

test('Fuerza: sube 2,5 kg o 5 kg al llegar al tope del rango', () => {
  const c = { phase: L.phaseForWeek(2) };
  assert.equal(L.liftSuggestion('banca', { kg: 70, reps: 8 }, c).up, 2.5);
  assert.equal(L.liftSuggestion('muerto', { kg: 120, reps: 8 }, c).up, 5);
  assert.equal(L.liftSuggestion('banca', { kg: 70, reps: 6 }, c).up, 0);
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
