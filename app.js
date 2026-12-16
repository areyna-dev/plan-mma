/* Mi Plan MMA: interfaz. Usa window.PLAN (data/plan.js) y window.Logic (logic.js). */
(function () {
  'use strict';
  const L = window.Logic, P = window.PLAN;
  const KEY = 'plan-mma-v2';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (iso, o) => new Date(L.isoToUTC(iso)).toLocaleDateString('es-PE', Object.assign({ timeZone: 'UTC' }, o));
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const fmtDay = iso => cap(fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' }));
  const fmtShort = iso => fmt(iso, { day: 'numeric', month: 'short' }).replace('.', '');
  const num = v => String(v).replace('.', ',');
  const provTag = on => (on ? '<span class="prov" title="Falta plan.md: revisa este contenido">provisional</span>' : '');

  /* ---------- Estado ---------- */
  let storageOk = true;
  function readStore() {
    try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; }
    catch (e) { storageOk = false; return null; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); storageOk = true; }
    catch (e) { storageOk = false; }
  }
  const today = () => L.todayISO();
  let state = L.normalizeState(readStore(), today());
  save();

  const ui = { route: 'hoy', dayIso: null, how: new Set(), wiz: null, confirmReset: false, msg: {} };

  function update(patch) { state = Object.assign({}, state, patch); save(); render(); }
  function sync() { const s = L.syncWeek(state, today()); if (s !== state) { state = s; save(); } }

  /* Fecha del plan: permite reiniciar el plan desplazando las fechas. */
  const eff = iso => L.addDays(iso, -state.shift);
  function ctxFor(iso) {
    const e = eff(iso);
    const status = L.programStatus(e, state.manualWeek);
    return { iso, date: e, status, phase: status.phase, week: status.week,
      deload: state.deloadWeek === L.mondayOf(iso), lowSleep: !!state.lowSleep[iso], foot: state.foot };
  }
  function weekInfo() {
    const sched = L.scheduleWeek(state.classes);
    let week = sched.best, chosen = false;
    if (state.chosen && state.chosen.classKey === L.classKey(sched.classes)) {
      const alt = sched.alternatives.find(a => a.key === state.chosen.key);
      if (alt) { week = alt; chosen = true; }
    }
    const t = today();
    return { t, sched, week, chosen, monday: L.mondayOf(t), todayIdx: L.dayIndex(t) };
  }

  /* ---------- Navegación ---------- */
  const ICONS = {
    hoy: '<rect x="4" y="5" width="18" height="17" rx="3.5"/><path d="M4 10.5h18M9 3v4M17 3v4"/><circle cx="13" cy="16" r="2.2" fill="currentColor" stroke="none"/>',
    semana: '<rect x="3.5" y="4.5" width="19" height="17" rx="3.5"/><path d="M3.5 10h19M3.5 15.5h19M9.8 4.5v17M16.2 4.5v17"/>',
    pie: '<path fill="currentColor" stroke="none" d="M11.8 24.2c-3.5 0-5.4-2.5-5-6.1.4-3.9 2-7.6 5.3-7.6 3.2 0 4.3 3.2 3.9 7-.4 3.8-1 6.7-4.2 6.7z"/><g fill="currentColor" stroke="none"><ellipse cx="8.4" cy="6.4" rx="2" ry="2.4"/><circle cx="12.6" cy="4.8" r="1.7"/><circle cx="16.1" cy="5.6" r="1.45"/><circle cx="18.9" cy="7.6" r="1.25"/><circle cx="20.7" cy="10.4" r="1.05"/></g>',
    progreso: '<path d="M3.5 20.5l6-7 5 4 8-10.5"/><path d="M17 7h5.5v5.5"/>',
    mas: '<circle cx="6" cy="13" r="2" fill="currentColor" stroke="none"/><circle cx="13" cy="13" r="2" fill="currentColor" stroke="none"/><circle cx="20" cy="13" r="2" fill="currentColor" stroke="none"/>'
  };
  const ROUTES = [
    { id: 'hoy', label: 'Hoy', tab: true }, { id: 'semana', label: 'Semana', tab: true }, { id: 'pie', label: 'Pie', tab: true },
    { id: 'progreso', label: 'Progreso', tab: true }, { id: 'mas', label: 'Más', tab: true, sideless: true },
    { id: 'plan', label: 'Plan' }, { id: 'movilidad', label: 'Movilidad' }, { id: 'cuello', label: 'Cuello' },
    { id: 'cardio', label: 'Cardio' }, { id: 'comida', label: 'Comida' }, { id: 'recuperacion', label: 'Recuperación' },
    { id: 'fuentes', label: 'Fuentes' }, { id: 'ajustes', label: 'Ajustes' }
  ];
  const MORE = ['plan', 'movilidad', 'cuello', 'cardio', 'comida', 'recuperacion', 'fuentes', 'ajustes'];

  function renderNav() {
    const r = ui.route, inMore = MORE.includes(r);
    $('#tabbar').innerHTML = ROUTES.filter(x => x.tab).map(x => {
      const cur = x.id === r || (x.id === 'mas' && inMore);
      return `<a class="tab" href="#${x.id}" ${cur ? 'aria-current="page"' : ''}><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[x.id]}</svg>${x.label}</a>`;
    }).join('');
    const side = ROUTES.filter(x => !x.sideless);
    $('#side-list').innerHTML = side.map((x, i) => `${i === 4 ? '<li class="gap" aria-hidden="true"></li>' : ''}<li><a href="#${x.id}" ${x.id === r ? 'aria-current="page"' : ''}>${x.label}</a></li>`).join('');
  }

  function go(route) {
    if (!ROUTES.some(x => x.id === route)) route = 'hoy';
    const changed = ui.route !== route;
    ui.route = route;
    if (route !== 'hoy') ui.dayIso = null;
    render();
    if (changed) { window.scrollTo(0, 0); $('#view').focus({ preventScroll: true }); }
  }
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));

  /* ---------- Piezas comunes ---------- */
  const head = (title, sub, extra) => `<header class="page-head"><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${extra || ''}</header>`;
  const banner = (title, text, opts) => `<div class="banner${opts && opts.warn ? ' warn' : ''}"><strong>${title}</strong>${text ? `<p>${text}</p>` : ''}${opts && opts.btns ? `<div class="btns">${opts.btns}</div>` : ''}</div>`;
  const section = (title, body, opts) => `<section class="section">${title ? `<h2>${title}${provTag(opts && opts.prov)}</h2>` : ''}${opts && opts.note ? `<p class="note">${opts.note}</p>` : ''}${body}</section>`;
  const how = (key, text) => {
    const open = ui.how.has(key);
    return `<div class="how"><button class="linkish" data-action="how" data-key="${esc(key)}" aria-expanded="${open}">¿Cómo se hace?</button>${open ? `<div class="how-box">${esc(text)}</div>` : ''}</div>`;
  };
  const sw = (action, on, label, extra) => `<span class="switch"><input type="checkbox" role="switch" data-action="${action}" ${extra || ''} ${on ? 'checked' : ''} aria-label="${esc(label)}"><i></i></span>`;
  const table = (headRow, rows, currentIdx) => `<div class="table-wrap"><table><thead><tr>${headRow.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr${i === currentIdx ? ' class="is-current"' : ''}>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const hasData = () => state.log.length || state.lifts.length || state.footLog.length || state.tests.length;

  function commonBanners(c) {
    const b = [];
    if (!storageOk) b.push(banner('No se pueden guardar los datos', 'El navegador bloquea el almacenamiento. Lo que cambies se perderá al cerrar.', { warn: true }));
    if (c.status.status === 'before') b.push(banner(`El plan empieza el ${fmtShort(L.addDays(P.meta.start, state.shift))}`, 'Hasta entonces se muestra la reentrada.'));
    if (c.status.status === 'completed') b.push(banner(esc(P.completed), 'Elige cómo seguir.', { btns: '<button class="btn small primary" data-action="restart" data-mode="block">Empezar un bloque nuevo</button><button class="btn small" data-action="restart" data-mode="w1">Reiniciar desde la semana 1</button>' }));
    if (c.status.manual) b.push(banner(`Semana elegida a mano: ${esc(c.status.label)}`, 'La fecha de hoy no cuenta.', { btns: '<button class="btn small" data-action="manual-auto">Volver a la automática</button>' }));
    if (c.deload) b.push(banner('Semana de descarga', esc(P.recovery.deloadText), { btns: '<button class="btn small" data-action="deload-off">Quitar la descarga</button>' }));
    return b.join('');
  }

  /* ---------- Hoy ---------- */
  const SLOT_ORDER = { 'mañana': 0, null: 1, 'tarde': 2, 'noche': 3 };

  function dayBlocks(day) {
    const blocks = [];
    if (day.rest) return [{ code: 'REST' }];
    if (day.am) blocks.push({ code: 'MMA', slot: 'mañana', o: 0 });
    if (day.pm) blocks.push({ code: 'MMA', slot: 'noche', o: 3 });
    day.items.forEach(it => blocks.push(Object.assign({ o: SLOT_ORDER[it.slot] }, it)));
    if (!blocks.length) return [{ code: 'FREE' }];
    return blocks.sort((a, b) => a.o - b.o);
  }

  function viewHoy() {
    sync();
    const w = weekInfo();
    const iso = ui.dayIso || w.t;
    const d = L.dayIndex(iso);
    const inWeek = L.mondayOf(iso) === w.monday;
    const c = ctxFor(iso);
    const tw = thisWeekDay(c.date);
    const day = tw || w.week.days[d];
    const isToday = iso === w.t;
    const pills = [`<span class="pill blue">${esc(c.status.label)}</span>`, `<span class="pill">${esc(c.phase.label === c.status.label ? c.phase.name || '' : c.phase.label)}</span>`];
    if (c.deload) pills.push('<span class="pill amber">Descarga</span>');
    pills.push(`<span class="pill">Pie: etapa ${state.foot}</span>`);
    let h = head(isToday ? 'Hoy' : DAYS(d), esc(fmtDay(iso)), `<div class="phase-line">${pills.filter(p => !p.includes('"pill"></span>')).join('')}</div>`);
    if (!isToday) h += `<p><button class="btn small" data-action="back-today">Volver a hoy</button></p>`;
    h += commonBanners(c);
    if (isToday && state.newWeek) h += banner('Semana nueva', 'Las clases volvieron a tu horario por defecto. Revisa las de esta semana.', { btns: '<a class="btn small primary" href="#semana">Revisar clases</a><button class="btn small" data-action="dismiss-new-week">Están bien</button>' });
    const daysSince = state.lastExport ? L.daysBetween(state.lastExport, w.t) : Infinity;
    if (isToday && hasData() && daysSince >= 7) h += banner('Haz tu copia semanal', 'Tus datos viven solo en este dispositivo. Exporta un archivo y guárdalo.', { btns: '<button class="btn small primary" data-action="export">Exportar datos</button>' });
    if (!inWeek) { h += '<p>Ese día no es de esta semana.</p>'; return h; }

    h += `<p class="today-plan">${esc(tw ? tw.title : day.text)}</p>`;
    if (tw) h += banner('Según tu plan para esta semana', esc(tw.text));
    h += `<div class="group" style="margin-bottom:22px"><label class="row tap"><span class="grow"><span class="title">Dormí menos de 6 h</span><br><span class="meta">Hoy: la mitad de las series y sin intervalos.</span></span>${sw('low-sleep', c.lowSleep, 'Dormí menos de 6 h', `data-iso="${iso}"`)}</label></div>`;

    for (const b of dayBlocks(day)) h += blockHTML(b, c, d);
    h += remindersHTML(c, day);
    return h;
  }
  const DAYS = d => L.DAYS[d];

  /* Del 16 al 20 dic manda la tabla "Esta semana" del plan. */
  function thisWeekDay(date) {
    const r = P.thisWeek.days[date];
    if (!r) return null;
    const items = r.items.map(i => ({ code: i.code, slot: null }));
    const labels = [];
    if (r.am) labels.push('MMA');
    items.forEach(i => labels.push(`pesas ${i.code}`));
    const title = labels.length ? labels.join(' + ').replace(/^p/, 'P') : 'Libre';
    return { am: r.am, pm: false, items, rest: false, text: r.text, title };
  }

  function blockHTML(b, c, d) {
    if (b.code === 'A' || b.code === 'B' || b.code === 'C') return weightsHTML(b, c, d);
    if (b.code === 'INT') return intervalsHTML(c);
    if (b.code === 'AER') return aerobicHTML(c);
    if (b.code === 'MOV') return movHTML(c, b);
    if (b.code === 'MMA') return mmaHTML(c, b);
    if (b.code === 'REST') return simpleHTML('REST', P.other.REST.title, P.other.REST.sub);
    return simpleHTML('REST', P.other.FREE.title, P.other.FREE.sub);
  }

  const sHead = (kind, title, sub, prov) => `<div class="s-head"><span class="s-badge ${kind}" aria-hidden="true"></span><div class="grow"><h2>${esc(title)}${provTag(prov)}</h2>${sub ? `<p class="s-sub">${sub}</p>` : ''}</div></div>`;
  const chk = (key, label, sub) => {
    const on = !!state.checks[key];
    return `<label class="row tap${on ? ' is-done' : ''}"><span class="check"><input type="checkbox" data-action="check" data-key="${esc(key)}" ${on ? 'checked' : ''}></span><span class="grow"><span class="title">${esc(label)}</span>${sub ? `<br><span class="meta">${sub}</span>` : ''}</span></label>`;
  };

  function weightsHTML(b, c, d) {
    const s = L.buildWeights(b.code, { phase: c.phase, week: c.week, deload: c.deload, lowSleep: c.lowSleep, foot: c.foot, variant: b.variant, date: c.date });
    const base = `${c.iso}|${b.code}`;
    const timing = b.slot === 'tarde' ? P.timing.tarde : b.slot === 'mañana' ? P.timing.manana : '';
    let h = `<section class="session">${sHead('W', s.title, esc([s.sub, timing].filter(Boolean).join('. ')))}`;
    h += `<div class="s-facts"><span class="pill blue">${esc(s.rir)}</span>${c.lowSleep ? '<span class="pill amber">Mitad de series: dormiste poco</span>' : ''}<button class="linkish" data-action="how" data-key="rir" aria-expanded="${ui.how.has('rir')}">¿Qué es RIR?</button></div>`;
    if (ui.how.has('rir')) h += `<div class="how-box" style="margin:-4px 4px 12px">${esc(P.rirTip)}</div>`;
    if (s.notes.length) h += s.notes.map(n => banner(esc(n), '', { warn: true })).join('');
    h += `<div class="group">${chk(`${base}|W`, 'Calentamiento', esc(s.warmup))}`;
    s.rows.forEach((r, i) => {
      const keys = Array.from({ length: r.sets }, (_, k) => `${base}|${r.id}|${k}`);
      const done = keys.filter(k => state.checks[k]).length;
      const next = s.rows[i + 1] ? s.rows[i + 1].name : (s.neck ? 'cuello' : 'fin');
      const meta = [`<div>Descanso: ${esc(r.rest)}</div>`];
      if (r.rir) meta.push(`<div class="hl"><span class="rir">${esc(r.rir)}</span></div>`);
      r.notes.forEach(n => meta.push(`<div>${esc(n)}</div>`));
      h += `<div class="ex${done === r.sets ? ' is-done' : ''}">
        <div class="ex-top"><span class="ex-id">${esc(r.id)}</span><span class="ex-name">${esc(r.name)}${r.footChanged ? '<span class="tag">por el pie</span>' : ''}</span><span class="ex-dose">${esc(L.rowText(r))}</span></div>
        <div class="ex-meta">${meta.join('')}${r.how ? how(`${base}|how|${r.id}`, r.how) : ''}</div>
        <div class="sets" role="group" aria-label="Series de ${esc(r.name)}">${keys.map((k, n) => `<button class="set" data-action="set" data-key="${esc(k)}" data-rest="${r.restSec}" data-next="${esc(next)}" aria-pressed="${!!state.checks[k]}" aria-label="Serie ${n + 1}">${n + 1}</button>`).join('')}</div>
      </div>`;
    });
    h += '</div>';
    if (s.neck) {
      const st = s.neck.def;
      h += `<div class="s-head" style="margin-top:16px"><span class="s-badge MOV" aria-hidden="true"></span><div class="grow"><h2 style="font-size:19px">Cuello, ${esc(st.name.replace('Etapa', 'etapa'))}</h2><p class="s-sub">${esc(st.title)}. ${esc([s.neck.effort, P.neck.safety[0]].filter(Boolean).join(' '))}</p></div></div>`;
      h += `<div class="group">${st.rows.map((r, i) => chk(`${base}|N${i}`, r.name, esc(r.dose))).join('')}<div class="row"><button class="btn small" data-action="start-neck" data-stage="${s.neck.stage}">Temporizador de cuello</button><a class="linkish" href="#cuello">Reglas de seguridad</a></div></div>`;
    }
    h += `<p class="foot-note">${esc(P.progress)}</p></section>`;
    return h;
  }

  function intervalsHTML(c) {
    const p = L.intervalPlan({ week: c.week, foot: c.foot, deload: c.deload, lowSleep: c.lowSleep });
    let h = `<section class="session">${sHead('INT', P.other.INT.title, esc(P.other.INT.sub))}`;
    if (p.none) return h + banner(esc(p.reason), 'Cambia el día por movilidad base o un paseo suave.', { warn: true }) + '</section>';
    h += `<div class="group">
      <div class="row"><span class="grow"><span class="title">${p.n} bloques de ${p.min} min</span><br><span class="meta">${esc(p.modality)}. Recuperación de ${p.rec} min entre bloques. Total: ${p.total} min.</span></span></div>
      ${chk(`${c.iso}|INT`, 'Intervalos hechos', '')}
      <div class="row"><button class="btn primary block" data-action="start-intervals" data-iso="${c.iso}">Empezar intervalos</button></div></div>
      ${p.free ? banner(esc(P.cardio.freeWeek), '') : ''}
      <p class="foot-note">${esc(P.cardio.hardRounds)} ${esc(P.food.carbsReminder)}</p></section>`;
    return h;
  }

  function aerobicHTML(c) {
    return `<section class="session">${sHead('AER', P.other.AER.title, esc(P.other.AER.sub))}
      <div class="group"><div class="row"><span class="grow"><span class="title">Modalidad</span><br><span class="meta">${esc(P.cardio.easyByFoot[c.foot])} (etapa ${c.foot} del pie). Alternativa: 8 rounds de 4 min de manoplas ligeras, a ritmo conversacional.</span></span></div>${chk(`${c.iso}|AER`, 'Aeróbico hecho', '')}
      <div class="row"><span class="grow"><span class="title">Después: movilidad activa</span><br><span class="meta">20 min</span></span><button class="btn small" data-action="start-routine" data-routine="activa">Empezar</button></div></div></section>`;
  }

  function routineRows(r, period, keyBase) {
    return r.items.map((it, i) => {
      const dose = L.routineDose(it, r, period);
      return `<div class="row stack"><div style="display:flex;gap:12px;align-items:baseline"><span class="grow title">${esc(it.name)}</span><span class="end">${esc(dose.text)}</span></div>${dose.note ? `<p class="meta" style="margin:4px 0 0">${esc(dose.note)}</p>` : ''}${it.how ? how(`${keyBase}|${i}`, it.how) : ''}</div>`;
    }).join('');
  }

  function movHTML(c, b) {
    const r = P.mobility.routines.find(x => x.id === 'activa');
    const period = L.mobilityPeriod(c.date);
    const timing = b.slot === 'mañana' ? 'En la mañana.' : b.slot === 'tarde' ? 'En la tarde.' : '';
    return `<section class="session">${sHead('MOV', P.other.MOV.title, esc(`${timing} ${P.other.MOV.sub}`.trim()))}
      <div class="group">${routineRows(r, period, `hoy-activa`)}${chk(`${c.iso}|MOV`, 'Movilidad activa hecha', '')}
      <div class="row"><button class="btn primary block" data-action="start-routine" data-routine="activa">Empezar guiado</button></div></div></section>`;
  }

  function mmaHTML(c, b) {
    return `<section class="session">${sHead('MMA', `Clase de MMA (${b.slot})`, esc(P.other.MMA.sub))}
      <div class="group">
        <div class="row"><span class="grow"><span class="title">Antes de la clase</span><br><span class="meta">${esc(P.food.carbsReminder)}</span></span></div>
        <div class="row"><span class="grow"><span class="title">Calentamiento</span><br><span class="meta">6 min</span></span><button class="btn small" data-action="start-routine" data-routine="antes">Empezar</button></div>
        ${L.neckStage(c.date) ? `<div class="row"><span class="grow"><span class="title">Cuello</span><br><span class="meta">${esc(P.neck.preClass.replace('Antes de la clase: u', 'U'))}</span></span></div>` : ''}
        ${chk(`${c.iso}|MMA|${b.slot}`, 'Clase hecha', '')}
        <div class="row"><span class="grow"><span class="title">Enfriamiento después</span><br><span class="meta">6–8 min</span></span><button class="btn small" data-action="start-routine" data-routine="despues">Empezar</button></div>
      </div></section>`;
  }

  const simpleHTML = (kind, title, sub) => `<section class="session">${sHead(kind, title, esc(sub))}</section>`;

  function remindersHTML(c, day) {
    const rows = [];
    const base = P.mobility.routines[0];
    const period = L.mobilityPeriod(c.date);
    const hasClass = day.am || day.pm;
    rows.push(`<div class="row"><span class="grow"><span class="title">Movilidad base${hasClass ? ', la mitad tras la clase' : ''}</span><br><span class="meta">${base.items.length} estiramientos, 10–12 min. ${esc(P.mobility.periods[period - 1].text)}</span></span><button class="btn small" data-action="start-routine" data-routine="base">Empezar</button></div>`);
    rows.push(`<div class="row"><span class="grow"><span class="title">Pie y tobillo</span><br><span class="meta">Cada día, 3 min.</span></span><button class="btn small" data-action="start-routine" data-routine="pie">Empezar</button></div>`);
    rows.push(`<div class="row"><span class="grow"><span class="title">Movilidad de cuello</span><br><span class="meta">Cada día, 2 min.</span></span><button class="btn small" data-action="start-routine" data-routine="cuello">Empezar</button></div>`);
    const ns = L.neckStage(c.date);
    if (ns && day.items.some(i => ['A', 'B', 'C'].includes(i.code))) rows.push(`<a class="row link" href="#cuello"><span class="grow"><span class="title">Cuello, ${esc(P.neck.stages[ns].name.replace('Etapa', 'etapa'))}</span><br><span class="meta">Al final de las pesas.</span></span></a>`);
    const f = L.foodTargets(latestWeight(), state.maintenance, L.isMaintenanceWeek(c.week, c.deload));
    rows.push(f ? `<a class="row link" href="#comida"><span class="grow"><span class="title">Proteína: ${f.protein[0]}–${f.protein[1]} g</span><br><span class="meta">${f.kcal[0] === f.kcal[1] ? `${fmtNum(f.kcal[0])} kcal (mantenimiento)` : `${fmtNum(f.kcal[0])}–${fmtNum(f.kcal[1])} kcal`}</span></span></a>`
      : `<a class="row link" href="#progreso"><span class="grow"><span class="title">Proteína</span><br><span class="meta">Registra tu peso para calcularla.</span></span></a>`);
    rows.push(`<div class="row"><span class="grow"><span class="title">A dormir a las ${esc(state.bedtime)}</span><br><span class="meta">${esc(P.sleep.hours)} y una siesta de 20–30 min.</span></span></div>`);
    rows.push(`<a class="row link" href="#pie"><span class="grow"><span class="title">Pie</span><br><span class="meta">Anota el dolor de la sesión y cómo amaneció.</span></span></a>`);
    const td = P.testDates.find(x => x.date === c.date);
    if (td) rows.push(`<a class="row link" href="#progreso"><span class="grow"><span class="title">Hoy toca ${td.cardio ? 'test de 2 km y prueba de movilidad' : 'prueba de movilidad'}</span></span></a>`);
    if (c.date === P.meta.measureStart) rows.push(`<a class="row link" href="#progreso"><span class="grow"><span class="title">Medidas de partida en ayunas</span><br><span class="meta">Peso, cintura con la cinta y fotos de frente, lado y espalda con la misma luz.</span></span></a>`);
    if (isPhotoDay(c.date)) rows.push(`<div class="row"><span class="grow"><span class="title">Fotos de progreso</span><br><span class="meta">${esc(P.photos)}</span></span></div>`);
    return section('Recordatorios', `<div class="group reminders">${rows.join('')}</div>`);
  }
  const fmtNum = n => n.toLocaleString('es-PE');
  const isPhotoDay = date => date >= P.meta.measureStart && L.daysBetween(P.meta.measureStart, date) % 14 === 0;
  function latestWeight() {
    const avgs = L.weeklyAverages(state.log);
    if (avgs.length) return avgs[avgs.length - 1].avg;
    return null;
  }

  /* ---------- Semana ---------- */
  function viewSemana() {
    sync();
    const w = weekInfo();
    const c = ctxFor(w.t);
    const sun = L.addDays(w.monday, 6);
    let h = head('Semana', `Del ${esc(fmtShort(w.monday))} al ${esc(fmtShort(sun))}. ${esc(c.status.label)}.`);
    if (state.newWeek) h += banner('Semana nueva', 'Las clases volvieron a tu horario por defecto. Revisa las de esta semana.', { btns: '<button class="btn small" data-action="dismiss-new-week">Están bien</button>' });
    const e = eff(w.t);
    const twk = e >= L.mondayOf(P.thisWeek.from) && e <= P.thisWeek.to;
    if (twk) {
      h += section(esc(P.thisWeek.title), `<div class="group week">${Object.keys(P.thisWeek.days).map(dt => {
        const r = P.thisWeek.days[dt];
        const iso = L.addDays(dt, state.shift);
        return `<button class="row link${iso === w.t ? ' is-today' : ''}" data-action="open-day" data-iso="${iso}"><span class="kind k-${r.items.length ? 'W' : 'MMA'}" aria-hidden="true"></span><span class="day-name">${L.DAYS_SHORT[L.dayIndex(dt)]}<small>${esc(fmtShort(dt))}</small></span><span class="grow">${esc(r.text)}</span></button>`;
      }).join('')}</div><p class="foot-note">${esc(P.thisWeek.after)} El lunes 21 la semana se arma sola con tus clases por defecto: si ya las sabes, márcalas abajo y toca "Guardar como horario por defecto".</p>`);
    }
    for (const x of w.sched.warnings) h += banner(x.kind === 'warn' ? 'Aviso' : 'Nota', esc(x.text), { warn: x.kind === 'warn' });
    if (w.chosen) h += banner('Estás usando una alternativa', '', { btns: '<button class="btn small" data-action="use-best">Volver a la recomendada</button>' });

    const chip = (kind, d) => {
      const on = state.classes[kind].includes(d);
      return `<label class="chip"><input type="checkbox" data-action="class" data-kind="${kind}" data-day="${d}" ${on ? 'checked' : ''} aria-label="Clase de ${kind === 'morning' ? 'mañana' : 'noche'} el ${L.DAYS_LOWER[d]}"><span>${L.DAYS_SHORT[d]}</span></label>`;
    };
    h += section('Clases de MMA', `<div class="group">
      <div class="chip-row"><span class="lab">Mañana</span><div class="chips">${P.classes.morningDays.map(d => chip('morning', d)).join('')}</div></div>
      <div class="chip-row"><span class="lab">Noche</span><div class="chips">${P.classes.nightDays.map(d => chip('night', d)).join('')}</div></div>
    </div><p class="foot-note">${w.sched.n} ${w.sched.n === 1 ? 'día' : 'días'} de MMA. Un día de MMA es un día con al menos una clase. <button class="linkish" data-action="save-default-classes">Guardar como horario por defecto</button>${ui.msg.classes ? ` ${esc(ui.msg.classes)}` : ''}</p>`);

    const kindOf = day => {
      if (day.rest) return 'REST';
      if (day.items.some(i => ['A', 'B', 'C'].includes(i.code))) return 'W';
      if (day.am || day.pm) return 'MMA';
      if (day.items.some(i => i.code === 'INT' || i.code === 'AER')) return 'INT';
      if (day.items.some(i => i.code === 'MOV')) return 'MOV';
      return 'REST';
    };
    if (!twk) h += section('La semana', `<div class="group week">${w.week.days.map((day, d) => {
      const iso = L.addDays(w.monday, d);
      return `<button class="row link${d === w.todayIdx ? ' is-today' : ''}" data-action="open-day" data-iso="${iso}" aria-label="${L.DAYS[d]} ${fmtShort(iso)}: ${esc(day.text)}">
        <span class="kind k-${kindOf(day)}" aria-hidden="true"></span>
        <span class="day-name">${L.DAYS_SHORT[d]}<small>${esc(fmtShort(iso))}</small></span>
        <span class="grow">${esc(day.text)}</span></button>`;
    }).join('')}</div>`);

    const alts = w.sched.alternatives;
    const all = [w.sched.best].concat(alts);
    if (alts.length && !twk) {
      h += section('Alternativas', `<div class="group">${all.filter(a => a.key !== w.week.key).map(a => `<div class="alt"><ol>${a.days.map((x, d) => `<li><strong>${L.DAYS_SHORT[d]}:</strong> ${esc(x.text)}</li>`).join('')}</ol>
        <button class="btn small" data-action="${a.key === w.sched.best.key ? 'use-best' : 'use-alt'}" data-key="${esc(a.key)}">${a.key === w.sched.best.key ? 'Volver a la recomendada' : 'Usar esta semana'}</button></div>`).join('')}</div>`,
      { note: 'Todas cumplen las mismas reglas. La recomendada es la que mejor reparte la carga.' });
    }
    h += section('Reglas fijas', `<div class="group"><ol class="list">${P.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol></div>`);
    h += section('Piezas según los días de MMA', table(P.piecesTable.head, P.piecesTable.rows.map(r => r.map(esc))) + `<p class="foot-note">${esc(P.piecesTable.extra)}</p>`);
    return h;
  }

  /* ---------- Plan ---------- */
  function viewPlan() {
    const t = today(), e = eff(t);
    const c = ctxFor(t);
    const total = L.daysBetween(P.meta.start, P.meta.end) + 1;
    const pct = iso => Math.min(100, Math.max(0, L.daysBetween(P.meta.start, iso) / total * 100));
    const segs = P.phases.map(p => {
      const w = (L.daysBetween(p.from, p.to) + 1) / total * 100;
      const short = p.id === 'R' ? 'R' : p.weeks[0] === p.weeks[1] ? `${p.weeks[0]}` : `${p.weeks[0]}–${p.weeks[1]}`;
      return `<div class="tl-seg tl-${p.id}" style="width:${w}%" title="${esc(p.label)}">${w > 6 ? esc(short) : ''}</div>`;
    }).join('');
    const now = e >= P.meta.start && e <= P.meta.end ? `<span class="tl-now" style="left:calc(${pct(e)}% - 1px)" aria-hidden="true"></span>` : '';
    const ticks = P.milestones.map(m => `<span class="tl-tick" style="left:${pct(m.date)}%"></span>`).join('');
    let h = head('Plan', `${esc(P.meta.title)} (${esc(P.meta.range)}). ${esc(P.meta.goal)}`);
    h += section('Las seis reglas que sostienen el plan', `<div class="group"><ol class="list">${P.sixRules.map(r => `<li>${esc(r)}</li>`).join('')}</ol></div>`);
    h += section('Línea de tiempo', `<div class="group timeline" role="img" aria-label="Fases del plan del 16 de diciembre al 14 de marzo; hoy: ${esc(c.status.label)}">
      <div class="tl-bar">${segs}${now}</div><div class="tl-ticks" aria-hidden="true">${ticks}</div>
      <div class="tl-ends"><span>16 dic</span><span>14 mar</span></div></div>
      <div class="group" style="margin-top:12px">${P.milestones.map(m => `<div class="row"><span class="ms-date${m.date < e ? ' ms-past' : ''}">${esc(fmtShort(m.date))}</span><span class="grow${m.date < e ? ' ms-past' : ''}">${esc(m.label)}</span></div>`).join('')}</div>`);
    const cur = P.phases.findIndex(p => p.id === c.phase.id);
    h += section('Progresión', table(['Bloque', 'Fechas', 'Qué cambia'], P.phases.map(p => [esc(p.label), esc(`${fmtShort(p.from)} – ${fmtShort(p.to)}`), esc(p.change)]), cur)
      + `<p class="foot-note">${esc(P.mainDef)}</p>`);
    h += section('Intervalos por semana', table(['Semana', 'Bloques'], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(wk => {
      const iv = P.intervals[wk];
      return [esc(L.weekLabel(wk)), esc(iv.free ? 'Libre (opcional)' : `${iv.n} × ${iv.min} min${iv.bag ? ' en saco a ritmo de pelea' : ''}${iv.minFoot ? ' (solo etapa del pie 3 o 4)' : ''}`)];
    }), c.week));
    h += section('Reglas de las pesas', `<div class="group"><ul class="list">${P.weightRules.map(r => `<li>${esc(r)}</li>`).join('')}<li>Calentamiento: ${esc(P.warmup)}</li><li>${esc(P.progress)}</li></ul></div>`);
    return h;
  }

  /* ---------- Pie ---------- */
  function viewPie() {
    const F = P.foot, st = F.stages[state.foot];
    let h = head('Pie', `Etapa actual: ${state.foot}. ${esc(st.title)}.`);
    h += `<p class="note" style="margin:0 4px 14px;color:var(--ink-2)">${esc(F.intro)}</p>`;
    h += section('Etapa', `<div class="group"><div class="row stage-pick"><div class="seg" role="radiogroup" aria-label="Etapa del pie">${[1, 2, 3, 4].map(n => `<label><input type="radio" name="foot" data-action="foot-stage" value="${n}" ${n === state.foot ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></div>
      <div class="row"><span class="grow"><span class="title">${esc(st.name)}: ${esc(st.title)}</span><br><span class="meta">${esc(st.when)}</span></span></div>
      <div class="row"><span class="grow"><span class="title">Qué sí</span><br><span class="meta">${esc(st.yes)}</span></span></div>
      <div class="row"><span class="grow"><span class="title">Qué no</span><br><span class="meta">${esc(st.no)}</span></span></div></div>`);
    const ST = F.swapTable;
    h += section('Cambios en el plan según tu etapa', table(ST.head, ST.rows.map(r => r.map(esc))) + `<p class="foot-note">Estás en la etapa ${state.foot}: la app ya aplica la columna ${state.foot <= 2 ? 'de las etapas 1 y 2' : 'de las etapas 3 y 4'} en tus sesiones.</p>`);

    // Asistente de la prueba de 5 minutos
    let wiz;
    const T = F.test;
    if (!ui.wiz) wiz = `<p>${esc(T.intro)}</p><button class="btn primary" data-action="wiz-start">Empezar la prueba</button>`;
    else {
      const stage = L.footStageFromAnswers(ui.wiz);
      if (stage) wiz = `<p class="count">Resultado</p><p class="result">Etapa ${stage}</p><p>${esc(F.stages[stage].when)}</p><div class="btns"><button class="btn primary" data-action="wiz-apply" data-stage="${stage}">Usar la etapa ${stage}</button><button class="btn" data-action="wiz-start">Repetir</button></div>`;
      else {
        const i = ui.wiz.length;
        wiz = `<p class="count">Pregunta ${i + 1} de ${T.questions.length}</p><p class="q">${esc(T.questions[i].q)}</p><div class="btns"><button class="btn primary" data-action="wiz-answer" data-v="1">Sí</button><button class="btn" data-action="wiz-answer" data-v="0">No</button></div>`;
      }
    }
    h += section(T.title, `<div class="group wizard">${wiz}</div>`);

    // Registro de dolor
    const sug = L.footSuggestion(state.footLog, state.foot);
    let sugH = '';
    if (sug && sug.dir !== 0) sugH = banner(sug.dir > 0 ? 'Puedes subir de etapa' : 'Baja de etapa', esc(sug.text), { warn: sug.dir < 0, btns: `<button class="btn small primary" data-action="foot-apply" data-stage="${state.foot + sug.dir}">Pasar a la etapa ${state.foot + sug.dir}</button>` });
    else if (sug) sugH = `<p class="foot-note">${esc(sug.text)}</p>`;
    const recent = state.footLog.slice(-8).reverse();
    h += section('Registro de dolor', `<div class="group"><form class="form" id="pain-form" style="grid-template-columns:1fr">
        <label class="field"><span>Fecha</span><input class="input" type="date" name="date" value="${today()}" required></label>
        <label class="field"><span>Dolor en la sesión (0–10)</span><span style="display:flex;gap:12px;align-items:center"><input type="range" name="pain" min="0" max="10" step="1" value="2" data-action="pain-range"><output class="pain-out" id="pain-out">2/10</output></span></label>
        <div class="field"><span>Cómo amaneció el pie al día siguiente</span><div class="seg" role="radiogroup" aria-label="Cómo amaneció">${F.mornings.map((m, i) => `<label><input type="radio" name="morning" value="${m.id}" ${i === 1 ? 'checked' : ''}><span>${m.label}</span></label>`).join('')}</div></div>
        <button class="btn primary" type="submit">Guardar sesión</button>
      </form></div>${sugH}
      <p class="foot-note">${esc(F.upRule)} ${esc(F.downRule)}</p>
      ${recent.length ? `<div class="group" style="margin-top:12px">${recent.map(e => `<div class="row"><span class="ms-date">${esc(fmtShort(e.date))}</span><span class="grow">Dolor ${e.pain}/10, amaneció ${esc(e.morning)} <span class="meta">(etapa ${e.stage})</span></span><button class="linkish" data-action="pain-del" data-date="${e.date}" data-pain="${e.pain}">Borrar</button></div>`).join('')}</div>` : ''}`);

    // Escalera de patadas
    const K = F.kicks;
    h += section(K.title, `<div class="group ladder">${K.steps.map((s, i) => {
      const boxes = [0, 1, 2].map(n => { const k = `${i}-${n}`; const on = !!state.kicks[k]; return `<button class="set" data-action="kick" data-key="${k}" aria-pressed="${on}" aria-label="${esc(s)}, sesión ${n + 1}">${n + 1}</button>`; }).join('');
      const done = [0, 1, 2].filter(n => state.kicks[`${i}-${n}`]).length;
      return `<div class="step"><span class="title">${i + 1}. ${esc(s)}</span>${done >= 2 ? '<span class="tag">listo</span>' : ''}<div class="boxes">${boxes}</div></div>`;
    }).join('')}</div>`, { note: esc(K.intro) });
    h += section('Ve al médico antes de seguir si', `<div class="group"><ul class="list">${F.doctor.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`);
    return h;
  }

  /* ---------- Movilidad ---------- */
  function viewMovilidad() {
    const e = eff(today());
    const period = L.mobilityPeriod(e);
    const per = P.mobility.periods[period - 1];
    let h = head('Movilidad', `Progresión actual (${esc(per.label)}): ${esc(per.text)}`);
    for (const r of P.mobility.routines) {
      h += section(esc(r.title), `<div class="group">${routineRows(r, period, `mov-${r.id}`)}<div class="row"><button class="btn primary block" data-action="start-routine" data-routine="${r.id}">Empezar guiado</button></div></div>`, { note: esc(r.when) });
    }
    h += section('Cómo progresa tu flexibilidad', table(['Semanas', 'Qué cambia'], P.mobility.periods.map(x => [esc(x.label), esc(x.text)]), period - 1));
    h += section('Reglas', `<div class="group"><ul class="list">${P.mobility.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`);
    return h;
  }

  /* ---------- Cuello ---------- */
  function viewCuello() {
    const e = eff(today());
    const ns = L.neckStage(e);
    const effort = L.neckEffort(e);
    let h = head('Cuello', ns ? `Hoy toca la ${esc(P.neck.stages[ns].name.replace('Etapa', 'etapa'))}.${effort ? ' ' + esc(effort) : ''}` : `Empieza el ${esc(fmtShort(P.neck.stages.A.from))}.`);
    h += `<p class="note" style="margin:0 4px 14px;color:var(--ink-2)">${esc(P.neck.intro)}</p>`;
    h += section('Reglas de seguridad', `<div class="group"><ul class="list">${P.neck.safety.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`);
    for (const k of ['A', 'B']) {
      const st = P.neck.stages[k];
      const cur = k === ns;
      h += section(`${esc(st.name)}: ${esc(st.title)}${cur ? ' <span class="pill blue">ahora</span>' : ''}`,
        `<div class="group">${st.rows.map((r, i) => `<div class="row stack"><div style="display:flex;gap:12px;align-items:baseline"><span class="grow title">${esc(r.name)}</span><span class="end">${esc(r.dose)}</span></div>${how(`cuello-${k}-${i}`, r.how)}</div>`).join('')}
        ${cur ? `<div class="row"><button class="btn primary block" data-action="start-neck" data-stage="${k}">Temporizador guiado</button></div>` : ''}</div>`,
        { note: `${esc(fmtShort(st.from))} – ${esc(fmtShort(st.to))}.` });
    }
    h += section('Cada día', `<div class="group"><div class="row"><span class="grow"><span class="title">Movilidad de cuello, 2 min</span><br><span class="meta">Inclinación lateral 2 × 30 s por lado y rotaciones lentas, 10 por lado.</span></span><button class="btn small" data-action="start-routine" data-routine="cuello">Empezar</button></div>
      <div class="row"><span class="grow"><span class="title">Antes de cada clase</span><br><span class="meta">${esc(P.neck.preClass.replace('Antes de la clase: u', 'U'))}</span></span></div></div>`);
    return h;
  }

  /* ---------- Cardio ---------- */
  function viewCardio() {
    const t = today(), c = ctxFor(t);
    const C = P.cardio;
    const p = L.intervalPlan({ week: c.week, foot: c.foot, deload: c.deload, lowSleep: c.lowSleep });
    let h = head('Cardio', `${esc(c.status.label)}. Pie en etapa ${c.foot}.`);
    h += section('Intervalos fuertes de esta semana', p.none ? banner(esc(p.reason), '', { warn: true })
      : `${p.free ? banner(esc(C.freeWeek), '') : ''}<div class="group"><div class="row"><span class="grow"><span class="title">${p.n} bloques de ${p.min} min</span><br><span class="meta">${esc(p.modality)}</span></span><span class="end">${p.total} min</span></div>
        <div class="row stack"><ol class="list" style="padding-left:18px;padding-top:0;padding-bottom:0"><li>${p.warm} min de calentamiento: ${esc(C.warmDetail.charAt(0).toLowerCase() + C.warmDetail.slice(1))}</li><li>${p.n} bloques de ${p.min} min de trabajo con ${p.rec} min de recuperación activa</li><li>${p.cool} min de vuelta a la calma, caminando</li></ol></div>
        <div class="row"><button class="btn primary block" data-action="start-intervals" data-iso="${t}">Empezar intervalos</button></div></div>
        <p class="foot-note">${esc(C.hardRounds)}</p>`, { note: esc(C.intro) });
    h += section('Modalidad según el pie', table(['Etapa', 'Intervalos'], [1, 2, 3, 4].map(n => [String(n), esc(C.modalityByFoot[n])]), c.foot - 1) + `<p class="foot-note">Semanas 9–10 (22 feb – 7 mar): 4 rounds de 4 min al saco a ritmo de pelea sostenido, con 3 min de descanso en movimiento suave.</p>`);
    h += section('Cómo medir la intensidad', `<div class="group">${C.zones.rows.map(([z, feel, fc, use]) => `<div class="row"><span class="grow"><span class="title">${esc(z)}: ${esc(fc)} de la FC máxima</span><br><span class="meta">${esc(feel)}. ${esc(use)}.</span></span></div>`).join('')}</div><p class="foot-note">${esc(C.zones.note)}</p>`);
    h += section(C.easy.title, `<div class="group text-block"><p>${esc(C.easy.text)}</p><p>Con tu pie hoy: ${esc(C.easyByFoot[c.foot])}.</p></div>`);
    return h;
  }

  /* ---------- Comida ---------- */
  function viewComida() {
    const t = today(), c = ctxFor(t);
    const maint = L.isMaintenanceWeek(c.week, c.deload);
    const wt = latestWeight();
    const f = L.foodTargets(wt, state.maintenance, maint);
    const F = P.food;
    let h = head('Comida', esc(F.intro));
    if (!f) h += banner('Falta tu peso', 'Registra tu peso en ayunas en Progreso para calcular tus números.', { btns: '<a class="btn small primary" href="#progreso">Registrar peso</a>' });
    else {
      const m = (lab, big, unit, range) => `<div class="macro"><div class="lab">${lab}</div><div class="big">${big}<span class="unit"> ${unit}</span></div><div class="range">${range}</div></div>`;
      const gkg = g => num(Math.round(g / f.weight * 10) / 10);
      h += section(maint ? 'Hoy: a mantenimiento' : 'Hoy: déficit pequeño', `<div class="group"><div class="macros">
        ${m('Calorías', fmtNum(f.target.kcal), 'kcal', f.kcal[0] === f.kcal[1] ? 'mantenimiento' : `${fmtNum(f.kcal[0])}–${fmtNum(f.kcal[1])}`)}
        ${m('Proteína', f.target.protein, 'g', `${f.protein[0]}–${f.protein[1]} g`)}
        ${m('Grasa', f.target.fat, 'g', `${f.fat[0]}–${f.fat[1]} g`)}
        ${m('Carbohidratos', f.target.carbs, 'g', `el resto, ~${gkg(f.target.carbs)} g/kg`)}
      </div></div><p class="foot-note">Con ${esc(num(f.weight))} kg (promedio de tu última semana) y mantenimiento de ${fmtNum(f.maintenance)} kcal. ${esc(F.maintenanceNote)} <a href="#ajustes">Cambiar mantenimiento</a></p>`);
      if (f.target.carbs / f.weight < F.carbsMin) h += banner('Carbohidratos bajos', `Te quedan ~${gkg(f.target.carbs)} g/kg. Con 5 clases de MMA no bajes de 4–5 g/kg: sube un poco el mantenimiento o baja la grasa al mínimo del rango.`, { warn: true });
      const adj = L.kcalAdjustment(L.weeklyAverages(state.log), maint);
      const title = adj.delta > 0 ? `Sube ${adj.delta} kcal` : adj.delta < 0 ? `Baja ${-adj.delta} kcal` : 'Sin cambios';
      let adjH = banner(title, esc(adj.text) + (adj.change !== undefined ? ` Cambio del promedio esta semana: ${adj.change > 0 ? '+' : ''}${num(adj.change)} kg.` : ''), {
        warn: adj.delta !== 0, btns: adj.delta ? `<button class="btn small primary" data-action="apply-kcal" data-delta="${adj.delta}">Aplicar: mantenimiento a ${fmtNum(state.maintenance + adj.delta)} kcal</button>` : '' });
      const drop = L.strengthDrop(state.lifts);
      if (drop && !maint) adjH += banner(`Tu fuerza en ${esc(drop.toLowerCase())} bajó 2 sesiones seguidas`, esc(F.rules.items[2].text), { warn: true, btns: `<button class="btn small primary" data-action="apply-kcal" data-delta="150">Aplicar: mantenimiento a ${fmtNum(state.maintenance + 150)} kcal</button>` });
      h += section('Ajuste semanal', adjH);
    }
    h += section('Reglas de ajuste', `<div class="group"><ul class="list">${F.rules.items.map(r => `<li>${esc(r.text)}</li>`).join('')}</ul></div>`);
    h += section(F.dayPlan.title, `<div class="group">${F.dayPlan.meals.map(([hr, name, food, macros]) => `<div class="row"><span class="ms-date">${esc(hr)}</span><span class="grow"><span class="title">${esc(name)}</span><br><span class="meta">${esc(food)}.<br>${esc(macros)} de proteína.</span></span></div>`).join('')}</div><p class="foot-note">${esc(F.dayPlan.note)} ${esc(F.carbsReminder)}</p>`);
    h += section('Complementos y hábitos', `<div class="group">${F.supplements.items.map(([a, b]) => `<div class="row"><span class="grow"><span class="title">${esc(a)}</span><br><span class="meta">${esc(b)}</span></span></div>`).join('')}</div>`);
    h += section('Notas', `<div class="group">${F.notes.items.map(([a, b]) => `<div class="row"><span class="grow"><span class="title">${esc(a)}</span><br><span class="meta">${esc(b)}</span></span></div>`).join('')}</div>`);
    return h;
  }

  /* ---------- Progreso ---------- */
  function viewProgreso() {
    const t = today(), c = ctxFor(t);
    let h = head('Progreso', 'Mide las mismas cosas, en las mismas condiciones. El peso, la cintura y tus marcas mandan.');
    const weights = state.log.filter(e => e.weight != null);
    const avgs = L.weeklyAverages(state.log);
    h += section('Registro del día', `<div class="group"><form class="form" id="log-form">
        <label class="field"><span>Fecha</span><input class="input" type="date" name="date" value="${t}" required></label>
        <label class="field"><span>Peso en ayunas (kg)</span><input class="input" type="text" name="weight" inputmode="decimal" placeholder="80,5" enterkeyhint="done"></label>
        <label class="field"><span>Cintura (cm), promedio de 3</span><input class="input" type="text" name="waist" inputmode="decimal" placeholder="Cada 2 semanas"></label>
        <label class="field"><span>Horas de sueño</span><input class="input" type="text" name="sleep" inputmode="decimal" placeholder="7,5"></label>
        <button class="btn primary" type="submit">Guardar</button>
      </form></div>${ui.msg.log ? `<p class="foot-note">${esc(ui.msg.log)}</p>` : ''}<div class="group" style="margin-top:12px"><ul class="list">${P.measures.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`);
    h += section('Peso', weights.length >= 2 ? `<div class="group">${chartHTML(weights, avgs)}<div class="legend"><span><i></i>Peso diario</span><span><i class="avg"></i>Promedio semanal</span></div></div>` : '<p class="note">Con dos registros de peso aparece el gráfico.</p>');
    if (avgs.length) h += section('Promedio semanal', table(['Semana del', 'Promedio', 'Días'], avgs.slice().reverse().slice(0, 8).map(a => [esc(fmtShort(a.monday)), `${esc(num(a.avg))} kg`, String(a.n)])));

    // Fuerza
    const liftOpts = P.lifts.map(l => `<option value="${l.id}">${esc(l.name)}</option>`).join('');
    const lastBy = P.lifts.map(l => { const e = state.lifts.filter(x => x.lift === l.id).slice(-1)[0]; return { l, e }; });
    h += section('Fuerza', `<div class="group"><form class="form" id="lift-form">
        <label class="field"><span>Ejercicio</span><select class="input" name="lift">${liftOpts}</select></label>
        <label class="field"><span>Carga (kg)</span><input class="input" type="text" name="kg" inputmode="decimal" placeholder="60"></label>
        <label class="field"><span>Reps por serie</span><input class="input" type="text" name="reps" inputmode="numeric" placeholder="8"></label>
        <button class="btn primary" type="submit">Guardar</button>
      </form></div>
      <div class="group" style="margin-top:12px">${lastBy.map(({ l, e }) => {
        if (!e) return `<div class="row"><span class="grow"><span class="title">${esc(l.name)}</span><br><span class="meta">Sin registros.</span></span></div>`;
        const s = L.liftSuggestion(l.id, e, { phase: c.phase, deload: c.deload });
        return `<div class="row"><span class="grow"><span class="title">${esc(l.name)}: ${esc(num(e.kg))} kg × ${e.reps}</span><br><span class="meta">${esc(fmtShort(e.date))}. ${esc(s.text)}</span></span>${s.up ? `<span class="pill blue">+${esc(num(s.up))} kg</span>` : ''}</div>`;
      }).join('')}</div><p class="foot-note">${esc(P.progress)}</p>`);

    // Pruebas
    const fmtVals = (fields, vals) => fields.map(f => vals[f.id] ? `${esc(f.label.toLowerCase())}: ${esc(vals[f.id])}${f.unit === 'sí/no' || f.unit === 'min:s' ? '' : ' ' + f.unit}` : '').filter(Boolean).join(', ');
    const testRows = P.testDates.map(td => {
      const date = L.addDays(td.date, state.shift);
      const done = state.tests.filter(x => x.date === date);
      const what = [td.cardio ? 'test de 2 km' : '', td.mobility ? 'movilidad' : ''].filter(Boolean).join(' y ');
      return `<div class="row"><span class="ms-date">${esc(fmtShort(date))}</span><span class="grow"><span class="title">${esc(td.label)}: ${what}</span><br><span class="meta">${done.length ? done.map(x => x.type === 'cardio' ? `2 km: ${fmtVals(P.tests.cardio.fields, x.values) || esc(x.values.resultado || '')}` : `Movilidad: ${fmtVals(P.tests.mobility.fields, x.values)}`).join('. ') : (date < t ? 'Sin registro.' : 'Pendiente.')}</span></span></div>`;
    }).join('');
    h += section('Pruebas de cardio y movilidad', `<div class="group">${testRows}</div>
      <div class="group" style="margin-top:12px"><form class="form" id="test-form" style="grid-template-columns:1fr">
        <label class="field"><span>Fecha</span><input class="input" type="date" name="date" value="${t}"></label>
        ${P.tests.cardio.fields.map(f => `<label class="field"><span>${esc(P.tests.cardio.title)}: ${esc(f.label.toLowerCase())} (${f.unit})</span><input class="input" type="text" name="c_${f.id}" inputmode="${f.mode === 'numeric' ? 'numeric' : 'text'}" ${f.id === 'tiempo' ? 'placeholder="9:45"' : ''}></label>`).join('')}
        ${P.tests.mobility.fields.map(f => `<label class="field"><span>${esc(f.label)} (${f.unit})</span><input class="input" type="text" name="m_${f.id}" inputmode="${f.unit === 'cm' ? 'decimal' : 'text'}"></label>`).join('')}
        <button class="btn primary" type="submit">Guardar pruebas</button>
      </form></div><p class="foot-note">${esc(P.tests.cardio.text)} Movilidad: mide también la patada y el split cada 3 semanas.</p>`);

    const nextPhoto = (() => { let d = P.meta.measureStart; while (d < t) d = L.addDays(d, 14); return d; })();
    h += section('Fotos', `<div class="group text-block"><p>${esc(P.photos)}</p><p>Próximas: ${esc(fmtDay(nextPhoto))}.</p></div>`);

    const recent = state.log.slice(-10).reverse();
    if (recent.length) h += section('Últimos registros', `<div class="group">${recent.map(e => `<div class="row"><span class="ms-date">${esc(fmtShort(e.date))}</span><span class="grow">${[e.weight != null ? `${num(e.weight)} kg` : '', e.waist != null ? `cintura ${num(e.waist)} cm` : '', e.sleep != null ? `${num(e.sleep)} h de sueño` : ''].filter(Boolean).join(', ')}</span><button class="linkish" data-action="log-del" data-date="${e.date}">Borrar</button></div>`).join('')}</div>`);
    return h;
  }

  function chartHTML(pts, avgs) {
    const W = 600, H = 220, Lp = 42, R = 12, T = 12, B = 26;
    const all = pts.map(p => ({ x: L.isoToUTC(p.date), v: p.weight }));
    const av = avgs.map(a => ({ x: L.isoToUTC(L.addDays(a.monday, 3)), v: a.avg }));
    const xs = all.map(p => p.x).concat(av.map(p => p.x));
    let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x1 === x0) x1 = x0 + 86400000;
    const vs = all.map(p => p.v);
    let lo = Math.min(...vs), hi = Math.max(...vs); const pad = Math.max((hi - lo) * 0.15, 0.5); lo -= pad; hi += pad;
    const X = x => Lp + (x - x0) / (x1 - x0) * (W - Lp - R);
    const Y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const path = arr => arr.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
    const ticks = [lo + (hi - lo) * 0.15, (lo + hi) / 2, hi - (hi - lo) * 0.15];
    return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Peso: ${pts.map(p => `${p.date} ${p.weight} kg`).join(', ')}">
      <g class="grid">${ticks.map(t => `<line x1="${Lp}" x2="${W - R}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}"/>`).join('')}</g>
      <g class="axis">${ticks.map(t => `<text x="${Lp - 6}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end">${num(Math.round(t * 10) / 10)}</text>`).join('')}
        <text x="${Lp}" y="${H - 6}">${esc(fmtShort(pts[0].date))}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${esc(fmtShort(pts[pts.length - 1].date))}</text></g>
      <path class="series" d="${path(all)}"/>${av.length > 1 ? `<path class="avg" d="${path(av)}"/>` : ''}
      ${all.map(p => `<circle class="dot" cx="${X(p.x).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="4"/>`).join('')}
    </svg></div>`;
  }

  /* ---------- Recuperación ---------- */
  function viewRecuperacion() {
    const R = P.recovery, t = today();
    const on = state.deloadWeek === L.mondayOf(t);
    let h = head('Recuperación', `${esc(P.sleep.text)}`);
    h += section('Tu horario sugerido', `<div class="group">${P.sleep.schedule.map(([hr, x]) => `<div class="row"><span class="ms-date">${esc(hr)}</span><span class="grow">${esc(x)}</span></div>`).join('')}</div><p class="foot-note">Así duermes unas 8 h. Si te acuestas a las 12:00 y te levantas a las 7:30, son 7,5 h más la siesta. Cambia tu hora de dormir en Ajustes.</p>`);
    h += section('Señales para adelantar una descarga', `<div class="group"><ul class="list">${R.signals.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="row stack"><p class="meta" style="margin:0 0 10px">${esc(R.deloadText)}</p>${on ? '<button class="btn" data-action="deload-off">Quitar la descarga de esta semana</button>' : `<button class="btn red" data-action="deload-on">${esc(R.deload)}</button>`}</div></div>`);
    h += section('Cuándo parar y consultar a un médico', `<div class="group"><ul class="list">${R.doctor.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`);
    return h;
  }

  /* ---------- Fuentes ---------- */
  function viewFuentes() {
    return head('Fuentes', 'Las cifras vienen de los resúmenes de estos estudios, consultados el 2 dic 2026.') +
      P.sources.map(g => section(esc(g.group), `<div class="group">${g.items.map(([t, u]) => `<a class="row link" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><span class="grow"><span class="title" style="font-weight:500">${esc(t)}</span></span></a>`).join('')}</div>`)).join('');
  }

  /* ---------- Ajustes ---------- */
  function viewAjustes() {
    const t = today();
    const st = L.programStatus(eff(t), null);
    const chip = (kind, d) => `<label class="chip"><input type="checkbox" data-action="default-class" data-kind="${kind}" data-day="${d}" ${state.defaultClasses[kind].includes(d) ? 'checked' : ''} aria-label="Por defecto, ${kind === 'morning' ? 'mañana' : 'noche'} del ${L.DAYS_LOWER[d]}"><span>${L.DAYS_SHORT[d]}</span></label>`;
    let h = head('Ajustes', '');
    h += section('Comida y sueño', `<div class="group"><div class="form">
        <label class="field"><span>Mantenimiento (kcal)</span><input class="input" type="text" inputmode="numeric" data-action="maintenance" value="${state.maintenance}"></label>
        <label class="field"><span>Hora de acostarte</span><input class="input" type="time" data-action="bedtime" value="${esc(state.bedtime)}"></label>
      </div></div>`);
    h += section('Horario de clases por defecto', `<div class="group">
      <div class="chip-row"><span class="lab">Mañana</span><div class="chips">${P.classes.morningDays.map(d => chip('morning', d)).join('')}</div></div>
      <div class="chip-row"><span class="lab">Noche</span><div class="chips">${P.classes.nightDays.map(d => chip('night', d)).join('')}</div></div></div>`, { note: 'Cada lunes la semana empieza con este horario.' });
    const auto = st.status === 'completed' ? 'plan completado' : st.status === 'before' ? 'aún no empieza' : st.label.toLowerCase();
    h += section('Semana del plan', `<div class="group"><div class="form" style="grid-template-columns:1fr"><label class="field"><span>Semana</span><select class="input" data-action="manual-week">
        <option value="auto" ${state.manualWeek === null ? 'selected' : ''}>Automática por fecha (${esc(auto)})</option>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(w => `<option value="${w}" ${state.manualWeek === w ? 'selected' : ''}>${esc(L.weekLabel(w))}: ${esc(L.phaseForWeek(w).label === L.weekLabel(w) ? L.phaseForWeek(w).name : L.phaseForWeek(w).label)}</option>`).join('')}
      </select></label></div></div>`, { note: 'Por si te adelantas o te atrasas.' });
    h += section('Tus datos', `<div class="group"><div class="row stack"><p class="meta" style="margin:0 0 10px">Viven solo en este dispositivo. Exporta un archivo para pasarlos entre la PC y el iPhone o como copia. ${state.lastExport ? `Última copia: ${esc(fmtShort(state.lastExport))}.` : 'Aún no has hecho ninguna copia.'}</p>
      <div class="btns"><button class="btn primary" data-action="export">Exportar</button><label class="btn" for="import-file">Importar</label><input id="import-file" type="file" accept="application/json,.json" class="visually-hidden" data-action="import"></div>
      ${ui.msg.data ? `<p class="foot-note">${esc(ui.msg.data)}</p>` : ''}</div></div>`);
    h += section('Reiniciar', `<div class="group"><div class="row stack">${ui.confirmReset
      ? `<p class="meta" style="margin:0 0 10px">Se borran todos tus datos de este dispositivo. Exporta antes si quieres guardarlos.</p><div class="btns"><button class="btn red" data-action="reset-confirm">Sí, borrar todo</button><button class="btn" data-action="reset-cancel">Cancelar</button></div>`
      : `<div class="btns"><button class="btn" data-action="restart" data-mode="w1">Reiniciar el plan desde la semana 1</button><button class="btn" data-action="restart" data-mode="block">Empezar un bloque nuevo</button>${state.shift ? '<button class="btn" data-action="restart" data-mode="dates">Volver a las fechas originales</button>' : ''}<button class="btn red" data-action="reset-ask">Borrar todos los datos</button></div>`}</div></div>`,
      { note: state.shift ? `El plan está desplazado ${state.shift} días respecto a las fechas originales.` : 'Reiniciar mueve las fechas del plan para que la semana elegida empiece este lunes. Tus registros se conservan.' });
    h += section('Contenido', `<div class="group text-block"><p>${esc(P.source)}</p><p class="meta">Versión de la app: ${esc(window.APP_VERSION || '2')}.</p></div>`);
    return h;
  }

  /* ---------- Más ---------- */
  function viewMas() {
    return head('Más', '') + `<div class="group">${MORE.map(id => `<a class="row link" href="#${id}"><span class="grow title">${ROUTES.find(r => r.id === id).label}</span></a>`).join('')}</div>`;
  }

  const VIEWS = { hoy: viewHoy, semana: viewSemana, plan: viewPlan, pie: viewPie, movilidad: viewMovilidad, cuello: viewCuello, cardio: viewCardio, comida: viewComida, progreso: viewProgreso, recuperacion: viewRecuperacion, fuentes: viewFuentes, ajustes: viewAjustes, mas: viewMas };

  /* Conserva el foco tras volver a pintar. */
  function focusKey(el) {
    if (!el || el === document.body || !$('#view').contains(el)) return null;
    if (el.id) return `#${CSS.escape(el.id)}`;
    for (const a of ['data-key', 'data-day', 'data-iso', 'name']) {
      if (el.hasAttribute(a)) return `[data-action="${el.dataset.action || ''}"][${a}="${CSS.escape(el.getAttribute(a))}"]` + (el.dataset.kind ? `[data-kind="${el.dataset.kind}"]` : '') + (el.type === 'radio' ? `[value="${el.value}"]` : '');
    }
    if (el.dataset.action) return `[data-action="${el.dataset.action}"]`;
    return null;
  }

  function render() {
    const fk = focusKey(document.activeElement);
    renderNav();
    const view = VIEWS[ui.route] || viewHoy;
    $('#view').innerHTML = view();
    document.title = `${ROUTES.find(r => r.id === ui.route).label}: Mi Plan MMA`;
    if (fk) { const el = $(fk, $('#view')); if (el) el.focus({ preventScroll: true }); }
  }

  /* ================= Temporizador ================= */
  const T = { title: '', steps: [], i: 0, stage: 'idle', remaining: 0, total: 0, endsAt: 0, running: false, handle: null, big: false, lastTick: null, wake: null };
  let audio = null;
  function unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audio) audio = new AC();
      if (audio.state === 'suspended') audio.resume();
    } catch (e) { /* sin audio */ }
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, unlockAudio, { passive: true }));
  function tone(freq, dur, delay) {
    if (!audio) return;
    try {
      const t0 = audio.currentTime + (delay || 0);
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.4, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (e) { /* nada */ }
  }
  function sound(kind) {
    if (kind === 'work' || kind === 'hold') { tone(988, 0.15); tone(1319, 0.3, 0.17); }
    else if (kind === 'rest') tone(523, 0.45);
    else if (kind === 'easy' || kind === 'reps') tone(784, 0.25);
    else if (kind === 'end') { tone(1319, 0.15); tone(988, 0.15, 0.2); tone(784, 0.5, 0.4); }
    else if (kind === 'tick') tone(660, 0.07);
  }
  async function requestWake() { try { if ('wakeLock' in navigator && !T.wake) T.wake = await navigator.wakeLock.request('screen'); } catch (e) { /* opcional */ } }
  function releaseWake() { try { if (T.wake) T.wake.release(); } catch (e) { /* nada */ } T.wake = null; }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && T.running) { T.wake = null; requestWake(); } });

  function timerStart(title, steps, opts) {
    const o = opts || {};
    unlockAudio();
    timerStop(true);
    if (!steps.length) return;
    Object.assign(T, { title, steps, i: 0, big: !!o.big, lastTick: null });
    if (o.prep === 0) enter(0);
    else { Object.assign(T, { stage: 'prep', total: 5, remaining: 5, endsAt: Date.now() + 5000, running: true }); tone(660, 0.05); renderTimer(); }
    T.handle = setInterval(tick, 200);
    requestWake();
  }
  function enter(i) {
    if (i >= T.steps.length) { finish(); return; }
    const s = T.steps[i];
    if (s.kind === 'reps') Object.assign(T, { i, stage: 'run', total: 0, remaining: 0, running: false, lastTick: null });
    else Object.assign(T, { i, stage: 'run', total: s.seconds, remaining: s.seconds, endsAt: Date.now() + s.seconds * 1000, running: true, lastTick: null });
    sound(s.kind);
    renderTimer();
  }
  function tick() {
    if (!T.running) return;
    const left = Math.max(0, Math.ceil((T.endsAt - Date.now()) / 1000));
    if (left <= 0) { enter(T.stage === 'prep' ? 0 : T.i + 1); return; }
    if (left !== T.remaining) {
      T.remaining = left;
      const nextKind = T.stage === 'prep' ? T.steps[0].kind : (T.steps[T.i + 1] || {}).kind;
      if (left <= 3 && (nextKind === 'work' || nextKind === 'hold') && T.lastTick !== left) { T.lastTick = left; sound('tick'); }
      paintCount();
    }
  }
  function finish() {
    clearInterval(T.handle);
    Object.assign(T, { handle: null, running: false, stage: 'done' });
    sound('end'); releaseWake(); renderTimer();
  }
  function timerStop(silent) {
    if (T.handle) clearInterval(T.handle);
    Object.assign(T, { handle: null, running: false, stage: 'idle' });
    releaseWake();
    if (!silent) renderTimer();
  }
  const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function paintCount() {
    const el = $('#timer .t-count'); if (el) el.textContent = clock(T.remaining);
    const bar = $('#timer .t-bar i'); if (bar) bar.style.transform = `scaleX(${T.total ? (1 - T.remaining / T.total).toFixed(3) : 0})`;
  }
  function renderTimer() {
    const el = $('#timer');
    const open = T.stage !== 'idle';
    document.body.classList.toggle('timer-open', open);
    if (!open) { el.hidden = true; return; }
    el.hidden = false;
    if (T.stage === 'done') {
      el.className = 'timer k-done';
      el.innerHTML = `<div class="t-row"><div><p class="t-title">${esc(T.title)}</p><p class="t-label">Terminado</p></div></div><div class="t-btns" style="margin-top:12px"><button class="btn solid" data-action="t-close">Cerrar</button></div>`;
      return;
    }
    const prep = T.stage === 'prep';
    const s = prep ? { kind: 'prep', label: 'Prepárate', detail: `Empieza: ${T.steps[0].label}` } : T.steps[T.i];
    const reps = s.kind === 'reps';
    el.className = `timer k-${s.kind}${T.big ? ' is-big' : ''}${T.running || reps ? '' : ' is-paused'}`;
    const step = prep || T.steps.length < 2 ? '' : `, paso ${T.i + 1} de ${T.steps.length}`;
    const count = reps ? `${s.reps} rep.` : clock(T.remaining);
    el.innerHTML = `<button class="t-expand" data-action="t-size" aria-label="${T.big ? 'Hacer pequeño' : 'Hacer grande'}" style="color:inherit"></button>
      <div class="t-row"><div><p class="t-title">${esc(T.title)}${step}${T.running || reps ? '' : ' (en pausa)'}</p><p class="t-label">${esc(s.label)}</p>${s.detail ? `<p class="t-detail">${esc(s.detail)}</p>` : ''}</div>
      <div class="t-count" aria-live="off">${esc(count)}</div></div>
      ${s.how && T.big ? `<p class="t-how">${esc(s.how)}</p>` : ''}
      ${reps ? '' : '<div class="t-bar"><i></i></div>'}
      <div class="t-btns" ${reps ? 'style="margin-top:12px"' : ''}>${reps ? '<button class="btn solid" data-action="t-next">Hecho, siguiente</button>'
        : `<button class="btn solid" data-action="t-pause">${T.running ? 'Pausar' : 'Seguir'}</button><button class="btn" data-action="t-next">Saltar</button>`}<button class="btn" data-action="t-close">Terminar</button></div>
      <p class="visually-hidden" aria-live="polite">${esc(s.label)}</p>`;
    paintCount();
  }

  function startRoutine(id) {
    const r = P.mobility.routines.find(x => x.id === id);
    timerStart(r.title, L.routineSteps(id, L.mobilityPeriod(eff(today())), false), { big: true });
  }

  /* ================= Exportar / importar ================= */
  async function exportData() {
    const t = today();
    state = Object.assign({}, state, { lastExport: t }); save();
    const json = JSON.stringify({ app: 'plan-mma', version: 2, exportedAt: t, data: state }, null, 2);
    const name = `plan-mma-${t}.json`;
    try {
      const file = new File([json], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/.test(navigator.userAgent)) {
        await navigator.share({ files: [file], title: 'Copia de Mi Plan MMA' });
        ui.msg.data = 'Copia lista.'; render(); return;
      }
    } catch (e) { if (e && e.name === 'AbortError') { render(); return; } }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    ui.msg.data = `Descargado: ${name}.`; render();
  }
  function importData(file) {
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const raw = JSON.parse(rd.result);
        const data = raw && raw.app === 'plan-mma' ? raw.data : raw;
        if (!data || typeof data !== 'object') throw new Error('formato');
        state = L.normalizeState(data, today()); save();
        ui.msg.data = 'Datos importados.';
      } catch (e) { ui.msg.data = 'No se pudo leer el archivo. Elige un archivo exportado desde esta app.'; }
      render();
    };
    rd.readAsText(file);
  }

  /* ================= Eventos ================= */
  const restartShift = mode => {
    const monday = L.mondayOf(today());
    if (mode === 'w1') return L.daysBetween(P.meta.week1, monday);
    if (mode === 'block') return L.daysBetween(L.mondayOf(P.meta.start), monday);
    return 0;
  };

  document.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-action]');
    if (!btn) return;
    const a = btn.dataset.action;
    if (btn.tagName === 'INPUT') return; // los inputs van por "change"
    switch (a) {
      case 'how': { const k = btn.dataset.key; if (ui.how.has(k)) ui.how.delete(k); else ui.how.add(k); render(); break; }
      case 'set': {
        const k = btn.dataset.key, checks = Object.assign({}, state.checks);
        const on = !checks[k];
        if (on) checks[k] = true; else delete checks[k];
        update({ checks });
        if (on) {
          const secs = Number(btn.dataset.rest) || 60;
          timerStart('Descanso', [{ kind: 'rest', label: `Descanso de ${secs >= 60 ? clock(secs) : secs + ' s'}`, detail: `Siguiente: ${btn.dataset.next}`, seconds: secs }], { prep: 0 });
        }
        break;
      }
      case 'kick': { const kicks = Object.assign({}, state.kicks); const k = btn.dataset.key; if (kicks[k]) delete kicks[k]; else kicks[k] = true; update({ kicks }); break; }
      case 'back-today': ui.dayIso = null; render(); window.scrollTo(0, 0); break;
      case 'open-day': ui.dayIso = btn.dataset.iso === today() ? null : btn.dataset.iso; location.hash = 'hoy'; if (ui.route === 'hoy') { render(); window.scrollTo(0, 0); } break;
      case 'dismiss-new-week': update({ newWeek: false }); break;
      case 'save-default-classes': ui.msg.classes = 'Guardado.'; update({ defaultClasses: { morning: state.classes.morning.slice(), night: state.classes.night.slice() } }); setTimeout(() => { ui.msg.classes = ''; }, 2500); break;
      case 'use-alt': update({ chosen: { key: btn.dataset.key, classKey: L.classKey(L.normClasses(state.classes)) } }); break;
      case 'use-best': update({ chosen: null }); break;
      case 'wiz-start': ui.wiz = []; render(); break;
      case 'wiz-answer': ui.wiz = ui.wiz.concat(btn.dataset.v === '1'); render(); break;
      case 'wiz-apply': case 'foot-apply': ui.wiz = null; update({ foot: Number(btn.dataset.stage) }); break;
      case 'pain-del': update({ footLog: state.footLog.filter(e => !(e.date === btn.dataset.date && String(e.pain) === btn.dataset.pain)) }); break;
      case 'log-del': update({ log: state.log.filter(e => e.date !== btn.dataset.date) }); break;
      case 'deload-on': update({ deloadWeek: L.mondayOf(today()) }); break;
      case 'deload-off': update({ deloadWeek: null }); break;
      case 'manual-auto': update({ manualWeek: null }); break;
      case 'apply-kcal': update({ maintenance: state.maintenance + Number(btn.dataset.delta) }); break;
      case 'restart': update({ shift: restartShift(btn.dataset.mode), manualWeek: null }); break;
      case 'reset-ask': ui.confirmReset = true; render(); break;
      case 'reset-cancel': ui.confirmReset = false; render(); break;
      case 'reset-confirm': ui.confirmReset = false; state = L.normalizeState(null, today()); save(); render(); break;
      case 'export': exportData(); break;
      case 'start-routine': startRoutine(btn.dataset.routine); break;
      case 'start-neck': timerStart(`Cuello, ${P.neck.stages[btn.dataset.stage].name.replace('Etapa', 'etapa')}`, L.neckSteps(btn.dataset.stage), { big: true }); break;
      case 'start-intervals': {
        const c = ctxFor(btn.dataset.iso || today());
        timerStart('Intervalos', L.intervalSteps(L.intervalPlan({ week: c.week, foot: c.foot, deload: c.deload, lowSleep: c.lowSleep })), { big: true });
        break;
      }
      case 't-pause': if (T.running) T.running = false; else { T.running = true; T.endsAt = Date.now() + T.remaining * 1000; } renderTimer(); break;
      case 't-next': enter(T.stage === 'prep' ? 0 : T.i + 1); break;
      case 't-close': timerStop(false); break;
      case 't-size': T.big = !T.big; renderTimer(); break;
      default: break;
    }
  });

  document.addEventListener('change', ev => {
    const t = ev.target, a = t.dataset.action;
    if (a === 'check') { const checks = Object.assign({}, state.checks); if (t.checked) checks[t.dataset.key] = true; else delete checks[t.dataset.key]; update({ checks }); }
    else if (a === 'low-sleep') { const ls = Object.assign({}, state.lowSleep); if (t.checked) ls[t.dataset.iso] = true; else delete ls[t.dataset.iso]; update({ lowSleep: ls }); }
    else if (a === 'class' || a === 'default-class') {
      const field = a === 'class' ? 'classes' : 'defaultClasses';
      const cur = { morning: state[field].morning.slice(), night: state[field].night.slice() };
      const d = Number(t.dataset.day), list = new Set(cur[t.dataset.kind]);
      if (t.checked) list.add(d); else list.delete(d);
      cur[t.dataset.kind] = Array.from(list);
      const patch = { [field]: L.normClasses(cur) };
      if (a === 'class') { patch.chosen = null; patch.newWeek = false; }
      update(patch);
    }
    else if (a === 'foot-stage') update({ foot: Number(t.value) });
    else if (a === 'maintenance') { const n = Number(String(t.value).replace(/\D/g, '')); if (n >= 1200 && n <= 6000) update({ maintenance: n }); else render(); }
    else if (a === 'bedtime') { if (/^\d{2}:\d{2}$/.test(t.value)) update({ bedtime: t.value }); }
    else if (a === 'manual-week') update({ manualWeek: t.value === 'auto' ? null : Number(t.value) });
    else if (a === 'import') { importData(t.files && t.files[0]); t.value = ''; }
  });

  document.addEventListener('input', ev => {
    if (ev.target.dataset.action === 'pain-range') { const o = $('#pain-out'); if (o) o.textContent = `${ev.target.value}/10`; }
  });

  const numIn = v => { const n = Number(String(v || '').replace(',', '.')); return isFinite(n) && n > 0 ? n : null; };
  document.addEventListener('submit', ev => {
    const f = ev.target; ev.preventDefault();
    const data = Object.fromEntries(new FormData(f).entries());
    if (f.id === 'pain-form') {
      if (!L.isValidISO(data.date)) return;
      const entry = { date: data.date, pain: Number(data.pain), morning: data.morning || 'igual', stage: state.foot };
      update({ footLog: state.footLog.concat(entry) });
    } else if (f.id === 'log-form') {
      if (!L.isValidISO(data.date)) return;
      const weight = numIn(data.weight), waist = numIn(data.waist), sleep = numIn(data.sleep);
      if (weight === null && waist === null && sleep === null) { ui.msg.log = 'Escribe al menos un dato.'; render(); return; }
      const log = state.log.slice();
      const i = log.findIndex(e => e.date === data.date);
      const prev = i >= 0 ? log[i] : { date: data.date, weight: null, waist: null, sleep: null };
      const next = { date: data.date, weight: weight ?? prev.weight, waist: waist ?? prev.waist, sleep: sleep ?? prev.sleep };
      if (i >= 0) log[i] = next; else log.push(next);
      log.sort((a, b) => (a.date < b.date ? -1 : 1));
      ui.msg.log = 'Guardado.';
      update({ log });
    } else if (f.id === 'lift-form') {
      const kg = numIn(data.kg) || 0, reps = numIn(data.reps);
      if (!reps) return;
      update({ lifts: state.lifts.concat({ date: today(), lift: data.lift, kg, reps }) });
    } else if (f.id === 'test-form') {
      if (!L.isValidISO(data.date)) return;
      const tests = state.tests.filter(x => x.date !== data.date);
      const cv = {}; P.tests.cardio.fields.forEach(x => { if (data['c_' + x.id]) cv[x.id] = data['c_' + x.id].slice(0, 20); });
      if (Object.keys(cv).length) tests.push({ date: data.date, type: 'cardio', values: cv, note: '' });
      const mv = {}; P.tests.mobility.fields.forEach(x => { if (data['m_' + x.id]) mv[x.id] = data['m_' + x.id].slice(0, 20); });
      if (Object.keys(mv).length) tests.push({ date: data.date, type: 'movilidad', values: mv, note: '' });
      update({ tests });
    }
  });

  /* ================= Service worker: offline y versión nueva ================= */
  function showToast(text, onTap) {
    const el = $('#toast');
    el.textContent = text; el.hidden = false;
    el.onclick = onTap || (() => { el.hidden = true; });
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(reg => {
        const offer = w => showToast('Hay una versión nueva, toca para actualizar', () => w.postMessage('SKIP_WAITING'));
        if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          if (!w) return;
          w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
        });
        setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
      }).catch(() => {});
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
      navigator.serviceWorker.addEventListener('message', ev => { if (ev.data && ev.data.version) window.APP_VERSION = ev.data.version; });
      if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('VERSION');
    });
  }

  // Si la app queda abierta al cambiar de día, vuelve a pintar.
  let lastDay = today();
  setInterval(() => { const t = today(); if (t !== lastDay) { lastDay = t; sync(); if (T.stage === 'idle') render(); } }, 60 * 1000);

  ui.route = (location.hash || '#hoy').slice(1);
  if (!VIEWS[ui.route]) ui.route = 'hoy';
  render();
})();
