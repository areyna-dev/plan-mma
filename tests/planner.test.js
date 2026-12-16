'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');

const texts = cls => L.scheduleWeek(cls).best.days.map(d => d.text);

test('Caso 1: mañanas lun, mié y sáb, sin noches', () => {
  assert.deepEqual(texts({ morning: [0, 2, 5], night: [] }), [
    'MMA + pesas A (tarde)',
    'Intervalos',
    'MMA + pesas B (tarde)',
    'Pesas C + movilidad activa (tarde)',
    'Aeróbico fácil',
    'MMA',
    'Descanso total'
  ]);
});

test('Caso 2: más noches de martes y jueves', () => {
  const r = L.scheduleWeek({ morning: [0, 2, 5], night: [1, 3] });
  assert.deepEqual(r.best.days.map(d => d.text), [
    'MMA + pesas A (tarde)',
    'Intervalos (mañana) + MMA (noche)',
    'MMA + pesas B (tarde)',
    'Movilidad activa (mañana) + MMA (noche)',
    'Pesas C a RIR 3 y sin saltos si la clase del sábado es fuerte',
    'MMA',
    'Descanso total'
  ]);
  assert.ok(r.warnings.some(w => w.rule === 2), 'avisa de la excepción de la regla 2');
});

test('Caso 3: más noche del viernes (6 días)', () => {
  const r = L.scheduleWeek({ morning: [0, 2, 5], night: [1, 3, 4] });
  assert.deepEqual(r.best.days.map(d => d.text), [
    'MMA + pesas A (tarde)',
    'MMA (noche)',
    'MMA',
    'Movilidad activa (mañana) + MMA (noche)',
    'C corta (mañana) + MMA (noche)',
    'MMA',
    'Descanso total'
  ]);
  const codes = r.best.days.flatMap(d => d.items.map(i => i.code));
  assert.ok(!codes.includes('INT') && !codes.includes('AER'), 'sin intervalos ni aeróbico aparte');
});

test('Muestra la mejor semana y 2 alternativas distintas', () => {
  const r = L.scheduleWeek({ morning: [0, 2, 5], night: [] });
  assert.equal(r.alternatives.length, 2);
  const keys = [r.best.key, ...r.alternatives.map(a => a.key)];
  assert.equal(new Set(keys).size, 3);
});

/* Todas las combinaciones: 3 mañanas posibles × 5 noches posibles = 256. */
function* allClasses() {
  for (let m = 0; m < 8; m++) for (let n = 0; n < 32; n++) {
    yield { morning: [0, 2, 5].filter((_, i) => m & (1 << i)), night: [0, 1, 2, 3, 4].filter((_, i) => n & (1 << i)) };
  }
}

test('Propiedad: con 6 días o menos siempre hay 1 descanso total y se cumplen las reglas (o hay aviso)', () => {
  let count = 0;
  for (const cls of allClasses()) {
    const r = L.scheduleWeek(cls);
    assert.ok(r.n <= 6);
    const rest = r.best.days.filter(d => d.rest);
    assert.equal(rest.length, 1, `un descanso total ${JSON.stringify(cls)}`);
    assert.ok(!rest[0].am && !rest[0].pm && rest[0].items.length === 0, 'el descanso no tiene MMA ni pesas');
    const broken = L.checkRules(r.best);
    for (const rule of broken) {
      assert.ok(r.warnings.some(w => w.rule === rule), `regla ${rule} sin aviso en ${JSON.stringify(cls)}`);
    }
    for (const d of r.best.days) {
      if (d.am && d.pm) assert.ok(!d.items.some(i => ['A', 'B', 'C'].includes(i.code)), 'regla 4: sin pesas con dos clases');
    }
    count++;
  }
  assert.equal(count, 256);
});

test('Propiedad: piezas según los días de MMA', () => {
  for (const cls of allClasses()) {
    const r = L.scheduleWeek(cls);
    const codes = r.best.days.flatMap(d => d.items.map(i => (i.variant === 'short' ? 'Cc' : i.code))).filter(c => c !== 'MOV');
    const want = r.n <= 4 ? ['A', 'AER', 'B', 'C', 'INT'] : r.n === 5 ? ['A', 'B', 'C', 'INT'] : ['A', 'Cc'];
    const got = codes.slice().sort();
    const expected = want.filter(p => !r.dropped.includes(p)).sort();
    assert.deepEqual(got, expected, JSON.stringify(cls));
    const mov = r.best.days.filter(d => d.items.some(i => i.code === 'MOV')).length;
    assert.ok(mov >= 1 && mov <= 2, 'movilidad activa 1–2 veces');
  }
});

test('Las clases fuera del horario se ignoran (mañana solo lun, mié, sáb; noche lun–vie)', () => {
  assert.deepEqual(L.normClasses({ morning: [1, 0, 6, 0], night: [5, 6, 2] }), { morning: [0], night: [2] });
});
