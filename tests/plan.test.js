'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');

const st = iso => L.programStatus(iso, null);

test('Fase y semana por fecha', () => {
  const cases = [
    ['2026-12-16', 0, 'R', 'active'],
    ['2026-12-27', 0, 'R', 'active'],
    ['2026-12-28', 1, 'W1', 'active'],
    ['2027-01-18', 4, 'W4', 'active'],
    ['2027-02-08', 7, 'W7', 'active'],
    ['2027-02-22', 9, 'W9', 'active'],
    ['2027-03-13', 11, 'W11', 'active'],
    ['2027-03-15', 11, 'W11', 'completed']
  ];
  for (const [iso, week, phase, status] of cases) {
    const s = st(iso);
    assert.equal(s.week, week, iso);
    assert.equal(s.phase.id, phase, iso);
    assert.equal(s.status, status, iso);
  }
  assert.equal(st('2026-12-10').status, 'before');
  assert.equal(L.weekNumber('2027-01-25'), 5);
  assert.equal(L.weekNumber('2027-02-07'), 6);
});

test('Semana elegida a mano tiene prioridad sobre la fecha', () => {
  const s = L.programStatus('2027-03-20', 6);
  assert.deepEqual([s.week, s.status, s.manual, s.phase.id], [6, 'active', true, 'W5']);
});

test('La fecha de hoy se calcula en America/Lima', () => {
  // 17 dic 03:00 UTC = 16 dic 22:00 en Lima (UTC−5)
  assert.equal(L.todayISO(new Date('2026-12-17T03:00:00Z')), '2026-12-16');
  assert.equal(L.todayISO(new Date('2026-12-17T05:30:00Z')), '2026-12-17');
});

test('Intervalos según la semana y el pie', () => {
  const iv = (week, foot, extra) => L.intervalPlan(Object.assign({ week, foot }, extra));
  assert.ok(iv(0, 2).none, 'reentrada con etapa 2: sin intervalos');
  assert.deepEqual([iv(0, 3).n, iv(0, 3).min], [3, 4]);
  assert.deepEqual([iv(1, 3).n, iv(1, 3).min], [4, 4]);
  assert.deepEqual([iv(4, 3).n, iv(4, 3).min], [3, 4]);
  assert.deepEqual([iv(5, 3).min, iv(6, 3).min, iv(7, 3).min], [5, 6, 6]);
  assert.equal(iv(9, 3).modality, 'Rounds al saco a ritmo de pelea sostenido');
  assert.equal(iv(2, 1).modality, 'Golpes al saco de pie, sin patadas');
  assert.equal(iv(2, 3).modality, 'Cuerda o golpes al saco (sin intervalos de carrera todavía)');
  assert.ok(iv(11, 4).free, 'semana 11: intervalos libres');
  assert.ok(iv(2, 3, { lowSleep: true }).none, 'dormí menos de 6 h: sin intervalos');
  assert.deepEqual([iv(6, 3, { deload: true }).n, iv(6, 3, { deload: true }).min], [3, 6], 'descarga adelantada: un intervalo menos');
});

test('Temporizador de intervalos: 10 min, N bloques con 3 min de recuperación y 5 min', () => {
  const steps = L.intervalSteps(L.intervalPlan({ week: 1, foot: 3 }));
  assert.equal(steps[0].seconds, 600);
  assert.equal(steps[steps.length - 1].seconds, 300);
  assert.equal(steps.filter(s => s.kind === 'work').length, 4);
  assert.equal(steps.filter(s => s.kind === 'rest').length, 3);
  assert.ok(steps.filter(s => s.kind === 'rest').every(s => s.seconds === 180));
});

const ctx = (week, extra) => Object.assign({ phase: L.phaseForWeek(week), week, foot: 3, date: '2027-01-20' }, extra);
const row = (s, id) => s.rows.find(r => r.id === id);

test('Reentrada: 3 series por ejercicio, RIR 3', () => {
  const a = L.buildWeights('A', ctx(0));
  assert.ok(a.rows.every(r => r.sets === 3));
  assert.equal(row(a, 'A1').rir, 'RIR 3');
  assert.equal(row(a, 'A2').name, 'Flexiones normales, bajando en 3 s', 'reentrada: flexiones normales');
  assert.equal(row(L.buildWeights('A', ctx(1)), 'A2').name, 'Flexiones pliométricas (las manos despegan)');
});

test('Pesas A con press landmine y B con rotación landmine, como en el plan', () => {
  const a = L.buildWeights('A', ctx(2));
  assert.deepEqual(a.rows.map(r => r.id), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2', 'E']);
  assert.equal(row(a, 'C1').name, 'Press landmine a una mano');
  assert.equal(L.rowText(row(a, 'C1')), '3 × 8–10 por brazo');
  assert.ok(row(a, 'C1').how.includes('esquina'));
  assert.equal(L.rowText(row(a, 'A1')), '4 × 4–6');
  const b = L.buildWeights('B', ctx(2));
  assert.equal(row(b, 'H').name, 'Rotación landmine (giro de tronco)');
  assert.equal(L.rowText(row(L.buildWeights('C', ctx(2)), 'A1')), '4 × 3–5');
});

test('Semanas 1–3 completas; semana 4 y 8 la mitad de las series', () => {
  assert.equal(row(L.buildWeights('A', ctx(2)), 'A1').sets, 4);
  assert.equal(row(L.buildWeights('A', ctx(4)), 'A1').sets, 2);
  assert.equal(row(L.buildWeights('A', ctx(4)), 'B2').sets, 2);
  assert.equal(row(L.buildWeights('C', ctx(8)), 'A1').rir, 'misma carga');
});

test('Semanas 5–6: +1 serie solo en el principal; semanas 9–10: 5 × 3', () => {
  const a = L.buildWeights('A', ctx(5));
  assert.equal(row(a, 'A1').sets, 5);
  assert.equal(row(a, 'B1').sets, 4);
  const b = L.buildWeights('B', ctx(10));
  assert.deepEqual([row(b, 'A').sets, row(b, 'A').reps, row(b, 'A').rir], [5, '3', 'RIR 2']);
});

test('Semana 7: pares pesado + explosivo', () => {
  const c = L.buildWeights('C', ctx(7));
  assert.ok(row(c, 'A1').notes.some(n => n.startsWith('Par pesado')));
  assert.ok(row(c, 'A2').notes.some(n => n.startsWith('Par pesado')));
});

test('Dormí menos de 6 h: la mitad de las series', () => {
  assert.equal(row(L.buildWeights('A', ctx(2, { lowSleep: true })), 'A1').sets, 2);
});

test('C corta y C a RIR 3 sin saltos', () => {
  const short = L.buildWeights('C', ctx(2, { variant: 'short' }));
  assert.deepEqual(short.rows.map(r => r.id), ['A1', 'B', 'D']);
  assert.ok(short.rows.every(r => r.sets === 3));
  const exc = L.buildWeights('C', ctx(2, { variant: 'exception' }));
  assert.ok(!exc.rows.some(r => r.id === 'A2'), 'sin saltos');
  assert.equal(row(exc, 'A1').rir, 'RIR 3');
});

test('Descanso total y calorías a mantenimiento en semanas 4, 8 y 11', () => {
  assert.deepEqual([1, 4, 8, 11].map(w => L.isMaintenanceWeek(w, false)), [false, true, true, true]);
  assert.ok(L.isMaintenanceWeek(2, true), 'descarga pedida');
});
