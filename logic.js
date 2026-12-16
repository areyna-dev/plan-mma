/* Lógica pura de "Mi Plan MMA": sin DOM. La usan app.js (navegador) y los tests (node --test). */
(function (root) {
  'use strict';
  const PLAN = (typeof module !== 'undefined' && module.exports) ? require('./data/plan.js') : root.PLAN;

  const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const DAYS_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const DAYS_LOWER = DAYS.map(d => d.toLowerCase());

  /* ================= Fechas (America/Lima) ================= */
  function todayISO(date, tz) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz || PLAN.meta.tz, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(date || new Date());
    const get = t => parts.find(p => p.type === t).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
  const isValidISO = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'));
  const isoToUTC = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
  const addDays = (iso, n) => new Date(isoToUTC(iso) + n * 86400000).toISOString().slice(0, 10);
  const daysBetween = (a, b) => Math.round((isoToUTC(b) - isoToUTC(a)) / 86400000);
  const dayIndex = iso => (new Date(isoToUTC(iso)).getUTCDay() + 6) % 7; // 0 = lunes
  const mondayOf = iso => addDays(iso, -dayIndex(iso));

  /* ================= Fases y semana del programa ================= */
  // -1 = antes del plan, 0 = reentrada, 1..11 = semanas, 99 = plan completado
  function weekNumber(iso) {
    if (iso < PLAN.meta.start) return -1;
    if (iso > PLAN.meta.end) return 99;
    if (iso < PLAN.meta.week1) return 0;
    return Math.floor(daysBetween(PLAN.meta.week1, iso) / 7) + 1;
  }
  const phaseForWeek = w => PLAN.phases.find(p => w >= p.weeks[0] && w <= p.weeks[1]) || PLAN.phases[0];
  const weekLabel = w => (w === 0 ? 'Reentrada' : `Semana ${w}`);

  function programStatus(iso, manualWeek) {
    const raw = weekNumber(iso);
    const manual = Number.isInteger(manualWeek) && manualWeek >= 0 && manualWeek <= 11;
    let week = manual ? manualWeek : raw;
    let status = 'active';
    if (!manual && raw === -1) { status = 'before'; week = 0; }
    if (!manual && raw === 99) { status = 'completed'; week = 11; }
    const phase = phaseForWeek(week);
    return { week, raw, manual, status, phase, label: weekLabel(week) };
  }

  /* Calorías a mantenimiento en semanas 4, 8 y 11 (y en una descarga pedida). */
  const isMaintenanceWeek = (week, deload) => !!deload || PLAN.food.maintenanceWeeks.includes(week);

  function neckStage(iso) {
    const A = PLAN.neck.stages.A;
    if (iso < A.from) return null;
    return iso <= A.to ? 'A' : 'B';
  }

  /* Texto de esfuerzo de la etapa A (mitad las 2 primeras semanas, luego 70–80%). */
  function neckEffort(iso) {
    const st = neckStage(iso);
    const ef = st && PLAN.neck.stages[st].effort;
    if (!ef) return null;
    const hit = ef.find(e => !e.until || iso <= e.until);
    return hit ? hit.text : null;
  }

  function mobilityPeriod(iso) {
    const p = PLAN.mobility.periods;
    if (iso <= p[0].to) return 1;
    if (iso <= p[1].to) return 2;
    return 3;
  }

  /* ================= Intervalos ================= */
  function intervalPlan(o) {
    const week = o.week, foot = o.foot || PLAN.foot.defaultStage;
    if (o.lowSleep) return { none: true, reason: 'Dormiste menos de 6 h: hoy sin intervalos.' };
    const base = PLAN.intervals[week];
    if (!base) return { none: true, reason: 'Sin intervalos esta semana.' };
    if (base.minFoot && foot < base.minFoot) return { none: true, reason: 'En la reentrada los intervalos solo van en etapa del pie 3 o 4.' };
    /* Descarga adelantada (botón de Recuperación): un intervalo menos. */
    const n = o.deload ? Math.max(2, base.n - 1) : base.n;
    const s = PLAN.intervalShape;
    const bag = !!base.bag && !o.deload;
    const modality = bag ? PLAN.cardio.bagRounds : PLAN.cardio.modalityByFoot[foot];
    return { none: false, n, min: base.min, warm: s.warm, rec: s.rec, cool: s.cool, modality, bag, free: !!base.free,
      total: s.warm + n * base.min + (n - 1) * s.rec + s.cool };
  }

  function intervalSteps(p) {
    if (!p || p.none) return [];
    const C = PLAN.cardio;
    const out = [{ kind: 'easy', label: 'Calentamiento', detail: C.warmDetail, seconds: p.warm * 60 }];
    for (let i = 1; i <= p.n; i++) {
      out.push({ kind: 'work', label: `Bloque ${i} de ${p.n}`, detail: p.modality, seconds: p.min * 60 });
      if (i < p.n) out.push({ kind: 'rest', label: 'Recuperación activa', detail: `Siguiente: bloque ${i + 1} de ${p.n}`, seconds: p.rec * 60 });
    }
    out.push({ kind: 'easy', label: 'Vuelta a la calma', detail: C.coolDetail, seconds: p.cool * 60 });
    return out;
  }

  /* ================= Pesas: prescripción ================= */
  const topOfRange = reps => { const m = String(reps).match(/(\d+)(?!.*\d)/); return m ? Number(m[1]) : null; };

  function prescribe(row, ctx) {
    const phase = ctx.phase;
    let sets = row.sets, reps = row.reps, rir = phase.rir;
    const mode = ctx.deload ? 'half' : phase.sets;
    if (ctx.deload) rir = 'misma carga';
    if (mode === 'three') sets = 3;
    else if (mode === 'half') sets = Math.ceil(row.sets / 2);
    else if (mode === 'mainPlus1' && row.main) sets = row.sets + 1;
    else if (mode === 'power' && row.main) { sets = 5; reps = '3'; }
    if (ctx.variant === 'short') sets = 3;
    if (ctx.variant === 'exception') rir = 'RIR 3';
    if (ctx.lowSleep) sets = Math.ceil(sets / 2);
    return { sets, reps, rir };
  }

  /* La etapa del pie cambia flexiones, saltos, búlgara, zancada y gemelos (tabla del plan). */
  function applyFoot(row, stage, noPlyo) {
    const sw = PLAN.foot.swaps[stage] || {};
    const r = Object.assign({}, row);
    if (!r.kind) return r;
    let name = sw[r.kind], note = sw[r.kind + 'Note'];
    if (!name && r.kind === 'pushup' && noPlyo) { name = PLAN.foot.swaps[1].pushup; note = PLAN.foot.swaps[1].pushupNote; }
    if (!name) return r;
    r.name = name; r.footChanged = true;
    if (note !== undefined) r.note = note;
    if (sw[r.kind + 'Reps']) r.reps = sw[r.kind + 'Reps'];
    if (sw[r.kind + 'Suffix'] !== undefined) r.suffix = sw[r.kind + 'Suffix'];
    if (r.kind === 'pushup') r.explosive = false;
    return r;
  }

  /* variant: null | 'short' (C corta) | 'exception' (C a RIR 3 y sin saltos) */
  function buildWeights(code, ctx) {
    const def = PLAN.sessions[code];
    const c = Object.assign({ foot: PLAN.foot.defaultStage, variant: null }, ctx);
    const notes = [];
    let rows = def.rows.slice();
    if (c.variant === 'short') rows = rows.filter(r => r.short);
    rows = rows.filter(r => !(c.variant === 'exception' && r.kind === 'jump'))
      .map(r => applyFoot(r, c.foot, !!c.phase.noPlyo));
    const pairs = c.phase.pairs && !c.deload && rows.some(r => r.explosive);
    const out = rows.map(r => {
      const p = prescribe(r, c);
      const n = [];
      if (r.note) n.push(r.note);
      if (pairs && (r.main || r.explosive)) n.push(PLAN.pairNote);
      return { id: r.id, name: r.name, sets: p.sets, reps: p.reps, suffix: r.suffix || '', rest: r.rest, restSec: r.restSec,
        rir: r.main ? p.rir : null, notes: n, main: !!r.main, lift: r.lift || null, footChanged: !!r.footChanged, upper: !!r.upper, how: r.how || null };
    });
    let title = `${def.title}`;
    if (c.variant === 'short') { title = 'C corta'; notes.unshift(PLAN.cShort); }
    if (c.variant === 'exception') { notes.unshift(PLAN.cException); }
    const ns = c.date ? neckStage(c.date) : null;
    return { code, title, sub: def.sub, warmup: PLAN.warmup, rows: out, rir: c.variant === 'exception' ? 'RIR 3' : (c.deload ? 'misma carga' : c.phase.rir),
      notes, neck: ns ? { stage: ns, def: PLAN.neck.stages[ns], effort: neckEffort(c.date) } : null };
  }

  const rowText = r => `${r.sets} × ${r.reps}${r.suffix ? ' ' + r.suffix : ''}`;

  /* ================= Planificador de la semana ================= */
  const WEIGHTS = new Set(['A', 'B', 'C', 'Cc']);
  const CARDIO = new Set(['INT', 'AER']);

  function normClasses(cls) {
    const c = cls || {};
    const pick = (arr, allowed) => Array.from(new Set((Array.isArray(arr) ? arr : []).map(Number).filter(d => allowed.includes(d)))).sort((a, b) => a - b);
    return { morning: pick(c.morning, PLAN.classes.morningDays), night: pick(c.night, PLAN.classes.nightDays) };
  }

  function piecesFor(n) {
    if (n <= 4) return { pieces: ['A', 'B', 'C', 'INT', 'AER'], aerOptional: false };
    if (n === 5) return { pieces: ['A', 'B', 'C', 'INT'], aerOptional: true };
    return { pieces: ['A', 'Cc'], aerOptional: false };
  }

  const LEVELS = [
    { cBefore: false, cOnClass: false, relax5: false },
    { cBefore: true, cOnClass: false, relax5: false },
    { cBefore: true, cOnClass: true, relax5: false },
    { cBefore: true, cOnClass: true, relax5: true }
  ];

  function scheduleWeek(clsIn) {
    const cls = normClasses(clsIn);
    const am = new Set(cls.morning), pm = new Set(cls.night);
    const has = d => am.has(d) || pm.has(d);
    const both = d => am.has(d) && pm.has(d);
    const mmaDays = [0, 1, 2, 3, 4, 5, 6].filter(has);
    const n = mmaDays.length;
    const warnings = [];
    if (n >= 7) {
      warnings.push({ kind: 'warn', text: 'Falta el día de descanso total: quita una clase.' });
    }
    let { pieces, aerOptional } = piecesFor(n);
    const restCands = [6, 0, 1, 2, 3, 4, 5].filter(d => !has(d));

    const solveWith = (pcs, lv) => {
      const sols = [];
      const hasC = pcs.includes('C');
      for (const r of restCands) {
        const assign = {};
        const used = new Set([r]);
        const rec = i => {
          if (i === pcs.length) {
            const ev = evaluate(assign, r, lv);
            if (ev) sols.push(ev);
            return;
          }
          const p = pcs[i];
          for (let d = 0; d < 7; d++) {
            if (used.has(d)) continue;
            if (WEIGHTS.has(p) && both(d)) continue;
            if (p === 'C' && has(d) && !lv.cOnClass) continue;
            if (CARDIO.has(p) && both(d)) continue;
            used.add(d); assign[p] = d;
            rec(i + 1);
            used.delete(d); delete assign[p];
          }
        };
        rec(0);
      }
      return sols;
    };

    const evaluate = (assign, r, lv) => {
      const at = Object.assign({}, assign);
      const cDay = at.C !== undefined ? at.C : (at.Cc !== undefined ? at.Cc : null);
      let exception = false;
      // Regla 2: C no va el día antes de MMA (C corta ya es la excepción con 6 días).
      if (at.C !== undefined && has((at.C + 1) % 7)) {
        if (!lv.cBefore) return null;
        exception = true;
      }
      // Regla 3: intervalos no van el día antes de C.
      if (at.INT !== undefined && cDay !== null && (at.INT + 1) % 7 === cDay) return null;
      // Regla 5: máximo 3 días seguidos con doble sesión (MMA + pesas, intervalos o aeróbico).
      const extraOn = d => Object.keys(at).some(p => at[p] === d);
      let run = 0, maxRun = 0;
      for (let d = 0; d < 7; d++) {
        if (has(d) && extraOn(d)) { run++; maxRun = Math.max(maxRun, run); } else run = 0;
      }
      if (maxRun > 3 && !lv.relax5) return null;

      let score = 0;
      if (r === 6) score += 3;
      const wDays = Object.keys(at).filter(p => WEIGHTS.has(p)).map(p => at[p]).sort((a, b) => a - b);
      const ordered = ['A', 'B', 'C', 'Cc'].filter(p => at[p] !== undefined).map(p => at[p]);
      if (ordered.every((d, i) => i === 0 || d > ordered[i - 1])) score += 2;
      for (const p of ['INT', 'AER']) if (at[p] !== undefined && am.has(at[p])) score -= 3;
      if (at.INT !== undefined && cDay !== null && (at.INT + 6) % 7 === cDay) score -= 1;
      for (let i = 1; i < wDays.length; i++) if (wDays[i] - wDays[i - 1] === 1) score -= 1;
      for (const d of wDays) if (d === 5) score -= 2;
      if (wDays.length > 1) score += 0.5 * (wDays[wDays.length - 1] - wDays[0]);
      if (exception) score -= 5;
      const key = `${r}|` + Object.keys(at).sort().map(p => `${p}${at[p]}`).join(',');
      return { assign: at, rest: r, score, exception, maxRun, key };
    };

    let level = -1, sols = [];
    const dropped = [];
    if (restCands.length) {
      for (;;) {
        for (let i = 0; i < LEVELS.length; i++) {
          sols = solveWith(pieces, LEVELS[i]);
          if (sols.length) { level = i; break; }
        }
        if (sols.length) break;
        const drop = ['AER', 'INT', 'B'].find(p => pieces.includes(p));
        if (!drop) break;
        pieces = pieces.filter(p => p !== drop);
        dropped.push(drop);
      }
    }
    sols.sort((a, b) => b.score - a.score || (a.key < b.key ? -1 : 1));
    const build = s => buildDays(s, am, pm, n);
    const best = sols.length ? build(sols[0]) : buildDays(null, am, pm, n);
    const alternatives = sols.slice(1, 3).map(build);

    if (level >= 1 && sols[0] && sols[0].exception) {
      const next = DAYS_LOWER[(sols[0].assign.C + 1) % 7];
      warnings.push({ kind: 'warn', rule: 2, text: `No hay forma de poner las pesas C lejos de una clase: quedan el día antes de la clase del ${next}. Hazlas a RIR 3 y sin saltos si esa clase es fuerte.` });
    }
    if (level >= 2) warnings.push({ kind: 'warn', rule: 2, text: 'Las pesas C comparten día con una clase porque no hay otro hueco. Sepáralas al menos 6 h.' });
    if (level >= 3) warnings.push({ kind: 'warn', rule: 5, text: 'Hay más de 3 días seguidos con doble sesión. Si puedes, quita una clase.' });
    const names = { AER: 'aeróbico fácil', INT: 'intervalos', B: 'pesas B' };
    if (dropped.length) warnings.push({ kind: 'warn', text: `No cabe: ${dropped.map(p => names[p]).join(', ')}.` });
    if (n === 6) warnings.push({ kind: 'info', text: 'Con 6 días de MMA: pesas A y C corta, sin intervalos ni aeróbico aparte.' });
    if (aerOptional && !dropped.includes('AER')) warnings.push({ kind: 'info', text: 'Con 5 días de MMA el aeróbico fácil es opcional.' });

    return { classes: cls, n, mmaDays, best, alternatives, warnings, level, dropped, aerOptional, solutions: sols.length };
  }

  function slotFor(code, d, am, pm) {
    const a = am.has(d), p = pm.has(d);
    if (code === 'MMA') return null;
    if (a && !p) return 'tarde';
    if (p && !a) return 'mañana';
    return null;
  }

  function buildDays(sol, am, pm, n) {
    const days = [];
    for (let d = 0; d < 7; d++) days.push({ day: d, am: am.has(d), pm: pm.has(d), items: [], rest: false });
    if (!sol) {
      return { days: days.map(x => Object.assign(x, { text: dayText(x) })), key: 'none', score: 0, rest: null, exception: false };
    }
    days[sol.rest].rest = true;
    for (const p of Object.keys(sol.assign)) {
      const d = sol.assign[p];
      let code = p, variant = null;
      if (p === 'Cc') { code = 'C'; variant = 'short'; }
      if (p === 'C' && sol.exception) variant = 'exception';
      days[d].items.push({ code, variant, slot: slotFor(code, d, am, pm) });
    }
    // Movilidad activa: 1 vez en el día más ligero (más una si queda un día libre).
    const cDay = sol.assign.C !== undefined ? sol.assign.C : sol.assign.Cc;
    const isDouble = d => (am.has(d) || pm.has(d)) && days[d].items.length > 0;
    const cands = [];
    for (let d = 0; d < 7; d++) {
      if (d === sol.rest || isDouble(d) || days[d].items.some(i => CARDIO.has(i.code))) continue;
      let s = 0;
      if (!am.has(d) && !pm.has(d)) s += 2; else if (pm.has(d) && !am.has(d)) s += 1;
      if (cDay !== undefined && (d === cDay || (d + 1) % 7 === cDay)) s += 1;
      if (days[d].items.some(i => WEIGHTS.has(i.code) || i.code === 'C')) s -= 2;
      cands.push({ d, s, free: !am.has(d) && !pm.has(d) && !days[d].items.length });
    }
    cands.sort((a, b) => b.s - a.s || a.d - b.d);
    const movDays = [];
    if (cands.length) movDays.push(cands[0].d);
    const second = cands.slice(1).find(c => c.free && Math.abs(c.d - movDays[0]) > 1);
    if (second) movDays.push(second.d);
    for (const d of movDays) {
      const x = days[d];
      let slot = null;
      if (x.pm && !x.am) slot = 'mañana';
      else if (x.am && !x.pm) slot = 'tarde';
      else if (x.items.some(i => WEIGHTS.has(i.code) || i.code === 'C')) slot = 'tarde';
      x.items.push({ code: 'MOV', variant: null, slot });
    }
    for (const x of days) x.text = dayText(x);
    return { days, key: sol.key, score: sol.score, rest: sol.rest, exception: sol.exception };
  }

  const SLOT_ORDER = { 'mañana': 0, null: 1, 'tarde': 2, 'noche': 3 };

  function itemLabel(it, d) {
    switch (it.code) {
      case 'A': return 'pesas A';
      case 'B': return 'pesas B';
      case 'C':
        if (it.variant === 'short') return 'C corta';
        if (it.variant === 'exception') return `pesas C a RIR 3 y sin saltos si la clase del ${DAYS_LOWER[(d + 1) % 7]} es fuerte`;
        return 'pesas C';
      case 'INT': return 'intervalos';
      case 'AER': return 'aeróbico fácil';
      case 'MOV': return 'movilidad activa';
      default: return it.code;
    }
  }

  function dayText(x) {
    if (x.rest) return 'Descanso total';
    const parts = [];
    if (x.am && x.pm) parts.push({ o: -1, t: 'MMA (mañana y noche)' });
    else if (x.am) parts.push({ o: 0, t: 'MMA' });
    for (const it of x.items) {
      const label = itemLabel(it, x.day);
      parts.push({ o: SLOT_ORDER[it.slot], t: it.slot ? `${label} (${it.slot})` : label });
    }
    if (x.pm && !x.am) parts.push({ o: 3, t: 'MMA (noche)' });
    if (!parts.length) return 'Día libre';
    parts.sort((a, b) => a.o - b.o);
    const s = parts.map(p => p.t).join(' + ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* Comprueba las reglas fijas de una semana generada (para tests y avisos). */
  function checkRules(week) {
    const v = [];
    const has = d => week.days[d].am || week.days[d].pm;
    const rest = week.days.filter(x => x.rest);
    if (rest.length !== 1 || has(rest[0].day) || rest[0].items.length) v.push(1);
    week.days.forEach(x => {
      for (const it of x.items) {
        if (it.code === 'C' && !it.variant && has((x.day + 1) % 7)) v.push(2);
        if ((it.code === 'A' || it.code === 'B' || it.code === 'C') && x.am && x.pm) v.push(4);
        if (it.code === 'INT') {
          const nx = week.days[(x.day + 1) % 7];
          if (nx.items.some(i => i.code === 'C')) v.push(3);
        }
      }
    });
    let run = 0;
    for (const x of week.days) {
      const dbl = has(x.day) && x.items.some(i => i.code !== 'MOV');
      run = dbl ? run + 1 : 0;
      if (run > 3) { v.push(5); break; }
    }
    return Array.from(new Set(v));
  }

  /* ================= Pie ================= */
  function footStageFromAnswers(answers) {
    const qs = PLAN.foot.test.questions;
    for (let i = 0; i < qs.length; i++) {
      if (answers[i] === false) return qs[i].no;
      if (answers[i] !== true) return null;
    }
    return qs[qs.length - 1].yes;
  }

  /* log: [{date, pain, morning, stage}] en orden. Cada etapa define cuántas sesiones buenas hacen falta para subir. */
  function footSuggestion(log, stage) {
    const own = (log || []).filter(e => e.stage === stage);
    const last = own[own.length - 1];
    if (!last) return null;
    if (last.pain > 3 || last.morning === 'peor') return stage > 1 ? { dir: -1, text: `Empeoró: baja a la etapa ${stage - 1}.` } : { dir: 0, text: 'Empeoró: mantén la etapa 1 y revisa las señales para ir al médico.' };
    if (stage >= 4) return { dir: 0, text: 'Estás en la etapa más alta.' };
    const up = PLAN.foot.stages[stage].up;
    let good = 0;
    for (let i = own.length - 1; i >= 0; i--) {
      if (own[i].pain <= up.maxPain && own[i].morning !== 'peor') good++; else break;
    }
    if (good >= up.sessions) return { dir: 1, text: `${good} sesiones con dolor de ${up.maxPain}/10 o menos y sin amanecer peor: puedes subir a la etapa ${stage + 1}.` };
    return { dir: 0, text: `Sesiones buenas seguidas en esta etapa (dolor de ${up.maxPain}/10 o menos): ${good} de ${up.sessions}.` };
  }

  /* ================= Movilidad ================= */
  function routineDose(item, routine, period) {
    const sets = item.sets;
    const side = item.sides ? ' por lado' : '';
    const note = (item.byPeriod && item.byPeriod[period]) || null;
    if (item.seconds) return { sets, seconds: item.seconds, note, text: `${sets} × ${item.seconds} s${side}` };
    return { sets, reps: item.reps, note, text: `${sets} × ${item.reps}${side}` };
  }

  function routineSteps(routineId, period, half) {
    const r = PLAN.mobility.routines.find(x => x.id === routineId);
    if (!r) return [];
    const out = [];
    r.items.forEach(it => {
      const dose = routineDose(it, r, period);
      const sets = half ? 1 : dose.sets;
      for (let s = 1; s <= sets; s++) {
        for (const side of (it.sides ? ['lado izquierdo', 'lado derecho'] : [null])) {
          const label = `${it.name}${side ? ', ' + side : ''}`;
          const detail = `Serie ${s} de ${sets}${dose.reps ? `: ${dose.reps} repeticiones` : ''}${dose.note ? `. ${dose.note}` : ''}`;
          out.push(dose.seconds ? { kind: 'hold', label, detail, seconds: dose.seconds, how: it.how }
            : { kind: 'reps', label, detail, reps: dose.reps, how: it.how });
        }
      }
    });
    return out;
  }

  function neckSteps(stage) {
    const st = PLAN.neck.stages[stage];
    if (!st) return [];
    const out = [];
    st.rows.forEach(r => {
      const parts = r.dirs || (r.sides ? ['lado izquierdo', 'lado derecho'] : [null]);
      for (let s = 1; s <= r.sets; s++) {
        for (const side of parts) {
          const label = `${r.name}${side ? ', ' + side : ''}`;
          out.push(r.seconds ? { kind: 'hold', label, detail: `Serie ${s} de ${r.sets}`, seconds: r.seconds, how: r.how }
            : { kind: 'reps', label, detail: `Serie ${s} de ${r.sets}: ${r.reps} repeticiones`, reps: r.reps, how: r.how });
        }
      }
    });
    return out;
  }

  /* ================= Comida ================= */
  function foodTargets(weightKg, maintenance, maintWeek) {
    const w = Number(weightKg);
    if (!isFinite(w) || w <= 0) return null;
    const F = PLAN.food;
    const M = Number(maintenance) > 0 ? Number(maintenance) : F.maintenance;
    const kcal = maintWeek ? [M, M] : [M - F.deficit[1], M - F.deficit[0]];
    const p = F.protein.map(x => Math.round(x * w));
    const f = F.fat.map(x => Math.round(x * w));
    const carbs = [Math.max(0, Math.round((kcal[0] - 4 * p[1] - 9 * f[1]) / 4)), Math.max(0, Math.round((kcal[1] - 4 * p[0] - 9 * f[0]) / 4))];
    const mid = arr => (arr[0] + arr[1]) / 2;
    const target = {
      kcal: Math.round(mid(kcal)), protein: Math.round(mid(F.protein) * w), fat: Math.round(mid(F.fat) * w)
    };
    target.carbs = Math.max(0, Math.round((target.kcal - 4 * target.protein - 9 * target.fat) / 4));
    return { weight: w, maintenance: M, maintWeek: !!maintWeek, kcal, protein: p, fat: f, carbs, target };
  }

  function weeklyAverages(log) {
    const groups = {};
    for (const e of log || []) {
      if (e.weight == null) continue;
      const k = mondayOf(e.date);
      (groups[k] = groups[k] || []).push(e.weight);
    }
    return Object.keys(groups).sort().map(k => ({ monday: k, avg: Math.round(groups[k].reduce((a, b) => a + b, 0) / groups[k].length * 10) / 10, n: groups[k].length }));
  }

  /* Reglas de ajuste con el promedio semanal de peso. */
  /* avgs: promedios semanales [{monday, avg}]. Reglas del plan:
     - pierdes más de 0,5 kg por semana 2 semanas seguidas: +150;
     - el promedio no se mueve en 2 semanas (desde el 30 dic) o sube más de 0,2 kg en 2 semanas: −150. */
  function kcalAdjustment(avgs, maintWeek) {
    const R = PLAN.food.rules.items;
    const r1 = x => Math.round(x * 10) / 10;
    if (maintWeek) return { delta: 0, text: 'Semana a mantenimiento: no se ajusta.' };
    if (!avgs || avgs.length < 2) return { delta: 0, text: 'Hacen falta 2 semanas de peso para ajustar.' };
    const n = avgs.length;
    const d1 = r1(avgs[n - 1].avg - avgs[n - 2].avg);
    const d0 = n >= 3 ? r1(avgs[n - 2].avg - avgs[n - 3].avg) : null;
    if (d1 < -0.5 && d0 !== null && d0 < -0.5) return { delta: R[0].delta, text: R[0].text, change: d1 };
    if (d1 < -0.5) return { delta: 0, text: 'Bajaste más de 0,5 kg esta semana. Si se repite la próxima, sube 150 kcal.', change: d1 };
    if (d0 !== null && avgs[n - 3].monday >= mondayOf(PLAN.food.countFrom)) {
      const two = r1(avgs[n - 1].avg - avgs[n - 3].avg);
      if (two > 0.2 || (d1 > -0.1 && d0 > -0.1)) return { delta: R[1].delta, text: R[1].text, change: d1 };
    }
    if (d1 > -0.1) return { delta: 0, text: 'El promedio no bajó esta semana. Si tampoco baja la próxima, toca bajar 150 kcal.', change: d1 };
    return { delta: 0, text: 'Vas al ritmo del plan (−0,1 a −0,5 kg por semana): sigue igual.', change: d1 };
  }

  /* Fuerza bajando 2 sesiones seguidas en algún ejercicio (por carga × reps estimada). */
  function strengthDrop(lifts) {
    const e1 = e => Number(e.kg) * (1 + Number(e.reps) / 30);
    for (const l of PLAN.lifts) {
      const own = (lifts || []).filter(e => e.lift === l.id).slice(-3);
      if (own.length === 3 && e1(own[1]) < e1(own[0]) && e1(own[2]) < e1(own[1])) return l.name;
    }
    return null;
  }

  /* ================= Fuerza ================= */
  function liftSuggestion(liftId, entry, ctx) {
    const lift = PLAN.lifts.find(l => l.id === liftId);
    if (!lift || !entry) return null;
    if (ctx && ctx.deload) return { up: 0, text: 'Semana de descarga: mantén la carga.' };
    const row = PLAN.sessions[lift.session].rows.find(r => r.id === lift.row);
    const p = prescribe(row, Object.assign({ phase: phaseForWeek(0) }, ctx));
    const top = topOfRange(p.reps);
    if (top && Number(entry.reps) >= top) return { up: lift.step, text: `Sube ${String(lift.step).replace('.', ',')} kg la próxima vez.` };
    return { up: 0, text: `Sigue con esta carga hasta llegar a ${top} repeticiones en todas las series.` };
  }

  /* ================= Estado guardado ================= */
  function defaultState() {
    return {
      version: 2,
      weekKey: null,
      classes: { morning: PLAN.classes.defaults.morning.slice(), night: PLAN.classes.defaults.night.slice() },
      defaultClasses: { morning: PLAN.classes.defaults.morning.slice(), night: PLAN.classes.defaults.night.slice() },
      manualWeek: null, chosen: null, deloadWeek: null, shift: 0,
      foot: PLAN.foot.defaultStage, footLog: [], kicks: {},
      maintenance: PLAN.food.maintenance, bedtime: PLAN.sleep.bedtimeDefault,
      checks: {}, lowSleep: {},
      log: [], lifts: [], tests: [],
      lastExport: null, newWeek: false
    };
  }

  const num = v => { if (v === null || v === undefined || v === '') return null; const n = Number(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
  const pos = v => { const n = num(v); return n !== null && n > 0 ? n : null; };
  const obj = o => !!o && typeof o === 'object' && !Array.isArray(o);

  function normalizeState(raw, today) {
    const r = obj(raw) ? raw : {};
    const s = defaultState();
    s.weekKey = isValidISO(r.weekKey) ? r.weekKey : null;
    if (obj(r.classes)) s.classes = normClasses(r.classes);
    if (obj(r.defaultClasses)) s.defaultClasses = normClasses(r.defaultClasses);
    const mw = Number(r.manualWeek);
    s.manualWeek = r.manualWeek !== null && r.manualWeek !== undefined && Number.isInteger(mw) && mw >= 0 && mw <= 11 ? mw : null;
    s.chosen = obj(r.chosen) && typeof r.chosen.key === 'string' && typeof r.chosen.classKey === 'string' ? { key: r.chosen.key, classKey: r.chosen.classKey } : null;
    s.deloadWeek = isValidISO(r.deloadWeek) ? r.deloadWeek : null;
    s.shift = Number.isInteger(r.shift) && Math.abs(r.shift) < 3650 ? r.shift : 0;
    s.foot = [1, 2, 3, 4].includes(r.foot) ? r.foot : PLAN.foot.defaultStage;
    s.footLog = Array.isArray(r.footLog) ? r.footLog.filter(e => obj(e) && isValidISO(e.date) && num(e.pain) !== null)
      .map(e => ({ date: e.date, pain: Math.min(10, Math.max(0, num(e.pain))), morning: ['mejor', 'igual', 'peor'].includes(e.morning) ? e.morning : 'igual', stage: [1, 2, 3, 4].includes(e.stage) ? e.stage : s.foot })) : [];
    s.kicks = obj(r.kicks) ? Object.assign({}, r.kicks) : {};
    s.maintenance = pos(r.maintenance) || PLAN.food.maintenance;
    s.bedtime = typeof r.bedtime === 'string' && /^\d{2}:\d{2}$/.test(r.bedtime) ? r.bedtime : PLAN.sleep.bedtimeDefault;
    s.checks = obj(r.checks) ? Object.assign({}, r.checks) : {};
    s.lowSleep = obj(r.lowSleep) ? Object.assign({}, r.lowSleep) : {};
    s.log = Array.isArray(r.log) ? r.log.filter(e => obj(e) && isValidISO(e.date))
      .map(e => ({ date: e.date, weight: pos(e.weight), waist: pos(e.waist), sleep: pos(e.sleep) }))
      .filter(e => e.weight !== null || e.waist !== null || e.sleep !== null)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)) : [];
    s.lifts = Array.isArray(r.lifts) ? r.lifts.filter(e => obj(e) && isValidISO(e.date) && PLAN.lifts.some(l => l.id === e.lift))
      .map(e => ({ date: e.date, lift: e.lift, kg: num(e.kg) || 0, reps: pos(e.reps) || 0 })) : [];
    s.tests = Array.isArray(r.tests) ? r.tests.filter(e => obj(e) && isValidISO(e.date) && ['cardio', 'movilidad'].includes(e.type))
      .map(e => ({ date: e.date, type: e.type, values: obj(e.values) ? e.values : {}, note: typeof e.note === 'string' ? e.note.slice(0, 300) : '' })) : [];
    s.lastExport = isValidISO(r.lastExport) ? r.lastExport : null;
    s.newWeek = !!r.newWeek;
    return syncWeek(s, today);
  }

  /* Cada lunes: clases a su horario por defecto, sin alternativa elegida y casillas viejas fuera. */
  function syncWeek(s, today) {
    const wk = mondayOf(today);
    if (s.weekKey === wk) return s;
    const keep = {};
    const cutoff = addDays(wk, -7);
    for (const k of Object.keys(s.checks)) if (k.slice(0, 10) >= cutoff) keep[k] = s.checks[k];
    const ls = {};
    for (const k of Object.keys(s.lowSleep)) if (k >= cutoff) ls[k] = s.lowSleep[k];
    return Object.assign({}, s, {
      weekKey: wk, checks: keep, lowSleep: ls, chosen: null, newWeek: s.weekKey !== null,
      classes: { morning: s.defaultClasses.morning.slice(), night: s.defaultClasses.night.slice() }
    });
  }

  const classKey = c => `m${c.morning.join('')}n${c.night.join('')}`;

  const api = {
    PLAN, DAYS, DAYS_SHORT, DAYS_LOWER,
    todayISO, isValidISO, isoToUTC, addDays, daysBetween, dayIndex, mondayOf,
    weekNumber, phaseForWeek, weekLabel, programStatus, isMaintenanceWeek, neckStage, mobilityPeriod,
    intervalPlan, intervalSteps, prescribe, applyFoot, buildWeights, rowText, topOfRange,
    normClasses, scheduleWeek, dayText, checkRules, classKey,
    footStageFromAnswers, footSuggestion, routineDose, routineSteps, neckSteps,
    foodTargets, weeklyAverages, kcalAdjustment, strengthDrop, liftSuggestion, neckEffort,
    defaultState, normalizeState, syncWeek
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Logic = api;
})(this);
