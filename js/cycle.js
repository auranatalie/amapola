// Amapola — lógica del ciclo: fechas, periodos y predicciones.
// No toca el DOM, así se puede probar con `node --test`.
// Las fechas se manejan como texto 'AAAA-MM-DD' y, por dentro, como número de día.

const DAY_MS = 86400000;
const pad = n => String(n).padStart(2, '0');

export const toNum = s => {
  const [y, m, d] = s.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
};
export const fromNum = n => {
  const t = new Date(n * DAY_MS);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
};
export const addDays = (s, k) => fromNum(toNum(s) + k);
export const diffDays = (a, b) => toNum(a) - toNum(b);
export const todayStr = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isDate = s =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && fromNum(toNum(s)) === s;

const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const stdev = a => {
  const m = mean(a);
  return Math.sqrt(mean(a.map(x => (x - m) ** 2)));
};

// Último día de un periodo. Si sigue en curso (end = null), llega hasta hoy.
export function effEnd(p, today) {
  if (p.end) return p.end;
  return toNum(today) >= toNum(p.start) ? today : p.start;
}

// Ordena, limpia y une periodos que se cruzan o se tocan.
// Solo el último periodo puede quedar "en curso".
export function normalize(periods) {
  const list = (periods || [])
    .filter(p => p && isDate(p.start) && (p.end == null || isDate(p.end)))
    .map(p => ({ start: p.start, end: p.end ?? null }))
    .sort((a, b) => toNum(a.start) - toNum(b.start));
  const out = [];
  for (const p of list) {
    if (p.end && toNum(p.end) < toNum(p.start)) p.end = p.start;
    const last = out[out.length - 1];
    if (last) {
      if (last.end == null) {
        // Un periodo abierto seguido de otro: se cierra antes del siguiente.
        last.end = fromNum(Math.min(toNum(p.start) - 1, toNum(last.start) + 6));
      }
      const lastEnd = toNum(last.end);
      if (toNum(p.start) <= lastEnd + 1) {
        last.end = p.end == null ? null : fromNum(Math.max(lastEnd, toNum(p.end)));
        continue;
      }
    }
    out.push(p);
  }
  return out;
}

// Calcula todo lo que la app muestra: promedios, día del ciclo, predicciones
// y un mapa de marcas por día para el calendario y el anillo.
export function analyze(periodsIn, settings = {}, today = todayStr()) {
  const s = { cycleLength: 28, periodLength: 5, luteal: 14, ...settings };
  const periods = normalize(periodsIn).filter(p => toNum(p.start) <= toNum(today));
  const T = toNum(today);
  const res = { today, periods, empty: periods.length === 0, cycles: [], marks: new Map() };
  if (res.empty) return res;

  const starts = periods.map(p => toNum(p.start));
  for (let i = 1; i < periods.length; i++) {
    const len = starts[i] - starts[i - 1];
    res.cycles.push({ start: periods[i - 1].start, len, valid: len >= 18 && len <= 60 });
  }
  const valid = res.cycles.filter(c => c.valid).slice(-6).map(c => c.len);
  const closed = periods
    .filter(p => p.end != null)
    .slice(-6)
    .map(p => toNum(p.end) - toNum(p.start) + 1)
    .filter(n => n <= 15);

  res.basedOn = valid.length;
  res.avgCycle = valid.length ? Math.round(mean(valid)) : s.cycleLength;
  res.sd = valid.length >= 2 ? stdev(valid) : null;
  res.minCycle = valid.length ? Math.min(...valid) : null;
  res.maxCycle = valid.length ? Math.max(...valid) : null;
  res.avgPeriod = closed.length ? Math.round(mean(closed)) : s.periodLength;
  res.spread = valid.length >= 2 ? Math.min(7, Math.max(1, Math.ceil(res.sd))) : 3;

  const last = periods[periods.length - 1];
  const S = starts[starts.length - 1];
  const lastEnd = toNum(effEnd(last, today));
  res.lastStart = last.start;
  res.ongoing = last.end == null;
  res.cycleDay = T - S + 1;
  res.inPeriod = T >= S && T <= lastEnd;
  res.periodDay = res.inPeriod ? T - S + 1 : null;

  const expected = S + res.avgCycle;
  res.late = !res.inPeriod && T > expected ? T - expected : 0;
  const nextStart = res.late ? T + 1 : expected;
  res.nextStart = fromNum(nextStart);
  res.daysUntil = nextStart - T;
  res.nextLow = fromNum(Math.max(T + 1, nextStart - res.spread));
  res.nextHigh = fromNum(nextStart + res.spread);

  // Ciclos futuros previstos (con su ventana fértil).
  res.predicted = [];
  for (let k = 0; k < 6; k++) {
    const st = nextStart + k * res.avgCycle;
    const ov = (k === 0 ? expected : st) - s.luteal;
    res.predicted.push({
      start: fromNum(st),
      end: fromNum(st + res.avgPeriod - 1),
      low: fromNum(Math.max(T + 1, st - res.spread - Math.floor(k / 2))),
      high: fromNum(st + res.spread + Math.floor(k / 2)),
      ovulation: fromNum(ov),
      fertileStart: fromNum(ov - 5),
      fertileEnd: fromNum(ov + 1),
    });
  }

  const mark = (n, patch) => res.marks.set(n, { ...(res.marks.get(n) || {}), ...patch });
  const markFertile = (ov, past) => {
    for (let d = ov - 5; d <= ov + 1; d++) {
      mark(d, { fertile: d >= ov - 2 && d <= ov ? 'alta' : 'media', ov: d === ov, est: past });
    }
  };

  // Ventanas fértiles estimadas de ciclos pasados (entre dos periodos reales).
  for (let i = 1; i < starts.length; i++) {
    const ov = starts[i] - s.luteal;
    if (ov - 5 > starts[i - 1] && res.cycles[i - 1].valid) markFertile(ov, true);
  }
  // Ventanas del ciclo actual y los siguientes.
  for (const p of res.predicted) markFertile(toNum(p.ovulation), false);

  // Periodos previstos.
  for (const p of res.predicted) {
    for (let d = toNum(p.start); d <= toNum(p.end); d++) mark(d, { predPeriod: true });
  }
  // Lo que falta del periodo en curso.
  if (res.ongoing && res.inPeriod) {
    for (let d = T + 1; d <= S + res.avgPeriod - 1; d++) mark(d, { predPeriod: true });
  }
  // Periodos registrados (tienen prioridad sobre todo lo demás).
  for (const p of periods) {
    const e = toNum(effEnd(p, today));
    for (let d = toNum(p.start); d <= e; d++) mark(d, { period: true, predPeriod: false });
  }

  // Ventana fértil que viene (o la actual).
  res.fertile = res.predicted.find(p => toNum(p.fertileEnd) >= T) || null;
  return res;
}

export const dayMarks = (res, date) => (res.marks && res.marks.get(toNum(date))) || {};

// Prende o apaga un día de periodo. Une o parte periodos según haga falta.
export function setPeriodDay(periodsIn, date, on, today) {
  const ps = normalize(periodsIn).map(p => ({ ...p }));
  const D = toNum(date);
  const T = toNum(today);
  const idx = ps.findIndex(p => D >= toNum(p.start) && D <= toNum(effEnd(p, today)));
  if (on) {
    if (idx >= 0 || D > T) return ps;
    ps.push({ start: date, end: date });
    return normalize(ps);
  }
  if (idx < 0) return ps;
  const p = ps[idx];
  const S = toNum(p.start);
  const E = toNum(effEnd(p, today));
  if (S === E) ps.splice(idx, 1);
  else if (D === S) p.start = fromNum(S + 1);
  else if (D === E) p.end = fromNum(E - 1);
  else ps.splice(idx, 1, { start: p.start, end: fromNum(D - 1) }, { start: fromNum(D + 1), end: p.end });
  return normalize(ps);
}

// "Me llegó": abre un periodo en curso desde esa fecha.
export function startPeriod(periodsIn, date, today) {
  if (toNum(date) > toNum(today)) return normalize(periodsIn);
  const ps = normalize(periodsIn);
  const inside = ps.find(p => toNum(date) >= toNum(p.start) && toNum(date) <= toNum(effEnd(p, today)));
  if (inside) return ps;
  return normalize([...ps, { start: date, end: null }]);
}

// "Se me acabó": cierra el periodo en curso (o el más reciente) en esa fecha.
export function endPeriod(periodsIn, date, today) {
  const ps = normalize(periodsIn).map(p => ({ ...p }));
  const D = Math.min(toNum(date), toNum(today));
  for (let i = ps.length - 1; i >= 0; i--) {
    if (toNum(ps[i].start) <= D) {
      ps[i].end = fromNum(D);
      return normalize(ps);
    }
  }
  return ps;
}

// Recordatorios que vienen. `date` = día en que se avisa; `until` = hasta cuándo sigue vigente.
export function reminders(res, st, today) {
  if (res.empty) return [];
  const T = toNum(today);
  const out = [];
  if (st.remindPeriod && !res.late) {
    for (const p of res.predicted.slice(0, 3)) {
      const start = toNum(p.start);
      if (start < T) continue;
      out.push({ id: `p-${p.start}`, kind: 'period', date: fromNum(start - st.remindDays), until: p.start, target: p.start });
    }
  }
  if (st.remindFertile) {
    for (const p of res.predicted.slice(0, 3)) {
      if (toNum(p.fertileEnd) < T) continue;
      out.push({ id: `f-${p.fertileStart}`, kind: 'fertile', date: fromNum(toNum(p.fertileStart) - 1), until: p.fertileEnd, target: p.fertileStart, end: p.fertileEnd });
    }
  }
  return out;
}
