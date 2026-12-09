import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/cycle.js';

test('fechas', () => {
  assert.equal(C.addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(C.diffDays('2027-03-01', '2027-02-27'), 2);
  assert.ok(C.isDate('2028-02-29'));
  assert.ok(!C.isDate('2027-02-29'));
});

test('un solo periodo usa 28 días por defecto', () => {
  const a = C.analyze([{ start: '2026-03-31', end: '2026-04-03' }], {}, '2026-04-08');
  assert.equal(a.cycleDay, 9);
  assert.equal(a.avgCycle, 28);
  assert.equal(a.avgPeriod, 4);
  assert.equal(a.nextStart, '2026-04-28');
  assert.equal(a.daysUntil, 20);
  assert.equal(a.fertile.ovulation, '2026-04-14');
  assert.equal(a.fertile.fertileStart, '2026-04-09');
  assert.equal(a.fertile.fertileEnd, '2026-04-15');
  assert.equal(C.dayMarks(a, '2026-04-01').period, true);
  assert.equal(C.dayMarks(a, '2026-04-14').ov, true);
  assert.equal(C.dayMarks(a, '2026-04-12').fertile, 'alta');
  assert.equal(C.dayMarks(a, '2026-04-09').fertile, 'media');
  assert.equal(C.dayMarks(a, '2026-04-28').predPeriod, true);
  assert.equal(C.dayMarks(a, '2026-05-01').predPeriod, true);
  assert.equal(C.dayMarks(a, '2026-05-02').predPeriod, undefined);
});

test('promedio con varios ciclos y rango', () => {
  const ps = [
    { start: '2025-12-01', end: '2025-12-05' },
    { start: '2025-12-31', end: '2026-01-04' },
    { start: '2026-01-31', end: '2026-02-04' },
    { start: '2026-03-01', end: '2026-03-05' },
    { start: '2026-03-31', end: '2026-04-03' },
  ];
  const a = C.analyze(ps, {}, '2026-04-08');
  assert.equal(a.basedOn, 4);
  assert.equal(a.avgCycle, 30); // 30, 31, 29, 30
  assert.equal(a.nextStart, '2026-04-30');
  assert.equal(a.spread, 1);
});

test('retraso', () => {
  const a = C.analyze([{ start: '2026-03-01', end: '2026-03-05' }], {}, '2026-04-01');
  assert.equal(a.late, 3);
  assert.equal(a.nextStart, '2026-04-02');
  assert.deepEqual(C.reminders(a, { remindPeriod: true, remindDays: 2 }, '2026-04-01'), []);
});

test('periodo en curso', () => {
  const ps = C.startPeriod([{ start: '2026-03-01', end: '2026-03-05' }], '2026-03-31', '2026-04-02');
  assert.deepEqual(ps[1], { start: '2026-03-31', end: null });
  const a = C.analyze(ps, {}, '2026-04-02');
  assert.equal(a.inPeriod, true);
  assert.equal(a.periodDay, 3);
  assert.equal(C.dayMarks(a, '2026-04-03').predPeriod, true); // quedan días previstos
  const closed = C.endPeriod(ps, '2026-04-02', '2026-04-02');
  assert.deepEqual(closed[1], { start: '2026-03-31', end: '2026-04-02' });
});

test('marcar y desmarcar días', () => {
  let ps = [{ start: '2026-03-31', end: '2026-04-03' }];
  ps = C.setPeriodDay(ps, '2026-04-04', true, '2026-04-08');
  assert.deepEqual(ps, [{ start: '2026-03-31', end: '2026-04-04' }]);
  ps = C.setPeriodDay(ps, '2026-03-30', true, '2026-04-08');
  assert.deepEqual(ps, [{ start: '2026-03-30', end: '2026-04-04' }]);
  ps = C.setPeriodDay(ps, '2026-04-01', false, '2026-04-08');
  assert.deepEqual(ps, [{ start: '2026-03-30', end: '2026-03-31' }, { start: '2026-04-02', end: '2026-04-04' }]);
  ps = C.setPeriodDay(ps, '2026-04-01', true, '2026-04-08');
  assert.deepEqual(ps, [{ start: '2026-03-30', end: '2026-04-04' }]);
  // No se puede marcar un día futuro
  assert.deepEqual(C.setPeriodDay(ps, '2026-04-19', true, '2026-04-08'), ps);
  // Quitar el único día borra el periodo
  assert.deepEqual(C.setPeriodDay([{ start: '2026-03-31', end: '2026-03-31' }], '2026-03-31', false, '2026-04-08'), []);
});

test('periodo abierto seguido de otro se cierra', () => {
  const ps = C.normalize([{ start: '2026-03-01', end: null }, { start: '2026-03-31', end: '2026-04-03' }]);
  assert.deepEqual(ps, [{ start: '2026-03-01', end: '2026-03-07' }, { start: '2026-03-31', end: '2026-04-03' }]);
});

test('recordatorios', () => {
  const a = C.analyze([{ start: '2026-03-31', end: '2026-04-03' }], {}, '2026-04-08');
  const r = C.reminders(a, { remindPeriod: true, remindDays: 2, remindFertile: true }, '2026-04-08');
  assert.deepEqual(r[0], { id: 'p-2026-04-28', kind: 'period', date: '2026-04-26', until: '2026-04-28', target: '2026-04-28' });
  const f = r.find(x => x.kind === 'fertile');
  assert.equal(f.target, '2026-04-09');
  assert.equal(f.date, '2026-04-08');
});
