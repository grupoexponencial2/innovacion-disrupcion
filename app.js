
(() => {
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const HOY = iso(new Date());
const add = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const MES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'], M3 = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'], DIA = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const fs = s => `${+s.slice(8)} ${M3[+s.slice(5, 7) - 1]}`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toast = m => { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t.h); t.h = setTimeout(() => t.classList.remove('on'), 2400); };
const lunes = s => { const d = new Date(s + 'T12:00:00'); return add(s, -((d.getDay() + 6) % 7)); };

const PERS = {};
const areaResp = p => Object.keys(PERS).filter(k => PERS[k].ext && !PERS[k].off && PERS[k].area === p.area && !(p.eq || []).includes(k));
const EQ = () => Object.fromEntries(Object.entries(PERS).filter(([, p]) => !p.ext));
const PROY = [];
const A = [];
let AJ = [];
const buildAJ = () => [...A, ...IND.map(a => ({ ...a, p: '__ind' }))].filter(a => a.aj && a.aj.length && ['Requiere ajustes', 'Necesita revisión'].includes(a.st)).map(a => { const j = a.aj[a.aj.length - 1]; return { id: a.id, t: a.t, para: a.r, sol: j.sol, f: j.f, com: j.com, st: a.st === 'Requiere ajustes' ? 'Pendiente' : 'Enviado a revisión', p: a.p, ini: j.ini, fin: j.fin, n: a.aj.length }; });
// Innovación semanal: [responsable, herramienta, tarea que optimiza, ahorro estimado, estatus, subtareas]
const INN = [];
const S = { yo: null, wk: 0, view: 'ini' };
const av = (k, s = 26) => { const P = PERS[k] || { n: '?', c: '#8FA192' }; return `<span class="av" title="${esc(P.n)}" style="width:${s}px;height:${s}px;font-size:${s * .38}px;background:${P.c}">${P.foto ? `<img src="${esc(P.foto)}" alt="" loading="lazy">` : esc(P.n.split(' ').map(x => x[0]).slice(0, 2).join(''))}</span>`; };
const pj = id => PROY.find(p => p.id === id) || { id, n: 'Actividad individual', c: '#2A9D8F' };
const ptag = id => `<span class="tag pt" style="--c:${pj(id).c}"><i></i>${esc(pj(id).n)}</span>`;
const abierta = a => a.st !== 'Terminado';
const vencida = a => abierta(a) && !['Necesita revisión', 'Requiere ajustes'].includes(a.st) && a.f < HOY;

function renderInicio() {
  AJ = buildAJ();
  const yo = PERS[S.yo], mias = [...A.filter(a => a.r === S.yo), ...IND.filter(a => a.r === S.yo).map(a => ({ ...a, ind: true, p: '__ind', h: a.fH.slice(11, 16), ent: a.st === 'Terminado' ? a.ent : a.area }))];
  const proys = PROY.filter(p => p.est === 'Activo' && p.eq.includes(S.yo));
  const ws = add(lunes(HOY), S.wk * 7), we = add(ws, 6), lunesActual = lunes(HOY), domActual = add(lunesActual, 6);
  const ajs = A.length ? AJ.filter(j => yo.admin ? j.sol === S.yo : j.para === S.yo).sort((x, y) => (x.st === 'Pendiente' ? 0 : 1) - (y.st === 'Pendiente' ? 0 : 1) || x.f.localeCompare(y.f)) : [];
  const inns = INN.filter(n => n.r === S.yo && !['Adoptada', 'Descartada'].includes(n.est));
  const hoy = mias.filter(a => a.f === HOY).sort((x, y) => x.h.localeCompare(y.h));
  const venc = mias.filter(vencida).sort((x, y) => (x.f + x.h).localeCompare(y.f + y.h));
  const semana = mias.filter(a => abierta(a) && a.f >= lunesActual && a.f <= domActual).length;
  const avance = p => { const xs = A.filter(a => a.p === p.id); return xs.length ? Math.round(xs.filter(a => a.st === 'Terminado').length / xs.length * 100) : 0; };
  const d = new Date(), sal = d.getHours() < 12 ? 'Buenos días' : d.getHours() < 19 ? 'Buenas tardes' : 'Buenas noches';
  const item0 = (a, vencidaTag) => { const done = a.st === 'Terminado', rev = a.st === 'Necesita revisión';
    return `<div class="it"><button class="chk ${done || rev ? 'on' : ''}" data-a="${a.id}" aria-label="Marcar actividad"></button><div><div class="t ${done ? 'done' : ''}">${esc(a.t)}</div><div class="s">${ptag(a.p)}<span class="tag tp">${esc(a.tipo)}</span>${rev ? '<span class="tag rev">En revisión</span>' : ''}${vencidaTag ? `<span class="tag late">Venció el ${fs(a.f)}</span>` : ''}</div></div><span class="hr">${a.h}</span></div>`; };
  const IC = { b: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.9.7 1.5 1.7 1.5 2.8V17h4v-.3c0-1.1.6-2.1 1.5-2.8A6 6 0 0 0 12 3z"/></svg>', c: '<svg viewBox="0 0 24 24"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>', s: '<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>' };
  const ppill = id => `<span class="ppill" style="--c:${pj(id).c}" title="${esc(pj(id).n)}"><i></i><span class="pn">${esc(pj(id).n)}</span></span>`;
  const rw = (a, venc) => { const done = a.st === 'Terminado', rev = a.st === 'Necesita revisión';
    return `<div class="rw"><button class="cb ${done ? 'on' : rev ? 'rv' : ''}" data-a="${a.id}" aria-label="Marcar actividad"></button><div style="min-width:0"><div class="t ${done ? 'done' : ''}">${esc(a.t)}</div><div class="m">${venc ? `<span class="lt">Venció ${fs(a.f)}</span> · ` : ''}<b>${a.h}</b>${a.ent ? ' · ' + esc(a.ent) : ''}${rev ? ' · <span class="rvt">En revisión</span>' : ''}</div></div>${ppill(a.p)}</div>`; };
  const it = (a, venc) => { const done = a.st === 'Terminado', rev = a.st === 'Necesita revisión';
    const tile = venc ? `<div class="tile red"><b>${+a.f.slice(8)}</b><small>${M3[+a.f.slice(5, 7) - 1]}</small></div>` : `<div class="tile"><b>${a.h}</b><small>hrs</small></div>`;
    return `<div class="it">${tile}<div><div class="t ${done ? 'done' : ''}">${esc(a.t)}</div><div class="s">${ptag(a.p)}<span class="tag tp">${esc(a.tipo)}</span>${venc ? `<span class="late">Venció el ${fs(a.f)} · ${a.h}</span>` : ''}${rev ? '<span class="tag rv">En revisión</span>' : ''}</div></div><button class="chk ${done || rev ? 'on' : ''}" data-a="${a.id}" aria-label="Marcar actividad"></button></div>`; };
  pintarCierre();
  document.getElementById('foot').innerHTML = `${av(S.yo, 40)}<div style="min-width:0"><b>${esc(yo.n)}</b><small>${esc(yo.rol)} · ${esc(yo.tipo)}</small></div>`;
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Inicio</h1><span class="date">${DIA[d.getDay()].replace(/^./, c => c.toUpperCase())} ${d.getDate()} de ${MES[d.getMonth()]}, ${d.getFullYear()}</span>
      <div class="acts">
        ${puedeCrearP() ? '<button class="btn" id="inact">Nueva actividad</button><button class="btn dark" id="inpro"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nuevo proyecto</button>' : ''}</div></div>
    <section class="band"><div><small>Innovación &amp; Disrupción · ${esc(yo.rol)}</small><h2>${sal}, ${esc(yo.n.split(' ')[0])}. Esto es lo que tienes en marcha.</h2></div>
      <div class="kp"><div class="kpi"><div class="l"><span>${IC.b}</span>Proyectos activos</div><b>${proys.length}</b><em>donde participas</em></div>
        <div class="kpi"><div class="l"><span>${IC.c}</span>Actividades abiertas</div><b>${mias.filter(abierta).length}</b><em>${venc.length} vencida(s)</em></div>
        <div class="kpi"><div class="l"><span>${IC.s}</span>Entregas</div><b>${semana}</b><em>esta semana</em></div></div></section>
    <div class="row3">
      <section class="feat"><div class="h"><h3>Mis proyectos activos</h3><button class="pl">Ver proyectos</button></div><div class="big">${proys.length}</div>
        ${proys.map(p => { const v = avance(p), ab = A.filter(a => a.p === p.id && a.r === S.yo && abierta(a)).length; return `<div class="fp"><i style="background:${p.c}"></i><span>${esc(p.n)}<small class="mini">${ab} actividad(es) mías · compromiso ${fs(p.comp)}</small></span><b>${v}%</b><div class="fbar"><i style="width:${Math.max(v, 3)}%;background:${p.c}"></i></div></div>`; }).join('') || '<p style="color:#BACEBD">No participas en proyectos activos.</p>'}</section>
      <section class="card"><div class="ch"><h3>Mis actividades de hoy</h3><span class="badge id r">${hoy.filter(a => a.st !== 'Terminado').length} por cerrar</span></div><span class="hint">${yo.admin ? 'Al marcarla, se cierra' : 'Al marcarla, se envía a revisión'}</span>
        ${hoy.length ? `<div class="rows">${hoy.slice(0, 5).map(a => rw(a, false)).join('')}</div>${hoy.length > 5 ? `<a class="more">Ver las ${hoy.length} actividades de hoy</a>` : ''}` : '<div class="empty">No tienes actividades para hoy.</div>'}</section>

    </div>
    <div class="row2">
      <section class="card" style="border-top:5px solid var(--bad)"><div class="ch"><h3>Actividades vencidas</h3><span class="badge bad r">${venc.length} vencida(s)</span></div><span class="hint">Atiéndelas o pide reprogramarlas</span>
        ${venc.length ? `<div class="rows">${venc.slice(0, 4).map(a => rw(a, true)).join('')}</div>${venc.length > 4 ? `<a class="more">Ver las ${venc.length} vencidas</a>` : ''}` : '<div class="empty">Sin actividades vencidas.</div>'}</section>
      <section class="card adj"><div class="ch"><h3>Requerimientos de ajuste</h3><span class="badge r" style="background:color-mix(in srgb,var(--warn) 15%,transparent);color:color-mix(in srgb,var(--warn) 75%,var(--ink))">${ajs.filter(j => j.st === 'Pendiente').length} pendiente(s)</span></div>
        <span class="hint" style="text-align:left">${yo.admin ? 'Ajustes que solicitaste después de revisar; da seguimiento a que se atiendan.' : 'Retroalimentación de tu supervisión: corrige y envía de nuevo a revisión.'}</span>
        ${ajs.length ? ajs.slice(0, 3).map(j => `<div class="aj"><div class="aj-h"><div class="t">${esc(j.t)}</div>${ppill(j.p)}</div>
          <div class="aj-q"><b>${yo.admin ? `Solicitaste a ${esc(PERS[j.para].n)}` : `${esc(PERS[j.sol].n)} · ${esc(PERS[j.sol].rol)}`} · ${fs(j.f)}</b>${esc(j.com)}</div>
          <div class="aj-f"><span class="st ${j.st === 'Pendiente' ? 'p' : 'r'}">${j.st}</span><span>Ajuste ${j.n} · ${j.ini ? `iniciado ${fs(j.ini.slice(0, 10))}` : 'sin iniciar'}</span>
          ${yo.admin ? '' : j.st === 'Pendiente' ? `<button class="btn2" data-ajv="${j.id}">${j.ini ? 'Registrar entrega del ajuste' : 'Registrar inicio del ajuste'}</button>` : '<span class="btn2 ok">Enviado a revisión</span>'}</div></div>`).join('') + (ajs.length > 3 ? `<a class="more">Ver los ${ajs.length} ajustes</a>` : '') : '<div class="empty">Sin ajustes pendientes.</div>'}</section>

    </div>
${(() => {
      const porRev = [...A.filter(a => a.sup === S.yo && a.r !== S.yo && a.st === 'Necesita revisión').map(a => ({ id: a.id, ind: false, t: a.t, d: `${pj(a.p).n} · ${PERS[a.r] ? PERS[a.r].n : ''}`, f: a.f })),
        ...IND.filter(a => a.aut === S.yo && a.sup && a.r !== S.yo && a.st === 'Necesita revisión').map(a => ({ id: a.id, ind: true, t: a.t, d: `Actividad individual · ${PERS[a.r] ? PERS[a.r].n : ''}`, f: a.doneH ? a.doneH.slice(0, 10) : a.f }))];
      const enviadas = [...A.filter(a => a.r === S.yo && a.st === 'Necesita revisión').map(a => ({ id: a.id, ind: false, t: a.t, d: `${pj(a.p).n} · revisa ${PERS[a.sup] ? PERS[a.sup].n : ''}` })),
        ...IND.filter(a => a.r === S.yo && a.st === 'Necesita revisión').map(a => ({ id: a.id, ind: true, t: a.t, d: `Actividad individual · autoriza ${PERS[a.aut] ? PERS[a.aut].n : ''}` }))];
      const fila = (x, btn) => `<div class="rw"><span class="okc" style="background:#3C74D6;color:#fff">${btn ? '!' : '…'}</span><div style="min-width:0"><div class="t">${esc(x.t)}</div><div class="m">${esc(x.d)}</div></div>${btn ? `<button class="btn dark sm" data-revv="${x.id}">Revisar</button>` : `<button class="btn sm" data-revv="${x.id}">Ver</button>`}</div>`;
      return `<section class="card nrev"><div class="ch"><h3>Necesita revisión</h3><span class="badge r" style="background:#EEF9EA;color:#3C74D6">${porRev.length} por revisar</span></div>
        <span class="hint" style="text-align:left">Actividades que el equipo terminó y esperan tu revisión o autorización.</span>
        ${porRev.length ? `<div class="rows">${porRev.map(x => fila(x, true)).join('')}</div>` : '<div class="empty">No tienes actividades por revisar.</div>'}
        ${enviadas.length ? `<div class="nrev-sub"><b>Enviaste a revisión</b><div class="rows">${enviadas.map(x => fila(x, false)).join('')}</div></div>` : ''}</section>`;
    })()}
<section class="card inn-card"><div class="ch"><h3><span class="star"><svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg></span>Innovación</h3><span class="est r">Semana del ${fs(lunes(HOY))}</span></div>
        <span class="hint" style="text-align:left">Cada lunes propones una herramienta o idea para optimizar tus tareas. <a class="golink" id="goinn">Ir a Innovación</a></span>
        <div class="innlist">${inns.map(n => { const hechos = n.sub.filter(x => x.d).length, pct = Math.round(hechos / n.sub.length * 100); return `<div class="inn"><div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1;min-width:0"><div class="t">${esc(n.n)}</div><div class="m">${yo.admin && n.r !== S.yo ? esc(PERS[n.r].n) + ' · ' : ''}Optimiza: ${esc(n.tarea)} · Ahorro estimado: ${n.ahorroE} h por semana</div></div><span class="est">${esc(n.est)}</span></div>
          <div class="gb"><i style="width:${Math.max(pct, 3)}%"></i></div><div class="pr"><span>${hechos} de ${n.sub.length} subtareas</span><b>${pct}%</b></div>
          ${n.r === S.yo ? `<details class="sts" ${S.open && S.open[n.id] ? 'open' : ''} data-det="${n.id}"><summary>Subtareas</summary>${n.sub.map((x, k) => `<label><input type="checkbox" data-sub="${n.id}:${k}" ${x.d ? 'checked' : ''}><span class="${x.d ? 'done' : ''}">${esc(x.x)}</span></label>`).join('')}</details>` : ''}</div>`; }).join('')}</div>${inns.length ? '' : '<div class="empty">Aún no registras tu innovación de la semana.</div>'}</section>
    <section class="card"><div class="ch"><h3>Calendario de la semana</h3><span class="sub">${fs(ws)} – ${fs(we)}</span><div class="wk r"><button class="ib" id="wp" aria-label="Semana anterior">‹</button><button class="pill ${S.wk ? '' : 'on'}" id="wt">Esta semana</button><button class="ib" id="wn" aria-label="Semana siguiente">›</button></div></div>
      <div class="week">${Array.from({ length: 7 }, (_, i) => add(ws, i)).map(f => { const xs = mias.filter(a => a.f === f).sort((x, y) => x.h.localeCompare(y.h)), dd = new Date(f + 'T12:00:00');
        return `<div class="day ${f === HOY ? 'hoy' : ''}"><div class="dh"><span>${DIA[dd.getDay()].slice(0, 3)}</span><b>${dd.getDate()}</b>${f === HOY ? '<em>HOY</em>' : ''}</div>${xs.slice(0, 3).map(a => `<div class="ev ${a.st === 'Terminado' ? 'done' : ''} ${vencida(a) ? 'lt' : ''}" style="--c:${vencida(a) ? 'var(--bad)' : pj(a.p).c}"><b>${esc(a.t)}</b><small>${a.h}${a.ent ? ' · ' + esc(a.ent) : ''}</small></div>`).join('') || '<div class="dempty">Sin actividades</div>'}${xs.length > 3 ? `<small class="sub" style="text-align:center">+${xs.length - 3} más</small>` : ''}</div>`; }).join('')}</div></section>
    `;
  document.querySelectorAll('[data-ajv]').forEach(b => b.onclick = () => IND.some(x => x.id === b.dataset.ajv) ? indDetalle(b.dataset.ajv) : actividad(b.dataset.ajv));
  document.querySelectorAll('[data-revv]').forEach(b => b.onclick = () => IND.some(x => x.id === b.dataset.revv) ? indDetalle(b.dataset.revv) : actividad(b.dataset.revv));
  document.querySelectorAll('.feat .pl').forEach(b => b.onclick = () => { S.view = 'proy'; render(); });
  if (document.getElementById('goinn')) document.getElementById('goinn').onclick = () => { S.view = 'inn'; render(); };
  document.querySelectorAll('[data-det]').forEach(d => d.ontoggle = () => { S.open = S.open || {}; S.open[d.dataset.det] = d.open; });
  document.querySelectorAll('[data-sub]').forEach(c => c.onchange = () => { const [id, k] = c.dataset.sub.split(':'); const n = INN.find(x => x.id === id); n.sub[+k].d = c.checked; if (n.est === 'Propuesta') n.est = 'En prueba'; if (n.sub.every(x => x.d)) { n.est = 'Por retroalimentar'; toast('Completaste las subtareas: retroalimenta la herramienta en Innovación.'); } else if (n.est === 'Por retroalimentar') n.est = 'En prueba'; render(); });
  (document.getElementById('as') || {}).onchange = e => { S.yo = e.target.value; S.wk = 0; render(); };
  document.getElementById('wp').onclick = () => { S.wk--; render(); }; document.getElementById('wn').onclick = () => { S.wk++; render(); }; document.getElementById('wt').onclick = () => { S.wk = 0; render(); };
  if (document.getElementById('inpro')) document.getElementById('inpro').onclick = () => proyectoForm();
  if (document.getElementById('inact')) document.getElementById('inact').onclick = () => elegirDestino();
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    if (IND.some(x => x.id === b.dataset.a)) { indDetalle(b.dataset.a); return; }
    const a = A.find(x => x.id === b.dataset.a);
    if (a.st === 'Requiere ajustes') { toast('Esta actividad tiene ajustes pendientes: atiéndelos en Requerimientos de ajuste.'); return; }
    const puedeCerrar = PERS[S.yo].admin && (a.sup === S.yo || a.r === S.yo);
    if (puedeCerrar) { a.st = a.st === 'Terminado' ? 'Pendiente' : 'Terminado'; a.fdone = a.st === 'Terminado' ? HOY : null; toast(a.st === 'Terminado' ? 'Actividad cerrada' : 'Actividad reabierta'); }
    else { a.st = a.st === 'Necesita revisión' ? 'En progreso' : 'Necesita revisión'; toast(a.st === 'Necesita revisión' ? `Enviada a revisión de ${PERS[a.sup].n}.` : 'Revisión cancelada'); }
    guardar(() => DB.estado('actividades', a.id, a.st));
    render();
  });
}

/* =====================================================================
   PROYECTOS
   ===================================================================== */
const avance = p => { const xs = A.filter(a => a.p === p.id); return xs.length ? Math.round(xs.filter(a => a.st === 'Terminado').length / xs.length * 100) : 0; };
const TIPOS = ['Investigación', 'Implementación', 'Automatización', 'Desarrollo de Recursos'];
const INSTS = ['Exponencial', 'Exponencial B2B', 'IBERO', 'UDLAP', 'IADA', 'UVM B2C', 'UVM B2C Carrusel', 'UVM B2B'];
const AREAS = ['Dirección General', 'Comercial B2B', 'Comercial B2C', 'Académico', 'Marketing', 'Chief of Staff'];
const COLS = [['Pendiente', '#8FA192'], ['En progreso', '#D99A12'], ['Necesita revisión', '#3C74D6'], ['Requiere ajustes', '#E86A17'], ['Terminado', '#2E9E62']];
const PAL = ['#E86A17', '#8DC63F', '#5145CD', '#D99A12', '#2E9E62', '#D94F86', '#3C74D6', '#2B4336'];
const FP = { tab: 'Activo', tipo: '', inst: '', area: '', mes: '' };
const mesL = f => `${MES[+f.slice(5, 7) - 1].replace(/^./, c => c.toUpperCase())} ${f.slice(0, 4)}`;
const ultimoAj = a => a.aj && a.aj.length ? a.aj[a.aj.length - 1] : null;
const nAj = a => a.aj ? a.aj.length : 0;
const fdt = s => s ? `${fs(s.slice(0, 10))} · ${s.slice(11, 16)}` : '—';
const visibles = () => PERS[S.yo].admin ? PROY : PERS[S.yo].ext ? proysArea(S.yo) : PROY.filter(p => p.eq.includes(S.yo));
const notifica = (k, msg) => toast(`Notificación enviada a ${PERS[k].n}: ${msg}`);

function openSheet(html, wide) { const sh = document.getElementById('sheet'); sh.innerHTML = html; sh.classList.toggle('wide', !!wide); sh.classList.add('on'); document.getElementById('scrim').classList.add('on'); sh.scrollTop = 0; sh.querySelectorAll('[data-close]').forEach(b => b.onclick = closeSheet); }
function closeSheet() { document.getElementById('sheet').classList.remove('on'); document.getElementById('scrim').classList.remove('on'); if (typeof trasCerrarFicha === 'function') trasCerrarFicha(); }
document.getElementById('scrim').onclick = closeSheet;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
const X = '<button class="x" data-close aria-label="Cerrar">✕</button>';

function renderProy() {
  const yo = PERS[S.yo], base = visibles();
  const meses = [...new Set(base.map(p => p.fsol.slice(0, 7)))].sort().reverse();
  const list = base.filter(p => estP(p) === FP.tab && (!FP.tipo || p.tipo === FP.tipo) && (!FP.inst || p.inst === FP.inst) && (!FP.area || p.area === FP.area) && (!FP.mes || p.fsol.slice(0, 7) === FP.mes)).sort((a, b) => a.comp.localeCompare(b.comp));
  const sel = (id, label, val, opts) => `<select class="fsel" id="${id}"><option value="">${label}: todos</option>${opts.map(o => `<option value="${esc(o[0])}" ${val === o[0] ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>${yo.ext ? 'Mis proyectos' : 'Proyectos'}</h1><span class="date">${base.length} proyecto(s)${yo.admin ? '' : yo.ext ? ` del área ${esc(yo.area)}` : ' en los que participas'}</span>
      <div class="acts">
        ${puedeCrearP() ? '<button class="btn dark" id="pnew"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nuevo proyecto</button>' : ''}</div></div>
    <div class="tools"><div class="seg" id="ptab">${['Activo', 'Standby', 'Terminado'].filter(t => t !== 'Standby' || base.some(p => p.sb) || FP.tab === 'Standby').map(t => `<button data-t="${t}" class="${FP.tab === t ? 'on' : ''}">${t === 'Activo' ? 'Activos' : t === 'Standby' ? 'En Standby' : 'Terminados'} · ${base.filter(p => estP(p) === t).length}</button>`).join('')}</div>
      ${sel('ftipo', 'Tipo', FP.tipo, TIPOS.map(x => [x, x]))}${sel('finst', 'Institución', FP.inst, INSTS.map(x => [x, x]))}${sel('farea', 'Área', FP.area, AREAS.map(x => [x, x]))}${sel('fmes', 'Mes de solicitud', FP.mes, meses.map(m => [m, mesL(m + '-01')]))}</div>
    ${list.length ? `<div class="pgal">${list.map(p => { const v = avance(p), xs = A.filter(a => a.p === p.id), aj = xs.filter(a => a.st === 'Requiere ajustes').length;
      return `<button class="pcard" data-pj="${p.id}"><div class="pcov" style="--c:${p.c}${fondoFoto(p.foto)}"><span class="chip">${esc(p.tipo)}</span>${p.sb ? '<span class="chip sbc">Standby</span>' : ''}${aj ? `<span class="chip warn">${aj} con ajustes</span>` : ''}<span class="pavs">${p.eq.map(k => av(k, 26)).join('')}</span></div>
        <div class="pbody"><div class="pt2">${esc(p.n)}</div><div class="pinst">${esc(p.inst)}</div>
          <div class="pgrid"><div><small>Área solicitante</small><b>${esc(p.area)}</b></div><div><small>Solicitud</small><b>${fs(p.fsol)}</b></div><div><small>Compromiso</small><b>${fs(p.comp)}</b></div></div>
          <div class="pfoot"><span>${xs.filter(a => a.st === 'Terminado').length} de ${xs.length} actividades</span><b>${v}%</b></div><div class="pbar"><i style="width:${Math.max(v, 2)}%;background:${p.c}"></i></div></div></button>`; }).join('')}</div>`
      : `<div class="empty">${base.length ? 'No hay proyectos con estos filtros.' : 'Aún no participas en proyectos.'}</div>`}
    <p class="note">${PERS[S.yo].ext ? `Ves los proyectos donde participa el área ${esc(PERS[S.yo].area)}, con el mismo avance que ve el equipo. La revisión de entregables se hace desde "Por revisar" o desde la ficha del proyecto.` : ''}</p><p class="note" style="${PERS[S.yo].ext ? 'display:none' : ''}">Los usuarios ven los proyectos en los que participan y pueden crear los suyos; cada quien edita y termina los proyectos que creó. Los becarios pueden crear proyectos y actividades, pero no editarlos ni cambiar sus fechas.</p>`;
  (document.getElementById('as') || {}).onchange = e => { S.yo = e.target.value; render(); };
  document.querySelectorAll('#ptab button').forEach(b => b.onclick = () => { FP.tab = b.dataset.t; render(); });
  [['ftipo', 'tipo'], ['finst', 'inst'], ['farea', 'area'], ['fmes', 'mes']].forEach(([id, k]) => document.getElementById(id).onchange = e => { FP[k] = e.target.value; render(); });
  document.querySelectorAll('[data-pj]').forEach(b => b.onclick = () => proyecto(b.dataset.pj));
  if (document.getElementById('pnew')) document.getElementById('pnew').onclick = () => proyectoForm();
}

// Standby: solo la administradora maestra pausa un proyecto; mientras está en Standby no cuenta en los indicadores
const sbBanner = p => p.sb ? `<section class="sbbox"><div><b>Proyecto en Standby${p.sbd ? ` desde el ${fs(p.sbd)}` : ''}</b><p>${esc(p.sbr || 'Sin razón registrada.')}</p><small>Mientras esté en Standby no cuenta en los indicadores, el flujo, la salud ni la distribución del portafolio.</small></div>${PERS[S.yo] && PERS[S.yo].maestra ? '<button class="btn dark sm" id="psbr">Reactivar proyecto</button>' : ''}</section>` : '';
function standbyForm(p) {
  openSheet(`<div class="sh-h"><h2>Poner en Standby</h2>${X}</div><p class="sub">"${esc(p.n)}" quedará pausado: deja de contar en los indicadores, el flujo, la salud y la distribución del portafolio hasta que lo reactives. Sus actividades e historial se conservan.</p>
    <div class="fg"><label class="f full"><span>Razón del Standby</span><textarea class="in" id="sbr" rows="4" placeholder="Ej. El área solicitante pausó el proyecto hasta definir presupuesto."></textarea></label></div>
    <div class="sh-f"><button class="btn" id="sbc">Cancelar</button><button class="btn dark" id="sbok">Poner en Standby</button></div>`);
  const g = x => document.getElementById(x);
  g('sbc').onclick = () => proyecto(p.id);
  g('sbok').onclick = () => { const r = g('sbr').value.trim(); if (!r) { toast('Escribe la razón del Standby.'); g('sbr').focus(); return; }
    p.sb = true; p.sbr = r; p.sbd = HOY; guardar(() => DB.standby(p), 'Proyecto en Standby: ya no cuenta en los indicadores'); render(); proyecto(p.id); };
}
const estP = p => p.est === 'Activo' && p.sb ? 'Standby' : p.est;
function proyectoForm(p) {
  const e = p ? { ...p, eq: [...p.eq] } : { n: '', tipo: TIPOS[0], inst: INSTS[0], area: AREAS[0], fsol: HOY, comp: add(HOY, 30), eq: [S.yo], c: PAL[PROY.length % PAL.length] };
  openSheet(`<div class="sh-h"><h2>${p ? 'Editar proyecto' : 'Nuevo proyecto'}</h2>${X}</div>
    <div class="fg"><label class="f full"><span>Proyecto</span><input class="in" id="fn" value="${esc(e.n)}" placeholder="Nombre del proyecto"></label>
      <label class="f"><span>Tipo de proyecto</span><select class="in" id="ft">${TIPOS.map(x => `<option ${e.tipo === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="f"><span>Institución</span><select class="in" id="fi">${INSTS.map(x => `<option ${e.inst === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="f full"><span>Área solicitante</span><select class="in" id="fa">${AREAS.map(x => `<option ${e.area === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="f"><span>Fecha de solicitud</span><input class="in" type="date" id="fs" value="${e.fsol}"></label>
      <label class="f"><span>Fecha compromiso</span><input class="in" type="date" id="fc" value="${e.comp}"></label>
      <div class="f full"><span>Equipo involucrado</span><div class="opts" id="feq">${Object.entries(EQ()).map(([k, x]) => `<button type="button" class="opt ${e.eq.includes(k) ? 'on' : ''}" data-k="${k}">${x.n}</button>`).join('')}</div></div>
      ${portadaCampo('ffoto', 'Foto del proyecto', p && p.foto)}
      <div class="f full"><span>Color</span><div class="sws">${PAL.map(c => `<button type="button" class="sw ${e.c === c ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Color"></button>`).join('')}</div></div></div>
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="fok">${p ? 'Guardar cambios' : 'Crear proyecto'}</button></div>`);
  document.querySelectorAll('#feq .opt').forEach(b => b.onclick = () => b.classList.toggle('on'));
  document.querySelectorAll('.sw').forEach(b => b.onclick = () => { e.c = b.dataset.c; document.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x === b)); });
  const fotoP = {}; enlazarPortada('ffoto', fotoP);
  document.getElementById('fok').onclick = () => {
    const n = document.getElementById('fn').value.trim(); if (!n) { toast('Escribe el nombre del proyecto.'); return; }
    const eq = [...document.querySelectorAll('#feq .opt.on')].map(b => b.dataset.k); if (!eq.length) { toast('Selecciona al menos a una persona.'); return; }
    const row = { n, tipo: document.getElementById('ft').value, inst: document.getElementById('fi').value, area: document.getElementById('fa').value, fsol: document.getElementById('fs').value, comp: document.getElementById('fc').value, eq, c: e.c };
    let it = p; if (p) Object.assign(p, row); else { it = { id: uid(), est: 'Activo', creador: S.yo, ...row }; if (!PERS[S.yo].admin && !it.eq.includes(S.yo)) it.eq.push(S.yo); PROY.push(it); }
    if (fotoP.blob) toast('Guardando proyecto y foto…');
    guardar(async () => { await DB.proyecto(it, !p); await guardarPortada('proyectos', it, fotoP); }, p ? 'Proyecto actualizado' : 'Proyecto creado').then(() => { render(); if (document.getElementById('sheet').classList.contains('on') && fotoP.blob) proyecto(it.id); }); closeSheet(); render(); proyecto(it.id);
  };
}

function gantt(p, xs) {
  if (!xs.length) return '<div class="empty">Agrega actividades para ver el cronograma.</div>';
  const segs = a => (a.aj || []).map(j => [j.f, (j.fin || j.ini && a.st === 'Requiere ajustes' && HOY || (a.st === 'Requiere ajustes' ? HOY : j.f)).slice(0, 10)]);
  const ini = xs.map(a => a.ini).sort()[0], end = [p.comp, HOY, ...xs.map(a => a.f), ...xs.flatMap(a => segs(a).map(s => s[1]))].sort().pop();
  const span = (new Date(end) - new Date(ini)) / 864e5 + 1, pos = f => ((new Date(f) - new Date(ini)) / 864e5) / span * 100, w = (a, b) => Math.max(1.2, ((new Date(b) - new Date(a)) / 864e5 + 1) / span * 100);
  return `<div class="gnt">${[...xs].sort(ordMan).map(a => `<div class="gr"><div class="gl">${av(a.r, 22)}<div style="min-width:0"><b>${esc(a.t)}</b><small>${fs(a.ini)} – ${fs(a.f)}${nAj(a) ? ` · ${nAj(a)} ajuste${nAj(a) > 1 ? 's' : ''}` : ''}</small></div></div>
      <div class="gtr"><i class="gb ${a.st === 'Terminado' ? '' : 'soft'}" style="left:${pos(a.ini)}%;width:${w(a.ini, a.f)}%;--c:${p.c}"></i>${segs(a).map(([a0, a1]) => `<i class="gx" style="left:${pos(a0)}%;width:${w(a0, a1)}%"></i>`).join('')}
      ${HOY >= ini && HOY <= end ? `<b class="gtoday" style="left:${pos(HOY)}%"></b>` : ''}<b class="gcomp" style="left:${pos(p.comp)}%"></b></div></div>`).join('')}
    <div class="gleg"><span><i class="lg1" style="--c:${p.c}"></i>Planeado</span><span><i class="lg2"></i>Tiempo extra por ajustes</span><span><i class="lg3"></i>Hoy</span><span><i class="lg4"></i>Compromiso</span></div></div>`;
}

function proyecto(id) {
  const p = PROY.find(x => x.id === id); if (!p) return; if (S.ordP && S.ordP !== id) S.ordP = null;
  const yo = PERS[S.yo], xs = A.filter(a => a.p === id).sort(ordMan), v = avance(p), totAj = xs.reduce((n, a) => n + nAj(a), 0);
  const card = a => { const u = ultimoAj(a), mia = a.sup === S.yo && a.st === 'Necesita revisión';
    return `<button class="kc ${a.st === 'Requiere ajustes' ? 'prio' : ''} ${mia ? 'rev' : ''}" data-ver="${a.id}"><div class="kc-h">${av(a.r, 22)}<span>${esc(PERS[a.r].n)}</span><span class="kd ${a.st !== 'Terminado' && a.f < HOY ? 'late' : ''}">${fs(a.f)} · ${a.h}</span></div>
      <div class="kt">${esc(a.t)}</div>${a.val ? `<div class="kval">${a.ext ? EXC[extEst(a)][1] : 'Validación del área'}</div>` : ''}<div class="km">Supervisa ${esc(PERS[a.sup].n)}${nAj(a) ? ` · <b class="kn">${nAj(a)} ajuste${nAj(a) > 1 ? 's' : ''}</b>` : ''}</div>
      ${a.st === 'Requiere ajustes' && u ? `<div class="kaj"><b>Prioridad · ajuste ${nAj(a)}</b>${esc(u.com)}<small>${u.ini ? `Inicio ${fdt(u.ini)}` : 'Sin iniciar'}${u.fin ? ` · entrega ${fdt(u.fin)}` : ''}</small></div>` : ''}
      ${mia ? '<div class="krev">Te toca revisar</div>' : ''}</button>`; };
  openSheet(`<div class="sh-h"><span class="chip dark" style="--c:${p.c}">${esc(p.tipo)}</span><span class="chip">${esc(p.inst)}</span><span class="chip ${p.est === 'Activo' ? 'id' : 'ok'}">${p.est}</span>${p.sb ? '<span class="chip sbc">Standby</span>' : ''}${p.est === 'Terminado' && yo.admin ? `<span class="vchip ${p.imp && p.imp.final ? 'ok' : ''}">${p.imp && p.imp.final ? 'Impacto validado' : 'Impacto por validar'}</span>` : ''}${X}</div>
    <div class="ban" style="--c:${p.c}${fondoFoto(p.foto, true)}"></div>
    <h2 class="ptitle">${esc(p.n)}</h2>${sbBanner(p)}
    <div class="dl"><div><small>Área solicitante</small><b>${esc(p.area)}</b></div><div><small>Fecha de solicitud</small><b>${fs(p.fsol)}</b></div><div><small>Fecha compromiso</small><b>${fs(p.comp)}</b></div><div><small>Ajustes solicitados</small><b>${totAj}</b></div></div>
    <div class="adv"><b>${v}%</b><div><div class="pbar"><i style="width:${Math.max(v, 2)}%;background:${p.c}"></i></div><small>${xs.filter(a => a.st === 'Terminado').length} de ${xs.length} actividades terminadas</small></div></div>
    <h3 class="sh3">Equipo involucrado</h3><div class="people">${p.eq.map(k => { const ab = xs.filter(a => a.r === k && a.st !== 'Terminado').length, aj = xs.filter(a => a.r === k).reduce((n, a) => n + nAj(a), 0); return `<div class="person">${av(k, 32)}<div><b>${esc(PERS[k].n)}</b><small>${esc(PERS[k].rol)} · ${ab} abierta(s)${aj ? ` · <span class="kn">${aj} ajuste${aj > 1 ? 's' : ''} recibido${aj > 1 ? 's' : ''}</span>` : ''}</small></div></div>`; }).join('')}</div>
    ${esExt(S.yo) ? extBloque(p) : ''}
    <div class="sh3 row"><h3 class="sh3" style="margin:0">Cronograma general</h3><span class="sub">La línea marca hoy; la punteada, el compromiso</span></div>${gantt(p, xs)}
    <div class="sh3 row"><h3 class="sh3" style="margin:0">Actividades</h3><span class="sub">${esExt(S.yo) ? 'Avance del equipo por actividad. Abre una actividad para ver su detalle.' : 'Abre una actividad para actualizar su estatus, revisarla o registrar ajustes.'}</span>${(yo.admin || gestiona(p)) && xs.length > 1 ? `<button class="btn sm ${S.ordP === id ? 'dark' : ''}" id="pord"><svg viewBox="0 0 24 24"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg>${S.ordP === id ? 'Listo' : 'Ordenar actividades'}</button>` : ''}${puedeAgregarAct(p) ? '<button class="btn dark sm" id="anew"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nueva actividad</button>' : ''}</div>
    ${S.ordP === id ? `<div class="ordlist"><p class="ordtip">Arrastra los recuadros o usa las flechas para poner cada actividad en su lugar. Este orden se aplica en todas las columnas y en el Cronograma general.</p>${xs.map((a, i) => cardOrd(a, i, xs.length)).join('')}</div>` : `<div class="board">${COLS.map(([k, c]) => { const ys = xs.filter(a => a.st === k); return `<div class="bc ${k === 'Requiere ajustes' ? 'adjcol' : ''}" style="--c:${c}"><div class="bh"><i></i>${k}<span>${ys.length}</span></div>${ys.map(card).join('') || '<div class="bempty">Sin actividades</div>'}</div>`; }).join('')}</div>`}
    ${gestiona(p) ? `<div class="sh-f">${PERS[S.yo].maestra ? '<button class="btn" id="pdel" style="margin-right:auto;color:var(--bad)">Eliminar proyecto</button>' : ''}${PERS[S.yo].maestra && p.est === 'Activo' && !p.sb ? '<button class="btn sbb" id="psb">Poner en Standby</button>' : ''}<button class="btn" id="pedit">Editar proyecto</button>${p.sb ? '' : `<button class="btn dark" id="pend">${p.est === 'Activo' ? 'Marcar como terminado' : 'Reactivar proyecto'}</button>`}</div>` : ''}`, true);
  document.getElementById('sheet').querySelectorAll('[data-ver]').forEach(b => b.onclick = () => actividad(b.dataset.ver));
  // Acomodar el orden de la columna Pendiente
  const reabrir = () => { const sh = document.getElementById('sheet'), y = sh.scrollTop; proyecto(id); sh.scrollTop = y; };
  if (document.getElementById('pord')) document.getElementById('pord').onclick = () => { S.ordP = S.ordP === id ? null : id; if (!S.ordP) toast('Orden guardado'); reabrir(); };
  const mover = (aid, dest) => { const ys = [...xs], i = ys.findIndex(a => a.id === aid); if (i < 0 || dest < 0 || dest >= ys.length || dest === i) return;
    const [m] = ys.splice(i, 1); ys.splice(dest, 0, m); const cambio = ys.filter((a, j) => a.o !== j + 1); ys.forEach((a, j) => { a.o = j + 1; });
    guardar(() => Promise.all(cambio.map(a => DB.orden(a)))); reabrir(); };
  const posP = aid => [...xs].findIndex(a => a.id === aid);
  document.querySelectorAll('#sheet [data-up]').forEach(b => b.onclick = () => mover(b.dataset.up, posP(b.dataset.up) - 1));
  document.querySelectorAll('#sheet [data-dn]').forEach(b => b.onclick = () => mover(b.dataset.dn, posP(b.dataset.dn) + 1));
  document.querySelectorAll('#sheet [data-ord]').forEach(el => {
    el.ondragstart = e => { e.dataTransfer.setData('text/plain', el.dataset.ord); e.dataTransfer.effectAllowed = 'move'; el.classList.add('drag'); };
    el.ondragend = () => el.classList.remove('drag');
    el.ondragover = e => { e.preventDefault(); el.classList.add('over'); };
    el.ondragleave = () => el.classList.remove('over');
    el.ondrop = e => { e.preventDefault(); el.classList.remove('over'); const aid = e.dataTransfer.getData('text/plain'); if (aid && aid !== el.dataset.ord) mover(aid, posP(el.dataset.ord)); };
  });
  document.querySelectorAll('#sheet [data-acr]').forEach(b => b.onclick = () => acRevisar(b.dataset.acr));
  document.querySelectorAll('#sheet [data-acf]').forEach(b => b.onclick = () => acRetro(b.dataset.acf));
  if (document.getElementById('pedit')) document.getElementById('pedit').onclick = () => proyectoForm(p);
  if (document.getElementById('psb')) document.getElementById('psb').onclick = () => standbyForm(p);
  if (document.getElementById('psbr')) document.getElementById('psbr').onclick = () => { p.sb = false; p.sbr = ''; p.sbd = null; guardar(() => DB.standby(p), 'Proyecto reactivado: vuelve a contar en los indicadores'); render(); proyecto(p.id); };
  if (document.getElementById('pdel')) document.getElementById('pdel').onclick = () => borrarProyecto(p);
  if (document.getElementById('pend')) document.getElementById('pend').onclick = () => { if (p.est === 'Activo' && !confirm('¿Marcar el proyecto como terminado? Pasará a Impacto validado para registrar la retroalimentación.')) return; p.est = p.est === 'Activo' ? 'Terminado' : 'Activo'; if (p.est === 'Terminado') { p.fter = HOY; } delete p.imp; guardar(() => DB.estadoProyecto(p)); toast(p.est === 'Terminado' ? 'Proyecto terminado. Ya aparece en Impacto validado para registrar la retroalimentación.' : 'Proyecto reactivado'); render(); proyecto(id); };
  if (document.getElementById('anew')) document.getElementById('anew').onclick = () => actividadForm(p);
}

const campos = (a, editable, p) => `
  <label class="f"><span>Responsable</span>${editable && (gestiona(p) || a.creador === S.yo) ? `<select class="in" id="xr">${[...p.eq, ...areaResp(p)].map(k => `<option value="${k}" ${a.r === k ? 'selected' : ''}>${PERS[k].n}${PERS[k].ext ? ' · ' + esc(PERS[k].area) : ''}</option>`).join('')}</select>` : `<div class="ro">${av(a.r, 22)} ${esc(PERS[a.r].n)}</div>`}</label>
  <label class="f"><span>Supervisor de la actividad</span><select class="in" id="xs" ${editable ? '' : 'disabled'}>${Object.entries(EQ()).map(([k, x]) => `<option value="${k}" ${a.sup === k ? 'selected' : ''}>${x.n} · ${x.rol}</option>`).join('')}</select></label>
  <label class="f"><span>Inicio</span><input class="in" type="date" id="xi" value="${a.ini}" ${editable ? '' : 'disabled'}></label>
  <label class="f"><span>Fecha de entrega</span><input class="in" type="date" id="xf" value="${a.f}" ${editable ? '' : 'disabled'}></label>
  <label class="f"><span>Hora de entrega</span><input class="in" type="time" id="xh" value="${a.h}" ${editable ? '' : 'disabled'}></label>
  <label class="f"><span>Entregable</span><input class="in" id="xe" value="${esc(a.ent || '')}" ${editable ? '' : 'disabled'}></label>
  <label class="f full"><span>¿Dónde está el entregable?</span><input class="in" id="xu" value="${esc(a.ubi || '')}" placeholder="Liga o ruta: Drive, Dropbox, plataforma" ${editable ? '' : 'disabled'}></label>
  <label class="f full"><span>Notas</span><textarea class="in" id="xn" rows="3" ${editable ? '' : 'disabled'}>${esc(a.notas || '')}</textarea></label>
  <label class="f full chk2"><input type="checkbox" id="xv" ${a.val ? 'checked' : ''} ${editable && gestiona(p) ? '' : 'disabled'}><span>Requiere validación del área solicitante (${esc(p.area)})${a.ext ? ` · estado: ${EXC[extEst(a)][1].toLowerCase()}` : ''}</span></label>`;
const leer = a => { const g = id => document.getElementById(id); if (g('xr')) a.r = g('xr').value; a.sup = g('xs').value; a.ini = g('xi').value; a.f = g('xf').value; a.h = g('xh').value; a.ent = g('xe').value.trim(); a.ubi = g('xu').value.trim(); a.notas = g('xn').value.trim(); if (g('xv')) a.val = g('xv').checked; };

// Orden de actividades por nombre, respetando la numeración (1.-, 2.-, … 10.-)
const ordAct = (a, b) => String(a.t || '').localeCompare(String(b.t || ''), 'es', { numeric: true, sensitivity: 'base' });
// Manda el orden que acomodó el equipo (tablero y cronograma); lo que no tiene orden va después, por número y nombre
const ordMan = (a, b) => (a.o ?? 1e9) - (b.o ?? 1e9) || ordAct(a, b), ordPend = ordMan;
const cardOrd = (a, i, n) => `<div class="kc ord" draggable="true" data-ord="${a.id}"><span class="ordn">${i + 1}</span><div class="ordt"><div class="kt">${esc(a.t)}</div><div class="km">${PERS[a.r] ? esc(PERS[a.r].n) : ''} · ${fs(a.f)} <span class="ordst" style="--c:${(COLS.find(c => c[0] === a.st) || ['', '#8FA192'])[1]}">${esc(a.st)}</span></div></div><div class="ordb"><button type="button" data-up="${a.id}" ${i ? '' : 'disabled'} aria-label="Subir">↑</button><button type="button" data-dn="${a.id}" ${i < n - 1 ? '' : 'disabled'} aria-label="Bajar">↓</button></div></div>`;
function actividad(id) {
  const a = A.find(x => x.id === id), p = pj(a.p), yo = PERS[S.yo];
  const esResp = a.r === S.yo, esSup = a.sup === S.yo, edit = (esResp || yo.admin || gestionaAct(a)) && a.st !== 'Terminado' && a.st !== 'Requiere ajustes';
  const u = ultimoAj(a), editNom = !esBec() && (edit || yo.admin || gestiona(p) || a.creador === S.yo);
  let bloque = '';
  if (a.st === 'Necesita revisión' && esSup) bloque = `<section class="revbox"><h3>Revisión</h3><p class="sub">${esc(PERS[a.r].n)} envió esta actividad a revisión${nAj(a) ? ` (vuelta ${nAj(a) + 1})` : ''}. Revisa el entregable y decide.</p>
      <details class="drop" id="ajd"><summary>Requiere ajustes</summary><label class="f full"><span>Ajustes necesarios</span><textarea class="in" id="ajt" rows="5" placeholder="Anota todos los ajustes: qué corregir y cómo saber que quedó bien."></textarea></label><div class="sh-f" style="margin-top:10px"><button class="btn warn" id="dev">Devolver</button></div></details>
      <div class="sh-f"><button class="btn ok" id="term">Marcar como terminado</button></div></section>`;
  else if (a.st === 'Necesita revisión') bloque = `<section class="revbox info"><h3>En revisión</h3><p class="sub">Esperando la revisión de ${esc(PERS[a.sup].n)}.</p></section>`;
  if (a.st === 'Requiere ajustes' && u) bloque = `<section class="revbox adj"><h3>Requiere ajustes · ajuste ${nAj(a)}</h3><blockquote><cite>${esc(PERS[u.sol].n)} el ${fs(u.f)}</cite>${esc(u.com)}</blockquote>
      ${esResp ? `<div class="fg"><label class="f"><span>Inicio del ajuste (fecha y hora)</span><input class="in" type="datetime-local" id="aji" value="${u.ini || ''}"></label><label class="f"><span>Entrega del ajuste (fecha y hora)</span><input class="in" type="datetime-local" id="ajf" value="${u.fin || ''}"></label></div>
      <p class="sub">Al guardar con la fecha de entrega, la actividad regresa a revisión y se notifica a ${esc(PERS[a.sup].n)}.</p><div class="sh-f"><button class="btn dark" id="ajg">Guardar</button></div>` : `<p class="sub">${u.ini ? `Inicio: ${fdt(u.ini)}` : 'El responsable aún no registra el inicio del ajuste.'}${u.fin ? ` · Entrega: ${fdt(u.fin)}` : ''}</p>`}</section>`;
  openSheet(`<div class="sh-h"><span class="chip dark" style="--c:${p.c}">${esc(p.n)}</span>${nAj(a) ? `<span class="chip warn">${nAj(a)} ajuste${nAj(a) > 1 ? 's' : ''}</span>` : ''}${X}</div><h2 class="ptitle">${esc(a.t)}</h2>
    ${bloque}
    <div class="fg">
      ${editNom ? `<label class="f full"><span>Nombre de la actividad</span><input class="in" id="xt" value="${esc(a.t)}" placeholder="Ej. 1.- Diagnóstico inicial"></label>` : ''}
      <label class="f full"><span>Estatus</span>${edit && esResp || edit && (yo.admin || gestionaAct(a)) ? `<div class="opts" id="xst">${['Pendiente', 'En progreso', 'Necesita revisión'].map(s => `<button type="button" class="opt ${a.st === s ? 'on' : ''}" data-s="${s}">${s}</button>`).join('')}</div>` : `<div class="ro">${a.st}</div>`}</label>
      ${campos(a, edit && !esBec(), p)}</div>${esBec() && edit ? '<p class="sub becn">Como becario puedes cambiar el estatus y registrar dónde está el entregable. Para cambiar fechas u otros datos, pide apoyo a una administradora.</p>' : ''}
    <h3 class="sh3">Historial de ajustes · ${nAj(a)}</h3>${nAj(a) ? `<div class="hist">${a.aj.map((j, i) => `<div class="hi"><b>Ajuste ${i + 1}${j.area ? ' del área solicitante' : ''} · ${esc(PERS[j.sol].n)}, ${fs(j.f)}</b><p>${esc(j.com)}</p><small>Inicio ${fdt(j.ini)} · Entrega ${fdt(j.fin)}</small></div>`).join('')}</div>` : '<div class="empty">Esta actividad no ha requerido ajustes.</div>'}
    <div class="sh-f"><button class="btn" id="back">Volver al proyecto</button>${edit || editNom ? '<button class="btn dark" id="save">Guardar</button>' : ''}</div>`, true);
  const g = id2 => document.getElementById(id2);
  if (esBec() && edit && g('xu')) g('xu').disabled = false;
  document.querySelectorAll('#xst .opt').forEach(b => b.onclick = () => document.querySelectorAll('#xst .opt').forEach(x => x.classList.toggle('on', x === b)));
  g('back').onclick = () => proyecto(p.id);
  if (g('save')) g('save').onclick = () => { const nom = g('xt') ? g('xt').value.trim() : a.t; if (!nom) { toast('Escribe el nombre de la actividad.'); return; }
    if (!edit) { a.t = nom; guardar(() => DB.actividad(a)); toast('Nombre actualizado'); render(); proyecto(p.id); return; }
    a.t = nom; const antes = a.st; leer(a); const st = document.querySelector('#xst .opt.on'); if (st) a.st = st.dataset.s; guardar(() => DB.actividad(a));
    if (a.st === 'Necesita revisión' && antes !== 'Necesita revisión') notifica(a.sup, `"${a.t}" está lista para revisión.`); else toast('Actividad guardada');
    render(); proyecto(p.id); };
  if (g('term')) g('term').onclick = () => { a.st = 'Terminado'; a.fdone = HOY; guardar(() => DB.estado('actividades', a.id, 'Terminado')); if (a.val) { a.ext = { st: 'Por validar', fenv: HOY }; const k = Object.keys(PERS).find(x => PERS[x].ext && PERS[x].area === p.area); toast(`Aprobada internamente y enviada a revisión de ${k ? PERS[k].n : 'el área'} (${p.area}).`); } else notifica(a.r, `"${a.t}" fue aprobada y marcada como terminada.`); render(); proyecto(p.id); };
  if (g('dev')) g('dev').onclick = () => { const com = g('ajt').value.trim(); if (!com) { toast('Anota los ajustes necesarios antes de devolver.'); return; }
    a.aj = a.aj || []; const nj = { id: uid(), com, sol: S.yo, f: HOY, ini: null, fin: null }; a.aj.push(nj); a.st = 'Requiere ajustes';
    guardar(async () => { await DB.ajuste(nj, 'actividad_id', a.id); await DB.estado('actividades', a.id, 'Requiere ajustes'); });
    notifica(a.r, `"${a.t}" regresó con ajustes. Atiéndela con prioridad.`); render(); proyecto(p.id); };
  if (g('ajg')) g('ajg').onclick = () => { u.ini = g('aji').value || null; u.fin = g('ajf').value || null;
    if (u.fin && !u.ini) { toast('Registra también el inicio del ajuste.'); return; }
    guardar(async () => { await DB.ajusteFechas(u); if (u.fin) await DB.estado('actividades', a.id, 'Necesita revisión'); });
    if (u.fin) { a.st = 'Necesita revisión'; notifica(a.sup, `"${a.t}" tiene el ajuste ${nAj(a)} listo para revisión.`); } else toast('Inicio del ajuste guardado');
    render(); u.fin ? proyecto(p.id) : actividad(a.id); };
}

function actividadForm(p) {
  const a = { r: gestiona(p) ? (p.eq.find(k => !PERS[k].admin) || p.eq[0]) : S.yo, sup: gestiona(p) ? S.yo : (p.eq.find(k => PERS[k] && PERS[k].admin && k !== S.yo) || S.yo), ini: HOY, f: add(HOY, 5), h: '17:00', ent: '', ubi: '', notas: '' };
  openSheet(`<div class="sh-h"><h2>Nueva actividad</h2>${X}</div><p class="sub">${esc(p.n)} · inicia como Pendiente.</p>
    <div class="fg"><label class="f full"><span>Actividad</span><input class="in" id="at" placeholder="Ej. 1.- Diagnóstico inicial"></label><p class="sub" style="grid-column:1/-1;margin:-4px 0 0">Las actividades se ordenan por nombre; numéralas (1.-, 2.-, 3.-) para fijar el orden.</p>
      <label class="f"><span>Responsable</span><select class="in" id="xr">${[...p.eq, ...areaResp(p)].map(k => `<option value="${k}" ${a.r === k ? 'selected' : ''}>${PERS[k].n}${PERS[k].ext ? ' · ' + esc(PERS[k].area) : ''}</option>`).join('')}</select></label>
      ${campos(a, true, p).replace(/<label class="f"><span>Responsable<\/span>[\s\S]*?<\/label>/, '')}</div>
    <div class="sh-f"><button class="btn" id="ac">Cancelar</button><button class="btn dark" id="aok">Agregar actividad</button></div>`);
  document.getElementById('ac').onclick = () => proyecto(p.id);
  document.getElementById('aok').onclick = () => { const t = document.getElementById('at').value.trim(); if (!t) { toast('Escribe la actividad.'); return; }
    const n = { id: uid(), p: p.id, t, st: 'Pendiente', aj: [], creador: S.yo }; leer(n); A.push(n); guardar(() => DB.actividad(n, true), 'Actividad agregada como Pendiente'); render(); proyecto(p.id); };
}


/* =====================================================================
   PROGRAMAS EN CURSO (solo administradoras)
   ===================================================================== */
const mk = (n, d0, nSes, salto, profs) => { const ses = nSes ? Array.from({ length: nSes }, (_, i) => add(HOY, d0 + i * salto)) : []; return { n, ses, profs, ini: nSes ? ses[0] : add(HOY, d0), fin: nSes ? ses[ses.length - 1] : add(HOY, d0 + salto) }; };
const PROGS = [];
const FG = { tab: 'En curso', inst: '', mo: 0 };
function progAv(g) {
  const ms = [...g.mods].sort((a, b) => a.ini.localeCompare(b.ini));
  const hechos = ms.filter(m => m.fin < HOY).length, cur = ms.find(m => m.ini <= HOY && m.fin >= HOY), sig = ms.find(m => m.ini > HOY);
  return { pct: ms.length ? Math.round(hechos / ms.length * 100) : 0, cur, sig, ms, hechos, rango: ms.length ? [ms[0].ini, ms.map(m => m.fin).sort().pop()] : null };
}
function eventosDia(f, progs) {
  const out = [];
  progs.forEach(g => g.mods.forEach(m => {
    if (g.porSes && m.ses.length) {
      m.ses.forEach((d, i) => { if (d === f) out.push({ g, m, tipo: i === 0 && m.ses.length > 1 ? 'ini' : i === m.ses.length - 1 && m.ses.length > 1 ? 'fin' : 'ses', txt: m.ses.length === 1 ? 'Sesión' : i === 0 ? `Inicia · sesión 1` : i === m.ses.length - 1 ? `Termina · sesión ${i + 1}` : `Sesión ${i + 1}` }); });
    } else { if (m.ini === f) out.push({ g, m, tipo: 'ini', txt: 'Inicia' }); if (m.fin === f && m.fin !== m.ini) out.push({ g, m, tipo: 'fin', txt: 'Termina' }); }
  }));
  return out;
}
function renderProg() {
  const list = PROGS.filter(g => g.est === FG.tab && (!FG.inst || g.inst === FG.inst));
  const base = new Date(HOY.slice(0, 8) + '01T12:00:00'); base.setMonth(base.getMonth() + FG.mo);
  const y = base.getFullYear(), mo = base.getMonth(), primero = iso(base), ult = iso(new Date(y, mo + 1, 0, 12));
  const desde = add(primero, -((base.getDay() + 6) % 7)), semanas = Math.ceil(((new Date(ult) - new Date(desde)) / 864e5 + 1) / 7);
  const progsCal = PROGS.filter(g => !FG.inst || g.inst === FG.inst);
  const delMes = progsCal.filter(g => g.mods.some(m => m.fin >= primero && m.ini <= ult));
  const cal = `<section class="mcal"><div class="ch"><h3>${MES[mo].replace(/^./, c => c.toUpperCase())} ${y}</h3><span class="msub">Sesiones, inicios y cierres de módulos</span><div class="wk r"><button class="ib" id="mp" aria-label="Mes anterior">‹</button><button class="pill ${FG.mo ? '' : 'on'}" id="mt">Este mes</button><button class="ib" id="mn" aria-label="Mes siguiente">›</button></div></div>
    <div class="mgrid">${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => `<div class="mhd">${d}</div>`).join('')}
    ${Array.from({ length: semanas * 7 }, (_, i) => add(desde, i)).map(f => { const es = eventosDia(f, progsCal), fuera = f.slice(0, 7) !== primero.slice(0, 7);
      return `<div class="mday ${fuera ? 'out' : ''} ${f === HOY ? 'hoy' : ''} ${es.length ? 'has' : ''}"><div class="mnum">${+f.slice(8)}</div>
        ${es.slice(0, 3).map(e => `<button class="mev ${e.tipo}" data-pg="${e.g.id}" style="--c:${e.g.c}" title="${esc(e.g.n)} · ${esc(e.m.n)}"><b>${e.txt}</b>${esc(e.m.n)}</button>`).join('')}${es.length > 3 ? `<small class="more2">+${es.length - 3} más</small>` : ''}</div>`; }).join('')}</div>
    <div class="mcal-list">${Array.from({ length: +ult.slice(8) }, (_, i) => add(primero, i)).map(f => ({ f, es: eventosDia(f, progsCal) })).filter(x => x.es.length).map(x => `<div class="mcl-d ${x.f === HOY ? 'hoy' : ''}"><b>${DIA[new Date(x.f + 'T12:00:00').getDay()].slice(0, 3)} ${+x.f.slice(8)}</b><div>${x.es.map(e => `<button class="mev ${e.tipo}" data-pg="${e.g.id}" style="--c:${e.g.c}"><b>${e.txt}</b>${esc(e.m.n)}<small>${esc(e.g.n)}</small></button>`).join('')}</div></div>`).join('') || '<div class="dempty">Sin eventos este mes</div>'}</div>
    <div class="mleg">${delMes.map(g => `<span><i style="background:${g.c}"></i>${esc(g.n)}</span>`).join('') || '<span>Sin programas este mes</span>'}<span class="ky"><em class="k1"></em>Inicio</span><span class="ky"><em class="k2"></em>Sesión</span><span class="ky"><em class="k3"></em>Cierre</span></div></section>`;
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Programas en curso</h1><span class="date">${PROGS.filter(g => g.est === 'En curso').length} en operación</span>
      <div class="acts">
        <button class="btn dark" id="gnew"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nuevo programa</button></div></div>
    ${cal}
    <div class="tools"><div class="seg" id="gtab">${['En curso', 'Terminado'].map(t => `<button data-t="${t}" class="${FG.tab === t ? 'on' : ''}">${t === 'En curso' ? 'En curso' : 'Terminados'} · ${PROGS.filter(g => g.est === t).length}</button>`).join('')}</div>
      <select class="fsel" id="ginst"><option value="">Institución: todas</option>${INSTS.map(x => `<option ${FG.inst === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
    ${list.length ? `<div class="pgal">${list.map(g => { const a = progAv(g); return `<button class="pcard" data-pg="${g.id}"><div class="pcov" style="--c:${g.c}${fondoFoto(g.foto)}"><span class="chip">${esc(g.cli)}</span><span class="chip">${g.mods.length} módulos</span>${g.porSes ? `<span class="chip">${g.nSes} sesión${g.nSes > 1 ? 'es' : ''} por módulo</span>` : ''}${g.grupos > 1 ? `<span class="chip">${g.grupos} grupos</span>` : ''}</div>
      <div class="pbody"><div class="pt2">${esc(g.n)}</div><div class="pinst">${esc(g.inst)}</div><div class="sub" style="font-size:12px">${a.rango ? `${fs(a.rango[0])} – ${fs(a.rango[1])}` : 'Sin fechas'}</div>
        <div class="pfoot"><span>Avance</span><b>${a.pct}%</b></div><div class="pbar"><i style="width:${Math.max(a.pct, 2)}%;background:${g.c}"></i></div>
        <div class="pnext">${a.cur ? `<b>En curso:</b> ${esc(a.cur.n)} · termina ${fs(a.cur.fin)}` : a.sig ? `<b>Próximo:</b> ${esc(a.sig.n)} · inicia ${fs(a.sig.ini)}` : 'Todos los módulos concluidos'}</div></div></button>`; }).join('')}</div>`
      : '<div class="empty">No hay programas en esta vista.</div>'}
    <p class="note">Solo administradoras ven esta sección. Cada módulo y cada sesión generan avisos.</p>`;
  (document.getElementById('as') || {}).onchange = e => { S.yo = e.target.value; render(); };
  document.querySelectorAll('#gtab button').forEach(b => b.onclick = () => { FG.tab = b.dataset.t; render(); });
  document.getElementById('ginst').onchange = e => { FG.inst = e.target.value; render(); };
  document.getElementById('mp').onclick = () => { FG.mo--; render(); }; document.getElementById('mn').onclick = () => { FG.mo++; render(); }; document.getElementById('mt').onclick = () => { FG.mo = 0; render(); };
  document.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => programa(b.dataset.pg));
  document.getElementById('gnew').onclick = () => programaForm();
}
function programa(id) {
  const g = PROGS.find(x => x.id === id), a = progAv(g), ms = a.ms;
  const ini = a.rango ? a.rango[0] : HOY, fin = a.rango ? a.rango[1] : HOY;
  const span = Math.max(1, (new Date(fin) - new Date(ini)) / 864e5 + 1), pos = f => ((new Date(f) - new Date(ini)) / 864e5) / span * 100;
  openSheet(`<div class="sh-h"><span class="chip dark" style="--c:${g.c}">${esc(g.cli)}</span><span class="chip">${esc(g.inst)}</span><span class="chip ${g.est === 'En curso' ? 'id' : 'ok'}">${g.est}</span>${X}</div>
    <div class="ban" style="--c:${g.c}${fondoFoto(g.foto, true)}"></div><h2 class="ptitle">${esc(g.n)}</h2>
    <div class="dl"><div><small>Cliente</small><b>${esc(g.cli)}</b></div><div><small>Horas</small><b>${g.horas}</b></div><div><small>Grupos</small><b>${g.grupos}</b></div><div><small>Sesiones</small><b>${g.porSes ? `${g.nSes} por módulo` : 'No se divide'}</b></div><div><small>Periodo</small><b>${fs(ini)} – ${fs(fin)}</b></div></div>
    <div class="adv"><b>${a.pct}%</b><div><div class="pbar"><i style="width:${Math.max(a.pct, 2)}%;background:${g.c}"></i></div><small>${a.hechos} de ${ms.length} módulos concluidos${a.cur ? ` · en curso: ${esc(a.cur.n)}` : ''}</small></div></div>
    <div class="sh3 row"><h3 class="sh3" style="margin:0">Cronograma</h3><span class="sub">${g.porSes ? 'Los puntos marcan las sesiones; la línea, hoy' : 'La línea marca hoy'}</span></div>
    <div class="gnt">${ms.map(m => `<div class="gr"><div class="gl"><span class="mdot" style="background:${g.c}"></span><div style="min-width:0"><b>${esc(m.n)}</b><small>${fs(m.ini)} – ${fs(m.fin)}</small></div></div><div class="gtr"><i class="gb soft" style="left:${pos(m.ini)}%;width:${Math.max(1.5, ((new Date(m.fin) - new Date(m.ini)) / 864e5 + 1) / span * 100)}%;--c:${g.c}"></i>${(g.porSes ? m.ses : []).map(d => `<span class="sdot" style="left:calc(${pos(d)}% + ${50 / span}%);--c:${g.c}" title="${fs(d)}"></span>`).join('')}${HOY >= ini && HOY <= fin ? `<b class="gtoday" style="left:${pos(HOY)}%"></b>` : ''}</div></div>`).join('')}</div>
    <h3 class="sh3">Módulos</h3><div class="mods">${ms.map(m => { const st = m.fin < HOY ? ['Concluido', 'ok'] : m.ini <= HOY ? ['En curso', 'id'] : ['Próximo', '']; return `<div class="mod" style="--c:${g.c}"><div><b>${esc(m.n)}</b><small>${fs(m.ini)} – ${fs(m.fin)}</small>
      ${g.porSes && m.ses.length ? `<div class="sesl">${m.ses.map((d, i) => `<span class="${d < HOY ? 'past' : d === HOY ? 'today' : ''}">Sesión ${i + 1} · ${fs(d)}</span>`).join('')}</div>` : ''}
      <div class="profs">${m.profs.map((p, i) => `<span>${g.grupos > 1 ? `<b>Grupo ${i + 1}</b> ` : '<b>Profesor</b> '}${esc(p || 'Por asignar')}</span>`).join('')}</div></div><span class="chip ${st[1]}">${st[0]}</span></div>`; }).join('')}</div>
    <div class="sh-f"><button class="btn" id="gst">${g.est === 'En curso' ? 'Marcar como terminado' : 'Reactivar'}</button><button class="btn dark" id="ged">Editar programa</button></div>`, true);
  document.getElementById('ged').onclick = () => programaForm(g);
  document.getElementById('gst').onclick = () => { g.est = g.est === 'En curso' ? 'Terminado' : 'En curso'; guardar(() => DB.programa(g)); toast(g.est === 'Terminado' ? 'Programa terminado' : 'Programa reactivado'); render(); programa(g.id); };
}
function programaForm(g) {
  const e = g ? JSON.parse(JSON.stringify(g)) : { n: '', cli: '', inst: INSTS[0], horas: '', grupos: 1, porSes: false, nSes: 2, c: PAL[(PROGS.length + 2) % PAL.length], mods: [] }; e._fp = {};
  const ajusta = () => { const ng = Math.max(1, +e.grupos || 1), ns = Math.max(1, +e.nSes || 1);
    e.mods.forEach(m => { m.profs = Array.from({ length: ng }, (_, i) => (m.profs || [])[i] || ''); if (e.porSes) m.ses = Array.from({ length: ns }, (_, i) => (m.ses || [])[i] || ''); }); };
  const draw = () => {
    ajusta(); const ng = Math.max(1, +e.grupos || 1);
    openSheet(`<div class="sh-h"><h2>${g ? 'Editar programa' : 'Nuevo programa'}</h2>${X}</div>
      <div class="fg"><label class="f full"><span>Nombre del programa</span><input class="in" id="gn" value="${esc(e.n)}"></label>
        <label class="f"><span>Cliente</span><input class="in" id="gc" value="${esc(e.cli)}"></label>
        <label class="f"><span>Institución</span><select class="in" id="gi">${INSTS.map(x => `<option ${e.inst === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label class="f"><span>Horas totales</span><input class="in" type="number" min="0" id="gh" value="${e.horas}"></label>
        <label class="f"><span>Grupos</span><input class="in" type="number" min="1" max="20" id="gg" value="${e.grupos}"></label>
        <div class="f"><span>¿El programa se divide por sesiones?</span><div class="opts" id="gses"><button type="button" class="opt ${e.porSes ? 'on' : ''}" data-v="1">Sí</button><button type="button" class="opt ${e.porSes ? '' : 'on'}" data-v="0">No</button></div></div>
        ${e.porSes ? `<label class="f"><span>Número de sesiones por módulo</span><input class="in" type="number" min="1" max="20" id="gns" value="${e.nSes}"></label>` : '<div></div>'}
        ${portadaCampo('gfoto', 'Foto del programa', e._fp && e._fp.prev !== undefined ? e._fp.prev : (g && g.foto))}
        <div class="f full"><span>Color</span><div class="sws">${PAL.map(c => `<button type="button" class="sw ${e.c === c ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Color"></button>`).join('')}</div></div></div>
      <h3 class="sh3">Módulos</h3>${e.mods.length ? e.mods.map((m, i) => `<div class="mcard"><div class="mc-h"><input class="in" data-m="${i}" data-k="n" value="${esc(m.n)}" placeholder="Nombre del módulo"><button class="x" data-md="${i}" aria-label="Quitar módulo">✕</button></div>
          ${e.porSes ? `<div class="mc-l">Fechas de las sesiones</div><div class="mc-g">${m.ses.map((d, j) => `<label class="f"><span>Sesión ${j + 1}</span><input class="in" type="date" data-ses="${i}:${j}" value="${d}"></label>`).join('')}</div>`
            : `<div class="mc-g"><label class="f"><span>Inicio</span><input class="in" type="date" data-m="${i}" data-k="ini" value="${m.ini || ''}"></label><label class="f"><span>Fin</span><input class="in" type="date" data-m="${i}" data-k="fin" value="${m.fin || ''}"></label></div>`}
          <div class="mc-l">${ng > 1 ? 'Profesores por grupo' : 'Profesor'}</div><div class="mc-g">${m.profs.map((p, j) => `<label class="f"><span>${ng > 1 ? `Grupo ${j + 1}` : 'Nombre'}</span><input class="in" data-prof="${i}:${j}" value="${esc(p)}" placeholder="Profesor"></label>`).join('')}</div></div>`).join('')
        : '<div class="empty">Agrega los módulos; cada uno generará avisos de inicio y fin.</div>'}
      <button class="btn sm" id="madd" style="margin-top:10px">+ Agregar módulo</button>
      <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="gok">${g ? 'Guardar cambios' : 'Crear programa'}</button></div>`, true);
    const v = id => document.getElementById(id);
    const sync = () => { e.n = v('gn').value; e.cli = v('gc').value; e.inst = v('gi').value; e.horas = v('gh').value; e.grupos = Math.max(1, +v('gg').value || 1); if (v('gns')) e.nSes = Math.max(1, +v('gns').value || 1);
      document.querySelectorAll('[data-m]').forEach(i => e.mods[+i.dataset.m][i.dataset.k] = i.value);
      document.querySelectorAll('[data-ses]').forEach(i => { const [a, b] = i.dataset.ses.split(':'); e.mods[+a].ses[+b] = i.value; });
      document.querySelectorAll('[data-prof]').forEach(i => { const [a, b] = i.dataset.prof.split(':'); e.mods[+a].profs[+b] = i.value; }); };
    v('gg').onchange = () => { sync(); draw(); }; if (v('gns')) v('gns').onchange = () => { sync(); draw(); };
    document.querySelectorAll('#gses .opt').forEach(b => b.onclick = () => { sync(); e.porSes = b.dataset.v === '1'; draw(); });
    document.querySelectorAll('.sw').forEach(b => b.onclick = () => { e.c = b.dataset.c; document.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x === b)); });
    v('madd').onclick = () => { sync(); const last = e.mods[e.mods.length - 1], d0 = last && last.fin ? add(last.fin, 1) : HOY;
      e.mods.push({ n: `Módulo ${e.mods.length + 1}`, ini: d0, fin: add(d0, 6), ses: e.porSes ? Array.from({ length: e.nSes }, (_, j) => add(d0, j * 7)) : [], profs: [] }); draw(); };
    document.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { sync(); e.mods.splice(+b.dataset.md, 1); draw(); });
    enlazarPortada('gfoto', e._fp);
    v('gok').onclick = () => { sync(); if (!e.n.trim()) { toast('Escribe el nombre del programa.'); return; }
      if (e.porSes && e.mods.some(m => m.ses.some(d => !d))) { toast('Captura la fecha de cada sesión.'); return; }
      if (!e.porSes && e.mods.some(m => !m.ini || !m.fin)) { toast('Cada módulo necesita fecha de inicio y fin.'); return; }
      e.mods.forEach(m => { if (e.porSes) { const s2 = [...m.ses].sort(); m.ses = s2; m.ini = s2[0]; m.fin = s2[s2.length - 1]; } else m.ses = []; });
      const row = { n: e.n.trim(), cli: e.cli.trim(), inst: e.inst, horas: +e.horas || 0, grupos: e.grupos, porSes: e.porSes, nSes: e.porSes ? e.nSes : 0, c: e.c, mods: e.mods };
      let it = g; if (g) Object.assign(g, row); else { it = { id: uid(), est: 'En curso', ...row }; PROGS.push(it); }
      const fp = e._fp; guardar(async () => { await DB.programa(it, !g); await guardarPortada('programas', it, fp); }).then(() => render());
      toast(g ? 'Programa actualizado' : 'Programa creado. Te avisaremos de cada sesión, inicio y fin de módulo.'); render(); programa(g ? g.id : PROGS[PROGS.length - 1].id); };
  };
  draw();
}


/* =====================================================================
   INNOVACIÓN
   ===================================================================== */
const ESTI = { 'Propuesta': ['#8FA192', 'Propuesta'], 'En prueba': ['#C9962B', 'En prueba'], 'Por retroalimentar': ['#3C74D6', 'Por retroalimentar'], 'Adoptada': ['#2E9E62', 'Se queda'], 'Descartada': ['#8A8A86', 'No se queda'] };
const FI = { tab: 'Activas', per: '', est: '' };
const cerrada = n => ['Adoptada', 'Descartada'].includes(n.est);
const pctI = n => n.sub.length ? Math.round(n.sub.filter(x => x.d).length / n.sub.length * 100) : 0;
const chipI = n => `<span class="ichip" style="--c:${ESTI[n.est][0]}">${ESTI[n.est][1]}</span>`;
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>';

function renderInn() {
  const yo = PERS[S.yo], mias = INN.filter(n => n.r === S.yo), base = yo.admin ? INN : mias, sem = lunes(HOY);
  const activas = base.filter(n => !cerrada(n)), adopt = base.filter(n => n.est === 'Adoptada'), cerr = base.filter(cerrada);
  const horas = adopt.reduce((a, n) => a + (+n.fb?.real || 0), 0), porRet = base.filter(n => n.est === 'Por retroalimentar').length;
  const list = base.filter(n => (FI.tab === 'Activas' ? !cerrada(n) : cerrada(n)) && (!FI.per || n.r === FI.per) && (!FI.est || n.est === FI.est)).sort((a, b) => b.sem.localeCompare(a.sem));
  const equipo = Object.keys(EQ()), propSem = k => INN.some(n => n.r === k && n.sem === sem);
  const kpi = (l, v, s) => `<div class="kpi"><div class="l">${l}</div><b>${v}</b><em>${s}</em></div>`;
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Innovación</h1><span class="date">Semana del ${fs(sem)}</span>
      <div class="acts">
        <button class="btn gold" id="inew">${STAR}Nueva herramienta</button></div></div>
    <section class="iband"><div><span class="medal">${STAR}</span><div><h2>${yo.admin ? 'Innovación del equipo' : 'Tus herramientas de innovación'}</h2><p>${yo.admin ? 'Cada lunes, cada integrante propone una herramienta para optimizar sus tareas. Aquí ves su avance, su retroalimentación y si se quedó en el trabajo diario.' : 'Propón una herramienta cada lunes, registra sus avances y, al final, decide si se queda en tu trabajo diario.'}</p></div></div>
      <div class="kp">${yo.admin
        ? kpi('Propuestas esta semana', `${equipo.filter(propSem).length}/${equipo.length}`, 'integrantes') + kpi('En prueba', activas.length, `${porRet} por retroalimentar`) + kpi('Se quedaron', adopt.length, `${cerr.length ? Math.round(adopt.length / cerr.length * 100) : 0}% de adopción`) + kpi('Horas ahorradas', horas, 'por semana, en total')
        : kpi('Activas', activas.length, `${porRet} por retroalimentar`) + kpi('Se quedaron', adopt.length, 'en tu trabajo diario') + kpi('Horas ahorradas', horas, 'por semana') + kpi('Esta semana', propSem(S.yo) ? 'Lista' : 'Pendiente', propSem(S.yo) ? 'ya propusiste' : 'propón una herramienta')}</div></section>
    ${yo.admin ? `<section class="card monday"><div class="ch"><h3>Sesión del lunes · semana del ${fs(sem)}</h3><span class="sub r">Quién ya propuso su herramienta</span></div><div class="mlist">${equipo.map(k => { const n = INN.find(x => x.r === k && x.sem === sem); return `<button class="mp ${n ? 'ok' : ''}" ${n ? `data-in="${n.id}"` : ''}>${av(k, 30)}<div><b>${esc(PERS[k].n)}</b><small>${n ? esc(n.n) : 'Pendiente de proponer'}</small></div></button>`; }).join('')}</div></section>` : ''}
    <div class="tools"><div class="seg" id="itab">${['Activas', 'Cerradas'].map(t => `<button data-t="${t}" class="${FI.tab === t ? 'on' : ''}">${t} · ${t === 'Activas' ? activas.length : cerr.length}</button>`).join('')}</div>
      ${yo.admin ? `<select class="fsel" id="iper"><option value="">Persona: todas</option>${equipo.map(k => `<option value="${k}" ${FI.per === k ? 'selected' : ''}>${PERS[k].n}</option>`).join('')}</select>` : ''}
      <select class="fsel" id="iest"><option value="">Estado: todos</option>${Object.keys(ESTI).map(k => `<option value="${k}" ${FI.est === k ? 'selected' : ''}>${ESTI[k][1]}</option>`).join('')}</select></div>
    ${list.length ? `<div class="igal">${list.map(n => { const pc = pctI(n); return `<button class="icard ${n.est === 'Adoptada' ? 'won' : ''}" data-in="${n.id}"><div class="ic-h">${yo.admin ? av(n.r, 26) : ''}<span class="sub">Semana del ${fs(n.sem)}</span>${chipI(n)}</div>
      <div class="ic-t">${esc(n.n)}</div><div class="ic-m">Para ${esc(n.tarea.toLowerCase())}</div>
      <div class="gb"><i style="width:${Math.max(pc, 3)}%"></i></div><div class="pr"><span>${n.sub.filter(x => x.d).length} de ${n.sub.length} subtareas · ${n.av.length} avance(s)</span><b>${pc}%</b></div>
      <div class="ic-f">${n.fb ? `<span>Ahorro real: <b>${n.fb.real} h/sem</b></span>` : `<span>Ahorro estimado: <b>${n.ahorroE} h/sem</b></span>`}${n.est === 'Por retroalimentar' && n.r === S.yo ? '<span class="cta">Retroalimentar</span>' : ''}</div></button>`; }).join('')}</div>`
      : `<div class="empty">${FI.tab === 'Activas' ? 'No hay herramientas activas. Propón una con "Nueva herramienta".' : 'Aún no hay herramientas cerradas.'}</div>`}`;
  (document.getElementById('as') || {}).onchange = e => { S.yo = e.target.value; render(); };
  document.querySelectorAll('#itab button').forEach(b => b.onclick = () => { FI.tab = b.dataset.t; render(); });
  if (document.getElementById('iper')) document.getElementById('iper').onchange = e => { FI.per = e.target.value; render(); };
  document.getElementById('iest').onchange = e => { FI.est = e.target.value; render(); };
  document.querySelectorAll('[data-in]').forEach(b => b.onclick = () => innDetalle(b.dataset.in));
  document.getElementById('inew').onclick = () => innForm();
}

function innForm() {
  const mias = A.filter(a => a.r === S.yo && a.st !== 'Terminado');
  openSheet(`<div class="sh-h"><span class="medal sm">${STAR}</span><h2>Nueva herramienta de innovación</h2>${X}</div><p class="sub">Propón una herramienta o idea que haga más rápida alguna de tus tareas.</p>
    <div class="fg"><label class="f full"><span>Herramienta o idea</span><input class="in" id="nn" placeholder="Ej. Plantillas automáticas para cargar contenidos"></label>
      <label class="f full"><span>¿Qué tarea optimiza?</span><select class="in" id="nt">${mias.map(a => `<option>${esc(a.t)}</option>`).join('')}<option value="__otra">Otra tarea</option></select></label>
      <label class="f full hidden" id="ntw"><span>Describe la tarea</span><input class="in" id="nto"></label>
      <label class="f full"><span>Objetivo</span><textarea class="in" id="no" rows="2" placeholder="Qué quieres lograr y cómo sabrás que funcionó"></textarea></label>
      <label class="f"><span>Semana</span><input class="in" type="date" id="ns" value="${lunes(HOY)}"></label>
      <label class="f"><span>Ahorro estimado (horas por semana)</span><input class="in" type="number" min="0" step="0.5" id="na" value="1"></label>
      <label class="f full"><span>Subtareas (una por línea)</span><textarea class="in" id="nsb" rows="4" placeholder="Investigar opciones&#10;Probar con un caso real&#10;Presentar resultados el lunes"></textarea></label></div>
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn gold" id="nok">${STAR}Proponer herramienta</button></div>`);
  const g = id => document.getElementById(id);
  g('nt').onchange = () => g('ntw').classList.toggle('hidden', g('nt').value !== '__otra');
  g('nok').onclick = () => { const n = g('nn').value.trim(), tarea = g('nt').value === '__otra' ? g('nto').value.trim() : g('nt').value; const sub = g('nsb').value.split('\n').map(x => x.trim()).filter(Boolean);
    if (!n) { toast('Escribe el nombre de la herramienta.'); return; } if (!tarea) { toast('Indica qué tarea optimiza.'); return; } if (!sub.length) { toast('Agrega al menos una subtarea.'); return; }
    const it = { id: uid(), r: S.yo, n, tarea, obj: g('no').value.trim(), sem: g('ns').value, ahorroE: +g('na').value || 0, est: 'Propuesta', sub: sub.map(x => ({ x, d: false })), av: [], com: [] };
    INN.push(it); guardar(() => DB.innovacion(it, true)); toast('Herramienta propuesta. Preséntala en la sesión del lunes.'); render(); innDetalle(it.id); };
}

function innDetalle(id) {
  const n = INN.find(x => x.id === id), yo = PERS[S.yo], mio = n.r === S.yo, pc = pctI(n);
  const fbForm = mio && !cerrada(n) && (n.est === 'Por retroalimentar' || S.fbOpen === id);
  openSheet(`<div class="sh-h"><span class="medal sm">${STAR}</span>${chipI(n)}<span class="chip">Semana del ${fs(n.sem)}</span>${X}</div>
    <h2 class="ptitle">${esc(n.n)}</h2>
    <div class="dl"><div><small>Responsable</small><b>${esc(PERS[n.r].n)}</b></div><div><small>Tarea que optimiza</small><b>${esc(n.tarea)}</b></div><div><small>Ahorro estimado</small><b>${n.ahorroE} h por semana</b></div>${n.fb ? `<div><small>Ahorro real</small><b>${n.fb.real} h por semana</b></div>` : ''}</div>
    ${n.obj ? `<p class="iobj"><b>Objetivo:</b> ${esc(n.obj)}</p>` : ''}
    <div class="adv gold"><b>${pc}%</b><div><div class="gb"><i style="width:${Math.max(pc, 3)}%"></i></div><small>${n.sub.filter(x => x.d).length} de ${n.sub.length} subtareas completadas</small></div></div>
    <div class="icols">
      <section><h3 class="sh3">Subtareas</h3><div class="sublist">${n.sub.map((x, k) => `<label class="${x.d ? 'd' : ''}"><input type="checkbox" data-isub="${k}" ${x.d ? 'checked' : ''} ${mio && !cerrada(n) ? '' : 'disabled'}><span>${esc(x.x)}</span></label>`).join('')}</div>
        ${mio && !cerrada(n) ? '<div class="addrow"><input class="in" id="nsub" placeholder="Agregar subtarea"><button class="btn sm" id="nsubok">Agregar</button></div>' : ''}</section>
      <section><h3 class="sh3">Avances</h3>${n.av.length ? `<div class="avl">${[...n.av].reverse().map(a => `<div class="avi"><b>${fs(a.f)}</b><p>${esc(a.t)}</p></div>`).join('')}</div>` : '<div class="empty">Aún no hay avances registrados.</div>'}
        ${mio && !cerrada(n) ? '<div class="addrow"><input class="in" id="navv" placeholder="¿Qué avanzaste? Ej. Probé la plantilla con el bloque 3"><button class="btn sm" id="navok">Registrar</button></div>' : ''}</section>
    </div>
    ${n.fb ? `<section class="fbbox ${n.est === 'Adoptada' ? 'won' : 'lost'}"><h3>${n.est === 'Adoptada' ? 'Se queda en el trabajo diario' : 'No se queda en el trabajo diario'}</h3>
        <div class="dl"><div><small>¿Cumplió el objetivo?</small><b>${esc(n.fb.cumple)}</b></div><div><small>Ahorro real</small><b>${n.fb.real} h por semana</b></div><div><small>Fecha de decisión</small><b>${fs(n.fb.f)}</b></div></div>
        <p><b>Aprendizaje:</b> ${esc(n.fb.aprendi)}</p><p><b>Motivo de la decisión:</b> ${esc(n.fb.motivo)}</p></section>`
      : fbForm ? `<section class="fbbox"><h3>Retroalimentación final</h3><p class="sub">Evalúa la herramienta y decide si se queda en tu trabajo diario.</p>
        <div class="fg"><div class="f full"><span>¿Cumplió el objetivo?</span><div class="opts" id="fbc">${['Sí', 'Parcialmente', 'No'].map(x => `<button type="button" class="opt" data-x="${x}">${x}</button>`).join('')}</div></div>
          <label class="f"><span>Ahorro real (horas por semana)</span><input class="in" type="number" min="0" step="0.5" id="fbr" value="${n.ahorroE}"></label><div></div>
          <label class="f full"><span>¿Qué aprendiste?</span><textarea class="in" id="fba" rows="3"></textarea></label>
          <div class="f full"><span>Decisión</span><div class="opts" id="fbd"><button type="button" class="opt" data-x="Adoptada">Se queda en mi trabajo diario</button><button type="button" class="opt" data-x="Descartada">No se queda</button></div></div>
          <label class="f full"><span>Motivo de la decisión</span><textarea class="in" id="fbm" rows="2"></textarea></label></div>
        <div class="sh-f"><button class="btn gold" id="fbok">${STAR}Guardar retroalimentación</button></div></section>`
      : mio && !cerrada(n) ? `<div class="sh-f" style="justify-content:flex-start"><button class="btn" id="fbopen">Retroalimentar y decidir ahora</button><span class="sub">Al completar todas las subtareas se te pedirá la retroalimentación.</span></div>` : ''}
    <h3 class="sh3">Comentarios de supervisión</h3>${n.com.length ? `<div class="avl">${n.com.map(c => `<div class="avi">${av(c.k, 22)}<div><b>${esc(PERS[c.k].n)} · ${fs(c.f)}</b><p>${esc(c.t)}</p></div></div>`).join('')}</div>` : '<div class="empty">Sin comentarios.</div>'}
    ${yo.admin && !mio ? '<div class="addrow"><input class="in" id="ncom" placeholder="Deja un comentario o sugerencia"><button class="btn sm" id="ncomok">Comentar</button></div>' : ''}
    <div class="sh-f"><button class="btn" data-close>Cerrar</button></div>`, true);
  const g = x => document.getElementById(x);
  document.querySelectorAll('[data-isub]').forEach(c => c.onchange = () => { n.sub[+c.dataset.isub].d = c.checked; if (n.est === 'Propuesta') n.est = 'En prueba';
    if (n.sub.every(x => x.d)) { n.est = 'Por retroalimentar'; toast('Completaste las subtareas: ahora retroalimenta la herramienta.'); } else if (n.est === 'Por retroalimentar') n.est = 'En prueba'; guardar(() => DB.innovacion(n)); render(); innDetalle(id); });
  if (g('nsubok')) g('nsubok').onclick = () => { const t = g('nsub').value.trim(); if (!t) return; n.sub.push({ x: t, d: false }); if (n.est === 'Por retroalimentar') n.est = 'En prueba'; guardar(() => DB.innovacion(n)); render(); innDetalle(id); };
  if (g('navok')) g('navok').onclick = () => { const t = g('navv').value.trim(); if (!t) return; n.av.push({ f: HOY, t }); if (n.est === 'Propuesta') n.est = 'En prueba'; guardar(() => DB.innovacion(n)); toast('Avance registrado'); render(); innDetalle(id); };
  if (g('fbopen')) g('fbopen').onclick = () => { S.fbOpen = id; innDetalle(id); };
  document.querySelectorAll('#fbc .opt,#fbd .opt').forEach(b => b.onclick = () => b.parentElement.querySelectorAll('.opt').forEach(x => x.classList.toggle('on', x === b)));
  if (g('fbok')) g('fbok').onclick = () => { const c = document.querySelector('#fbc .on'), d = document.querySelector('#fbd .on');
    if (!c || !d) { toast('Indica si cumplió el objetivo y tu decisión.'); return; } if (!g('fba').value.trim() || !g('fbm').value.trim()) { toast('Escribe tu aprendizaje y el motivo de la decisión.'); return; }
    n.fb = { cumple: c.dataset.x, real: +g('fbr').value || 0, aprendi: g('fba').value.trim(), motivo: g('fbm').value.trim(), f: HOY }; n.est = d.dataset.x; S.fbOpen = null; guardar(() => DB.innovacion(n));
    toast(n.est === 'Adoptada' ? 'La herramienta se queda en tu trabajo diario.' : 'Retroalimentación guardada. La herramienta se cerró.'); render(); innDetalle(id); };
  if (g('ncomok')) g('ncomok').onclick = () => { const t = g('ncom').value.trim(); if (!t) return; n.com.push({ k: S.yo, f: HOY, t }); guardar(() => DB.comentarioInn(n, t)); toast(`Comentario enviado a ${PERS[n.r].n}`); innDetalle(id); };
}


/* =====================================================================
   IMPACTO VALIDADO (solo administradoras)
   ===================================================================== */
const FIV = { tab: 'Por validar', area: '', inst: '' };
const MEDIOS = ['Reunión', 'Correo', 'Llamada', 'Encuesta', 'Mensaje'];
const VALOR = { 'Sí': ['#2E9E62', 'Sí sirvió'], 'Parcialmente': ['#D99A12', 'Sirvió parcialmente'], 'No': ['#D6453D', 'No sirvió'] };
const diasEntre = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
const estadoImp = p => p.imp && p.imp.final ? 'Validado' : p.imp ? 'En seguimiento' : 'Pendiente';
function renderImp() {
  const term = PROY.filter(p => p.est === 'Terminado'), val = term.filter(p => p.imp && p.imp.final), pend = term.filter(p => !(p.imp && p.imp.final));
  const prom = val.length ? Math.round(val.reduce((a, p) => a + diasEntre(p.fter, p.imp.frec), 0) / val.length) : 0;
  const list = (FIV.tab === 'Por validar' ? pend : val).filter(p => (!FIV.area || p.area === FIV.area) && (!FIV.inst || p.inst === FIV.inst)).sort((a, b) => FIV.tab === 'Por validar' ? a.fter.localeCompare(b.fter) : b.imp.frec.localeCompare(a.imp.frec));
  const porArea = AREAS.map(a => ({ a, t: term.filter(p => p.area === a).length, v: val.filter(p => p.area === a).length })).filter(x => x.t);
  const kpi = (l, v, s, c) => `<div class="kpi"><div class="l">${l}</div><b style="${c ? `color:${c}` : ''}">${v}</b><em>${s}</em></div>`;
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Impacto validado</h1><span class="date">${term.length} proyecto(s) terminados</span>
      <div class="acts"></div></div>
    <section class="band vband"><div><small>Indicador del área</small><h2>Lo que entregamos, ¿sirvió?</h2><p class="sub" style="margin:6px 0 0">Cada proyecto terminado se valida con la retroalimentación del área solicitante.</p></div>
      <div class="kp" style="grid-template-columns:repeat(4,1fr)">${kpi('Impacto validado', val.length, `de ${term.length} terminados`, 'var(--good)')}${kpi('Por validar', pend.length, `${pend.filter(p => diasEntre(p.fter, HOY) > 15).length} con más de 15 días`, pend.length ? 'var(--warn)' : '')}${kpi('Tasa de validación', `${term.length ? Math.round(val.length / term.length * 100) : 0}%`, 'meta sugerida: 100%')}${kpi('Días para validar', prom, 'promedio desde el cierre')}</div></section>
    <div class="vgrid">
      <div>
        <div class="tools"><div class="seg" id="vtab">${['Por validar', 'Validados'].map(t => `<button data-t="${t}" class="${FIV.tab === t ? 'on' : ''}">${t} · ${t === 'Por validar' ? pend.length : val.length}</button>`).join('')}</div>
          <select class="fsel" id="varea"><option value="">Área solicitante: todas</option>${AREAS.map(x => `<option ${FIV.area === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
          <select class="fsel" id="vinst"><option value="">Institución: todas</option>${INSTS.map(x => `<option ${FIV.inst === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        ${list.length ? `<div class="vlist">${list.map(p => { const st = estadoImp(p), d = diasEntre(p.fter, HOY);
          return `<article class="vcard ${st === 'Validado' ? 'ok' : ''}" style="--c:${p.c}"><div class="vc-h"><span class="vbar"></span><div style="flex:1;min-width:0"><div class="pt2">${esc(p.n)}</div><div class="sub" style="font-size:12px">${esc(p.area)} · ${esc(p.inst)} · ${esc(p.tipo)}</div></div>
            ${st === 'Validado' ? `<span class="vchip ok">Impacto validado</span>` : st === 'En seguimiento' ? '<span class="vchip seg">En seguimiento</span>' : `<span class="vchip ${d > 15 ? 'late' : ''}">Pendiente · ${d} día${d === 1 ? '' : 's'}</span>`}</div>
            <div class="vmeta"><span>Terminado el <b>${fs(p.fter)}</b></span>${p.imp ? `<span>Retroalimentación: <b>${fs(p.imp.frec)}</b> · ${esc(p.imp.medio)}</span>` : '<span>Sin retroalimentación registrada</span>'}${p.imp && p.imp.valor ? `<span class="vval" style="--c:${VALOR[p.imp.valor][0]}">${VALOR[p.imp.valor][1]}</span>` : ''}</div>
            ${p.imp ? `<blockquote class="vq"><cite>${esc(p.imp.quien)}</cite>${esc(p.imp.com)}</blockquote>` : ''}
            <div class="vact">${st === 'Validado' ? `<button class="btn sm" data-vver="${p.id}">Ver detalle</button>` : `<button class="btn dark sm" data-vreg="${p.id}">${p.imp ? 'Continuar registro' : 'Registrar retroalimentación'}</button>`}<button class="btn sm" data-vproy="${p.id}">Ver proyecto</button></div></article>`; }).join('')}</div>`
          : `<div class="empty">${FIV.tab === 'Por validar' ? 'Todos los proyectos terminados tienen su impacto validado.' : 'Aún no hay proyectos con impacto validado.'}</div>`}
      </div>
      <aside class="card vside"><h3>Por área solicitante</h3><p class="sub" style="margin:2px 0 10px">Proyectos validados de los terminados</p>
        ${porArea.length ? porArea.map(x => `<div class="va"><div class="va-h"><span>${esc(x.a)}</span><b>${x.v}/${x.t}</b></div><div class="pbar"><i style="width:${Math.max(x.v / x.t * 100, 3)}%;background:var(--good)"></i></div></div>`).join('') : '<div class="empty">Sin proyectos terminados.</div>'}</aside>
    </div>`;
  (document.getElementById('as') || {}).onchange = e => { S.yo = e.target.value; render(); };
  document.querySelectorAll('#vtab button').forEach(b => b.onclick = () => { FIV.tab = b.dataset.t; render(); });
  document.getElementById('varea').onchange = e => { FIV.area = e.target.value; render(); };
  document.getElementById('vinst').onchange = e => { FIV.inst = e.target.value; render(); };
  document.querySelectorAll('[data-vreg]').forEach(b => b.onclick = () => impForm(b.dataset.vreg));
  document.querySelectorAll('[data-vver]').forEach(b => b.onclick = () => impVer(b.dataset.vver));
  document.querySelectorAll('[data-vproy]').forEach(b => b.onclick = () => proyecto(b.dataset.vproy));
}
function impForm(id) {
  const p = PROY.find(x => x.id === id), e = p.imp || { frec: HOY, quien: '', medio: 'Reunión', com: '', valor: '' };
  openSheet(`<div class="sh-h"><span class="chip dark" style="--c:${p.c}">${esc(p.area)}</span><span class="chip">Terminado el ${fs(p.fter)}</span>${X}</div>
    <h2 class="ptitle">Retroalimentación del área solicitante</h2><p class="sub">${esc(p.n)}</p>
    <div class="fg"><label class="f"><span>Fecha en que se recibió</span><input class="in" type="date" id="vf" value="${e.frec}"></label>
      <label class="f"><span>Medio</span><select class="in" id="vm">${MEDIOS.map(m => `<option ${e.medio === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      <label class="f full"><span>¿Quién dio la retroalimentación?</span><input class="in" id="vq" value="${esc(e.quien)}" placeholder="Nombre y puesto en ${esc(p.area)}"></label>
      <div class="f full"><span>¿Lo que entregamos sirvió?</span><div class="opts" id="vv">${Object.keys(VALOR).map(k => `<button type="button" class="opt ${e.valor === k ? 'on' : ''}" data-x="${k}">${VALOR[k][1]}</button>`).join('')}</div></div>
      <label class="f full"><span>Fecha en que el área comenzó a implementarlo (si ya lo implementa)</span><input class="in" type="date" id="vi" value="${e.impl || ''}"></label>
      <label class="f full"><span>Comentarios del área solicitante</span><textarea class="in" id="vc" rows="5" placeholder="Qué opinaron del entregable, qué resultados observaron y qué sugieren mejorar">${esc(e.com)}</textarea></label></div>
    <p class="sub">"Guardar" deja el registro en seguimiento. "Finalizar" lo cuenta como <b>Impacto validado</b> y ya no se puede editar.</p>
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn" id="vsave">Guardar</button><button class="btn ok" id="vfin">Finalizar</button></div>`);
  const g = x => document.getElementById(x);
  document.querySelectorAll('#vv .opt').forEach(b => b.onclick = () => document.querySelectorAll('#vv .opt').forEach(x => x.classList.toggle('on', x === b)));
  const leerV = () => ({ impl: g('vi').value || null, frec: g('vf').value, medio: g('vm').value, quien: g('vq').value.trim(), com: g('vc').value.trim(), valor: document.querySelector('#vv .on')?.dataset.x || '' });
  g('vsave').onclick = () => { const r = leerV(); if (!r.frec) { toast('Indica la fecha en que se recibió.'); return; } p.imp = { ...r, final: false, por: S.yo }; guardar(() => DB.impacto(p)); toast('Retroalimentación guardada en seguimiento'); closeSheet(); render(); };
  g('vfin').onclick = () => { const r = leerV();
    if (!r.frec || !r.com || !r.quien || !r.valor) { toast('Para finalizar captura fecha, quién la dio, si sirvió y los comentarios.'); return; }
    if (r.frec < p.fter) { toast('La fecha de retroalimentación no puede ser anterior al cierre del proyecto.'); return; }
    p.imp = { ...r, final: true, por: S.yo, ffin: HOY }; guardar(() => DB.impacto(p)); toast('Impacto validado'); closeSheet(); FIV.tab = 'Validados'; render(); };
}
function impVer(id) {
  const p = PROY.find(x => x.id === id), i = p.imp;
  openSheet(`<div class="sh-h"><span class="vchip ok">Impacto validado</span><span class="chip">${esc(p.area)}</span>${X}</div><h2 class="ptitle">${esc(p.n)}</h2>${sbBanner(p)}
    <div class="dl"><div><small>Terminado</small><b>${fs(p.fter)}</b></div><div><small>Retroalimentación recibida</small><b>${fs(i.frec)} · ${esc(i.medio)}</b></div><div><small>Días para validar</small><b>${diasEntre(p.fter, i.frec)}</b></div><div><small>¿Sirvió?</small><b style="color:${VALOR[i.valor][0]}">${VALOR[i.valor][1]}</b></div></div>
    <blockquote class="vq" style="margin-top:12px"><cite>${esc(i.quien)}</cite>${esc(i.com)}</blockquote>
    <p class="sub">Registró ${esc(PERS[i.por].n)} y se finalizó el ${fs(i.ffin)}.</p><div class="sh-f"><button class="btn" data-close>Cerrar</button></div>`);
}


/* =====================================================================
   INICIATIVAS (trimestrales, con todo el equipo)
   ===================================================================== */
const trim = f => `${f.slice(0, 4)}-T${Math.floor((+f.slice(5, 7) - 1) / 3) + 1}`;
const trimLabel = t => `${['Primer', 'Segundo', 'Tercer', 'Cuarto'][+t.slice(-1) - 1]} trimestre ${t.slice(0, 4)}`;
const trimRango = t => { const y = +t.slice(0, 4), q = +t.slice(-1); return [iso(new Date(y, (q - 1) * 3, 1, 12)), iso(new Date(y, q * 3, 0, 12))]; };
const trimMove = (t, n) => { let y = +t.slice(0, 4), q = +t.slice(-1) + n; while (q > 4) { q -= 4; y++; } while (q < 1) { q += 4; y--; } return `${y}-T${q}`; };
const KPIS = ['Cumplimiento en fecha', 'Salud del portafolio', 'Tasa de implementación', 'Impacto validado'];
const ac = (a, r, dlim, res, w, fel, ok, obt) => ({ a, r, lim: add(HOY, dlim), res, w, fel: fel === null ? null : add(HOY, fel), ok, obt: obt || '' });
const INI = [];
const FN = { t: trim(HOY) };
const wAcc = i => i.acc.length ? Math.round(100 / i.acc.length * 10) / 10 : 0;
const pctTxt = v => `${String(v).replace('.', '.')}%`;
const avIni = i => i.acc.length ? Math.round(i.acc.filter(x => x.ok === true).length / i.acc.length * 100) : 0;
const sumW = i => 100;
const okIcon = ok => ok === true ? '<span class="okc yes" title="Se cumplió">✓</span>' : ok === false ? '<span class="okc no" title="No se cumplió">✕</span>' : '<span class="okc pen" title="Por evaluar">–</span>';

function renderIni() {
  const yo = PERS[S.yo], [d0, d1] = trimRango(FN.t), list = INI.filter(i => i.t === FN.t), actual = FN.t === trim(HOY);
  const dias = actual ? Math.max(0, Math.min(100, Math.round((new Date(HOY) - new Date(d0)) / (new Date(d1) - new Date(d0)) * 100))) : (FN.t < trim(HOY) ? 100 : 0);
  const misAcc = list.flatMap(i => i.acc.map((x, k) => ({ i, x, k })).filter(m => m.x.r === S.yo));
  const meses = [0, 1, 2].map(k => MES[+d0.slice(5, 7) - 1 + k]);
  const pasados = [-1, -2, -3].map(n => trimMove(trim(HOY), n)).map(t => ({ t, xs: INI.filter(i => i.t === t) }));
  const seg = i => `<div class="segbar">${i.acc.map(x => `<i class="${x.ok === true ? 'y' : x.ok === false ? 'n' : !x.fel && x.lim < HOY ? 'l' : x.fel ? 'e' : ''}" style="flex:1" title="${esc(x.a)} · ${pctTxt(wAcc(i))}"></i>`).join('')}</div>`;
  const slot = (i, n) => { if (!i) return `<button class="islot empty2" ${yo.admin ? 'id="nnew2"' : ''}><span class="inum">${n}</span><b>Iniciativa por definir</b><small>${yo.admin ? 'Toca para crearla' : 'La definirán la directora y la supervisora'}</small></button>`;
    const pa = avIni(i), sig = i.acc.filter(x => x.ok === null).sort((a, b) => a.lim.localeCompare(b.lim))[0], eq = [...new Set(i.acc.map(x => x.r))], ok = i.acc.filter(x => x.ok === true).length, ritmo = actual ? pa - dias : 0;
    return `<button class="icv" data-idet="${i.id}" style="--c:${i.c}"><div class="icv-top"><span class="inum">${n}</span><span class="kpi-chip" title="${esc(kpiActual(i.kpi))}">${esc(i.kpi)}</span>${actual ? `<span class="pace ${ritmo >= 0 ? 'ok' : ritmo > -15 ? 'mid' : 'bad'}">${ritmo >= 0 ? 'En ritmo' : ritmo > -15 ? 'Ligeramente atrasada' : 'Atrasada'}</span>` : ''}</div>
      <div class="icv-body"><div class="icv-ring" style="--p:${pa}"><div><b>${pa}%</b><small>avance</small></div></div>
        <div class="icv-txt"><h3>${esc(i.n)}</h3><p>${esc(i.meta)}</p><div class="team">${eq.map(k => av(k, 26)).join('')}</div></div></div>
      ${seg(i)}<div class="icv-f"><span><b>${ok}</b> de ${i.acc.length} acciones cumplidas</span>${sig ? `<span>Siguiente: <b>${esc(sig.a)}</b> · ${fs(sig.lim)}</span>` : '<span>Sin acciones pendientes</span>'}</div>
      <span class="icv-go">Ver desglose ›</span></button>`; };
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Iniciativas</h1><span class="date">${trimLabel(FN.t)}</span>
      <div class="acts">
        ${yo.admin ? '<button class="btn dark" id="nnew"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nueva iniciativa</button>' : ''}</div></div>
    <section class="qhero"><div class="qh-l"><span class="qlab">Iniciativas del área</span><h2>${trimLabel(FN.t)}</h2><p>${list.length} de 2 iniciativas definidas · ${fs(d0)} al ${fs(d1)}</p>
        <div class="wk"><button class="ib" id="tp" aria-label="Trimestre anterior">‹</button><button class="pill ${actual ? 'on' : ''}" id="tt">Trimestre actual</button><button class="ib" id="tn" aria-label="Trimestre siguiente">›</button></div></div>
      <div class="qh-r"><div class="qtime"><div class="qt-h"><span>Tiempo del trimestre</span><b>${dias}%</b></div><div class="qbar"><i style="width:${dias}%"></i>${actual ? `<b style="left:${dias}%"></b>` : ''}</div><div class="qmeses">${meses.map(m => `<span>${m.replace(/^./, c => c.toUpperCase())}</span>`).join('')}</div></div>
        <div class="qstats">${list.map(i => `<div><i style="background:${i.c}"></i><span>${esc(i.n)}</span><b>${avIni(i)}%</b></div>`).join('') || '<div><span>Sin iniciativas definidas</span></div>'}</div></div></section>
    <div class="islots">${slot(list[0], 1)}${slot(list[1], 2)}${list.slice(2).map((i, k) => slot(i, k + 3)).join('')}</div>
    ${misAcc.length ? `<section class="card"><div class="ch"><h3>Mis acciones del trimestre</h3><span class="badge id r">${misAcc.filter(m => m.x.fel).length} de ${misAcc.length} elaboradas</span></div>
      <div class="rows">${misAcc.sort((a, b) => a.x.lim.localeCompare(b.x.lim)).map(({ i, x, k }) => `<div class="rw"><span>${okIcon(x.ok)}</span><div style="min-width:0"><div class="t">${esc(x.a)}</div><div class="m"><span class="${!x.fel && x.lim < HOY ? 'lt' : ''}">Límite ${fs(x.lim)}</span> · ${esc(x.res)} · <b>${pctTxt(wAcc(i))}</b></div></div><button class="ppill" style="--c:${i.c}" data-idet="${i.id}"><i></i><span class="pn">${esc(i.n)}</span></button></div>`).join('')}</div></section>` : ''}
    <section class="card"><div class="ch"><h3>Trimestres anteriores</h3></div><div class="qpast">${pasados.map(({ t, xs }) => `<button class="qp" data-qt="${t}"><b>${trimLabel(t)}</b>${xs.length ? xs.map(i => `<div class="qp-r"><span>${esc(i.n)}</span><div class="pbar"><i style="width:${Math.max(avIni(i), 2)}%;background:${i.c}"></i></div><em>${avIni(i)}%</em></div>`).join('') : '<small class="sub">Sin iniciativas registradas</small>'}</button>`).join('')}</div></section>`;
  const g = x => document.getElementById(x);
  (g('as') || {}).onchange = e => { S.yo = e.target.value; render(); };
  g('tp').onclick = () => { FN.t = trimMove(FN.t, -1); render(); }; g('tn').onclick = () => { FN.t = trimMove(FN.t, 1); render(); }; g('tt').onclick = () => { FN.t = trim(HOY); render(); };
  if (g('nnew')) g('nnew').onclick = () => iniForm(); if (g('nnew2')) g('nnew2').onclick = () => iniForm();
  document.querySelectorAll('[data-idet]').forEach(b => b.onclick = () => iniDetalle(b.dataset.idet));
  document.querySelectorAll('[data-qt]').forEach(b => b.onclick = () => { FN.t = b.dataset.qt; render(); });
}
function iniDetalle(id) {
  const i = INI.find(x => x.id === id), yo = PERS[S.yo], [d0, d1] = trimRango(i.t), actual = i.t === trim(HOY), pa = avIni(i), sw = sumW(i);
  const dias = actual ? Math.max(0, Math.min(100, Math.round((new Date(HOY) - new Date(d0)) / (new Date(d1) - new Date(d0)) * 100))) : 100;
  const span = (new Date(d1) - new Date(d0)) / 864e5, pos = f => Math.max(0, Math.min(100, (new Date(f) - new Date(d0)) / 864e5 / span * 100));
  const stTxt = x => x.ok === true ? ['Se cumplió', 'y'] : x.ok === false ? ['No se cumplió', 'n'] : !x.fel && x.lim < HOY ? ['Vencida', 'l'] : x.fel ? ['Elaborada · por evaluar', 'e'] : ['En curso', ''];
  openSheet(`<div class="idet-cover" style="--c:${i.c}"><div class="sh-h" style="margin:0"><span class="chip">${trimLabel(i.t)}</span><span class="chip">${esc(i.kpi)}</span>${X}</div>
      <div class="idc-b"><div class="icv-ring big" style="--p:${pa}"><div><b>${pa}%</b><small>avance</small></div></div><div><h2>${esc(i.n)}</h2><p>${esc(i.obj)}</p></div></div></div>
    <div class="dl" style="margin-top:12px"><div><small>Meta de la iniciativa</small><b>${esc(i.meta)}</b></div><div><small>KPI que impacta</small><b>${esc(i.kpi)}</b>${kpiActual(i.kpi) ? `<small style="display:block;margin-top:2px">${kpiActual(i.kpi)}</small>` : ''}</div><div><small>Avance vs. tiempo</small><b>${pa}% de avance · ${dias}% del trimestre</b></div><div><small>Acciones</small><b>${i.acc.filter(x => x.ok === true).length} cumplidas de ${i.acc.length} · cada una vale ${pctTxt(wAcc(i))}</b></div></div>
    
    <div class="sh3 row"><h3 class="sh3" style="margin:0">Ruta de acciones</h3><span class="sub">Cada acción en su fecha límite dentro del trimestre</span></div>
    <div class="iroute"><div class="ir-line"><i style="width:${dias}%"></i></div>${actual ? `<span class="ir-today" style="left:${dias}%">Hoy</span>` : ''}${i.acc.map((x, k) => `<button class="ir-pt ${stTxt(x)[1]}" style="left:${pos(x.lim)}%" data-iac="${i.id}:${k}" title="${esc(x.a)} · ${fs(x.lim)}">${x.ok === true ? '✓' : x.ok === false ? '✕' : k + 1}</button>`).join('')}
      <div class="ir-m">${[0, 1, 2].map(k => `<span>${MES[+d0.slice(5, 7) - 1 + k].replace(/^./, c => c.toUpperCase())}</span>`).join('')}</div></div>
    <div class="sh3 row"><h3 class="sh3" style="margin:0">Desglose de acciones</h3>${yo.admin ? `<button class="btn dark sm" data-iadd="${i.id}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Agregar acción</button>` : ''}</div>
    <div class="acards">${i.acc.map((x, k) => { const st = stTxt(x); return `<div class="acard ${st[1]} ${x.r === S.yo ? 'mine' : ''}"><div class="ac-n">${k + 1}</div><div class="ac-b"><div class="ac-h"><b>${esc(x.a)}</b><span class="ac-w">${pctTxt(wAcc(i))}</span></div>
        <div class="ac-g"><span class="who">${av(x.r, 22)}${esc(PERS[x.r].n)}</span><span>Límite <b class="${st[1] === 'l' ? 'latet' : ''}">${fs(x.lim)}</b></span><span>Elaborada <b>${x.fel ? fs(x.fel) : '—'}</b></span></div>
        <div class="ac-r"><div><small>Resultado esperado</small><b>${esc(x.res)}</b></div><div><small>Resultado obtenido</small><b>${x.obt ? esc(x.obt) : '—'}</b></div></div></div>
        <div class="ac-s">${okIcon(x.ok)}<small>${st[0]}</small>${yo.admin || x.r === S.yo ? `<button class="btn sm" data-iac="${i.id}:${k}">${yo.admin ? 'Actualizar' : 'Registrar'}</button>` : ''}</div></div>`; }).join('') || '<div class="empty">Agrega las acciones de la iniciativa.</div>'}</div>
    <div class="sh-f">${yo.admin ? `<button class="btn" data-iedit="${i.id}">Editar iniciativa</button>` : ''}<button class="btn" data-close>Cerrar</button></div>`, true);
  const sh = document.getElementById('sheet');
  sh.querySelectorAll('[data-iac]').forEach(b => b.onclick = () => { const [iid, k] = b.dataset.iac.split(':'); if (yo.admin || i.acc[+k].r === S.yo) accForm(i, +k); });
  sh.querySelectorAll('[data-iadd]').forEach(b => b.onclick = () => accForm(i));
  sh.querySelectorAll('[data-iedit]').forEach(b => b.onclick = () => iniForm(i));
}
function iniForm(i) {
  const e = i ? { ...i } : { n: '', obj: '', kpi: KPIS[0], meta: '', t: FN.t, c: PAL[INI.length % PAL.length] };
  if (!i && INI.filter(x => x.t === FN.t).length >= 2) toast('Este trimestre ya tiene dos iniciativas; puedes agregar otra si es necesario.');
  openSheet(`<div class="sh-h"><h2>${i ? 'Editar iniciativa' : 'Nueva iniciativa'}</h2>${X}</div><p class="sub">${trimLabel(e.t)}</p>
    <div class="fg"><label class="f full"><span>Nombre de la iniciativa</span><input class="in" id="in1" value="${esc(e.n)}"></label>
      <label class="f full"><span>Objetivo general</span><textarea class="in" id="in2" rows="3">${esc(e.obj)}</textarea></label>
      <label class="f"><span>KPI que se quiere impactar</span><select class="in" id="in3">${KPIS.map(k => `<option ${e.kpi === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      <label class="f"><span>Meta de la iniciativa</span><input class="in" id="in4" value="${esc(e.meta)}" placeholder="Ej. Reducir 30% los ajustes por actividad"></label>
      <div class="f full"><span>Color</span><div class="sws">${PAL.map(c => `<button type="button" class="sw ${e.c === c ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Color"></button>`).join('')}</div></div></div>
    <p class="sub">Elige el KPI del área al que contribuye la iniciativa. Su resultado del mes se muestra en la tarjeta de la iniciativa.</p>
    <div class="sh-f">${i ? '<button class="btn" id="idel" style="margin-right:auto;color:var(--bad)">Eliminar</button>' : ''}<button class="btn" data-close>Cancelar</button><button class="btn dark" id="iok">${i ? 'Guardar' : 'Crear iniciativa'}</button></div>`);
  const g = x => document.getElementById(x);
  document.querySelectorAll('.sw').forEach(b => b.onclick = () => { e.c = b.dataset.c; document.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x === b)); });
  if (g('idel')) g('idel').onclick = () => { if (confirm('¿Eliminar esta iniciativa y sus acciones?')) { INI.splice(INI.indexOf(i), 1); guardar(() => DB.borrarIniciativa(i)); closeSheet(); render(); } };
  g('iok').onclick = () => { const row = { n: g('in1').value.trim(), obj: g('in2').value.trim(), kpi: g('in3').value, meta: g('in4').value.trim(), c: e.c };
    if (!row.n || !row.obj || !row.meta) { toast('Captura nombre, objetivo y meta.'); return; }
    let it = i; if (i) Object.assign(i, row); else { it = { id: uid(), t: FN.t, acc: [], ...row }; INI.push(it); }
    guardar(() => DB.iniciativa(it, !i));
    toast(i ? 'Iniciativa actualizada' : 'Iniciativa creada. Agrega sus acciones.'); render(); iniDetalle(it.id); };
}
function accForm(i, k) {
  const yo = PERS[S.yo], x = k === undefined ? { a: '', r: Object.keys(EQ()).find(k => !PERS[k].off) || S.yo, lim: add(HOY, 14), res: '', fel: null, ok: null, obt: '' } : i.acc[k];
  const soloResp = !yo.admin;
  openSheet(`<div class="sh-h"><h2>${k === undefined ? 'Nueva acción' : soloResp ? 'Registrar mi acción' : 'Actualizar acción'}</h2>${X}</div><p class="sub">${esc(i.n)}</p>
    <div class="fg"><label class="f full"><span>Acción</span><input class="in" id="a1" value="${esc(x.a)}" ${soloResp ? 'disabled' : ''}></label>
      <label class="f"><span>Responsable</span><select class="in" id="a2" ${soloResp ? 'disabled' : ''}>${Object.entries(EQ()).map(([kk, p]) => `<option value="${kk}" ${x.r === kk ? 'selected' : ''}>${p.n}</option>`).join('')}</select></label>
      <label class="f"><span>Fecha límite</span><input class="in" type="date" id="a3" value="${x.lim}" ${soloResp ? 'disabled' : ''}></label>
      <label class="f full"><span>Resultado esperado (cuantitativo)</span><input class="in" id="a4" value="${esc(x.res)}" placeholder="Ej. 3 proyectos con checklist aplicado" ${soloResp ? 'disabled' : ''}></label>
      <div class="f"><span>Porcentaje de la acción</span><div class="ro">${pctTxt(k === undefined ? Math.round(100 / (i.acc.length + 1) * 10) / 10 : wAcc(i))} <small class="sub" style="font-weight:500">calculado por la plataforma</small></div></div>
      <label class="f"><span>Fecha en que se elaboró</span><input class="in" type="date" id="a6" value="${x.fel || ''}"></label>
      <label class="f full"><span>Resultado obtenido</span><input class="in" id="a7" value="${esc(x.obt)}" placeholder="Ej. 2 de 3 proyectos"></label>
      ${yo.admin ? `<div class="f full"><span>¿Se cumplió?</span><div class="opts" id="a8"><button type="button" class="opt ${x.ok === true ? 'on' : ''}" data-v="1">✓ Sí se cumplió</button><button type="button" class="opt ${x.ok === false ? 'on' : ''}" data-v="0">✕ No se cumplió</button><button type="button" class="opt ${x.ok === null ? 'on' : ''}" data-v="">Por evaluar</button></div></div>` : '<p class="sub full">La supervisión marcará si se cumplió al revisar tu resultado.</p>'}</div>
    <div class="sh-f">${yo.admin && k !== undefined ? '<button class="btn" id="adel" style="margin-right:auto;color:var(--bad)">Quitar acción</button>' : ''}<button class="btn" id="acan">Volver</button><button class="btn dark" id="aok">Guardar</button></div>`);
  document.getElementById('acan').onclick = () => iniDetalle(i.id);
  const g = y => document.getElementById(y);
  document.querySelectorAll('#a8 .opt').forEach(b => b.onclick = () => document.querySelectorAll('#a8 .opt').forEach(z => z.classList.toggle('on', z === b)));
  if (g('adel')) g('adel').onclick = () => { const xa = i.acc[k]; i.acc.splice(k, 1); guardar(() => DB.borrarAccion(xa)); render(); iniDetalle(i.id); };
  g('aok').onclick = () => {
    const row = { a: g('a1').value.trim(), r: g('a2').value, lim: g('a3').value, res: g('a4').value.trim(), fel: g('a6').value || null, obt: g('a7').value.trim() };
    if (yo.admin) { const v = document.querySelector('#a8 .on')?.dataset.v; row.ok = v === '1' ? true : v === '0' ? false : null; }
    if (!row.a || !row.res) { toast('Captura la acción y el resultado esperado.'); return; }
    let xa; if (k === undefined) { xa = { id: uid(), ok: null, ...row }; i.acc.push(xa); } else { xa = i.acc[k]; Object.assign(xa, row); }
    guardar(() => DB.accion(i, xa, k === undefined, i.acc.indexOf(xa)));
    toast(`Acción guardada. Cada acción vale ${pctTxt(wAcc(i))} de la iniciativa.`);
    if (!yo.admin && row.fel) toast('Acción registrada. Se notificó a la supervisión para evaluarla.');
    render(); iniDetalle(i.id); };
}


/* =====================================================================
   EQUIPO (solo administradoras)
   ===================================================================== */
const FE = { wk: 0 };
const hashN = str => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
// Tiempo con la plataforma abierta (simulado en la maqueta; en el sitio real lo registra la plataforma)
const horasDia = (k, f) => { const t = (TIEMPO[k] || {})[f]; return t ? Math.round(t.s / 360) / 10 : 0; };
const horasPost = (k, f) => { const t = (TIEMPO[k] || {})[f]; return t ? Math.round(t.post / 360) / 10 : 0; };
const integrantes = () => Object.keys(EQ()).filter(k => k !== S.yo && !PERS[k].off);
const conReporte = () => integrantes().filter(k => !PERS[k].gestion);
function semanaDe(k, ws) {
  const we = add(ws, 6), dias = Array.from({ length: 7 }, (_, i) => add(ws, i));
  const xs = A.filter(a => a.r === k), prog = xs.filter(a => a.f >= ws && a.f <= we), hechas = prog.filter(a => a.st === 'Terminado');
  const ajW = xs.flatMap(a => (a.aj || []).filter(j => j.f >= ws && j.f <= we).map(j => ({ a, j })));
  const horas = dias.map(f => horasDia(k, f)), tot = horas.reduce((s, h) => s + h, 0);
  const proys = PROY.filter(p => p.est === 'Activo' && p.eq.includes(k)).length, abiertas = xs.filter(a => a.st !== 'Terminado').length;
  const porRev = xs.filter(a => a.st === 'Necesita revisión').length, venc = xs.filter(vencida).length;
  return { dias, horas, tot, prog, hechas, ajW, ajAct: new Set(ajW.map(x => x.a.id)).size, proys, abiertas, porRev, venc, av: prog.length ? Math.round(hechas.length / prog.length * 100) : 0, ajTot: xs.reduce((s, a) => s + nAj(a), 0) };
}
const hfmt = h => { const m = Math.round(h * 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
function renderEq() {
  const ws = add(lunes(HOY), FE.wk * 7), we = add(ws, 6), prev = add(ws, -7), gente = integrantes();
  const corte = FE.wk === 0 ? (new Date(HOY + 'T12:00:00').getDay() + 6) % 7 : 6;
  const datos = gente.map(k => { const pr = semanaDe(k, prev); pr.tot = pr.horas.slice(0, corte + 1).reduce((a, h) => a + h, 0); return { k, s: semanaDe(k, ws), p: pr }; });
  const T = datos.reduce((t, d) => ({ h: t.h + d.s.tot, prog: t.prog + d.s.prog.length, hechas: t.hechas + d.s.hechas.length, aj: t.aj + d.s.ajAct }), { h: 0, prog: 0, hechas: 0, aj: 0 });
  const DS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Equipo</h1><span class="date">Semana del ${fs(ws)} al ${fs(we)}</span>
      <div class="acts">
        <div class="wk"><button class="ib" id="ep" aria-label="Semana anterior">‹</button><button class="pill ${FE.wk ? '' : 'on'}" id="et">Esta semana</button><button class="ib" id="en" aria-label="Semana siguiente">›</button></div>
        <button class="btn dark" id="eadd"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Agregar integrante</button></div></div>
    <section class="band"><div><small>Resultados de la semana</small><h2>${FE.wk === 0 ? 'Así va el equipo esta semana' : FE.wk < 0 ? 'Así cerró el equipo esa semana' : 'Semana próxima'}</h2></div>
      <div class="kp" style="grid-template-columns:repeat(4,1fr)">
        <div class="kpi"><div class="l">Tiempo en plataforma</div><b>${hfmt(T.h)}</b><em>suma del equipo</em></div>
        <div class="kpi"><div class="l">Actividades de la semana</div><b>${T.hechas}/${T.prog}</b><em>terminadas</em></div>
        <div class="kpi"><div class="l">Con ajustes</div><b style="color:${T.aj ? '#E86A17' : ''}">${T.aj}</b><em>actividades devueltas</em></div>
        <div class="kpi"><div class="l">Cumplimiento</div><b>${T.prog ? Math.round(T.hechas / T.prog * 100) : 0}%</b><em>de lo programado</em></div></div></section>
    <div class="egal">${datos.map(({ k, s, p }) => { const P = PERS[k], dh = s.tot - p.tot, mx = Math.max(10, ...s.horas);
      const prox = A.filter(a => a.r === k && a.st !== 'Terminado').sort((a, b) => (a.f + a.h).localeCompare(b.f + b.h)).slice(0, 3);
      return `<button class="ecard" data-eq="${k}" style="--c:${P.c}"><div class="ec-h">${av(k, 46)}<div style="flex:1;min-width:0"><b>${esc(P.n)}</b><small>${esc(P.rol)} · ${esc(P.tipo)}</small></div><span class="btn sm" data-eedit="${k}">Editar</span></div>
        <div class="ec-st"><div><b>${s.proys}</b><small>Proyectos activos</small></div><div><b>${s.abiertas}</b><small>Actividades abiertas</small></div><div><b class="${s.porRev ? 'blue' : ''}">${s.porRev}</b><small>Por revisar</small></div><div><b class="${s.ajAct ? 'orange' : ''}">${s.ajAct}</b><small>Con ajustes en la semana</small></div></div>
        <div class="ec-time"><div class="et-h"><span>Tiempo en plataforma</span><b>${hfmt(s.tot)}</b>${FE.wk <= 0 ? `<em class="${dh >= 0 ? 'up' : 'down'}">${dh >= 0 ? '▲' : '▼'} ${hfmt(Math.abs(dh))} vs. ${FE.wk === 0 ? 'mismo corte de la semana anterior' : 'semana anterior'}</em>` : ''}</div>
          <div class="et-bars">${s.horas.map((h, i) => `<div class="${s.dias[i] === HOY ? 'today' : ''}"><i style="height:${h / mx * 100}%" title="${hfmt(h)}"></i><span>${DS[i]}</span></div>`).join('')}</div></div>
        ${P.gestion ? '<div class="ec-rep"><span>Reporte de cierre</span><em>No aplica · usuario Gestión</em></div>' : `<div class="ec-rep"><span>Reporte de hoy</span>${repChip(k, HOY)}<em>${(() => { const r = repSemana(k, ws); return `Semana: ${r.env} enviado(s) · ${r.auto} sin enviar`; })()}</em></div>`}
        <div class="ec-av"><div><span>Avance de la semana</span><b>${s.av}%</b></div><div class="pbar"><i style="width:${Math.max(s.av, 2)}%;background:${P.c}"></i></div><small>${s.hechas.length} de ${s.prog.length} actividades programadas · ${s.ajTot} ajuste(s) recibidos en total</small></div>
        <div class="ec-list">${prox.map(a => `<div class="ec-it"><i style="background:${pj(a.p).c}"></i><div><b>${esc(a.t)}</b><small>${esc(pj(a.p).n)} · ${a.st}</small></div><span class="kd ${vencida(a) ? 'late' : ''}">${a.f === HOY ? 'Hoy' : fs(a.f)} · ${a.h}</span></div>`).join('') || '<div class="sub">Sin actividades abiertas.</div>'}</div>
        <span class="icv-go">Ver desglose ›</span></button>`; }).join('')}</div>
    <p class="note">El tiempo en plataforma cuenta el tiempo que la plataforma permanece abierta en cualquier dispositivo, aunque no haya actividad, y se detiene al enviar el reporte de cierre.</p>`;
  const g = x => document.getElementById(x);
  (g('as') || {}).onchange = e => { S.yo = e.target.value; render(); };
  g('ep').onclick = () => { FE.wk--; render(); }; g('en').onclick = () => { FE.wk++; render(); }; g('et').onclick = () => { FE.wk = 0; render(); };
  g('eadd').onclick = () => eqForm();
  document.querySelectorAll('[data-eedit]').forEach(b => b.onclick = ev => { ev.stopPropagation(); eqForm(b.dataset.eedit); });
  document.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => eqDetalle(b.dataset.eq));
}
function eqDetalle(k) {
  const P = PERS[k], ws = add(lunes(HOY), FE.wk * 7), we = add(ws, 6), s = semanaDe(k, ws), mx = Math.max(10, ...s.horas), DS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const xs = A.filter(a => a.r === k);
  const ev = [];
  xs.forEach(a => { (a.aj || []).forEach((j, n) => { ev.push({ f: j.f, t: 'aj', txt: `Recibió el ajuste ${n + 1} en "${a.t}"`, d: j.com }); if (j.ini) ev.push({ f: j.ini.slice(0, 10), t: 'ini', txt: `Inició el ajuste ${n + 1} de "${a.t}"` }); if (j.fin) ev.push({ f: j.fin.slice(0, 10), t: 'fin', txt: `Entregó el ajuste ${n + 1} de "${a.t}"` }); });
    if (a.st === 'Terminado') ev.push({ f: a.f, t: 'ok', txt: `Terminó "${a.t}"` }); if (a.st === 'Necesita revisión') ev.push({ f: a.f, t: 'rev', txt: `Envió a revisión "${a.t}"` }); });
  INN.filter(n => n.r === k).forEach(n => n.av.forEach(x => ev.push({ f: x.f, t: 'inn', txt: `Avance en innovación: ${n.n}`, d: x.t })));
  INI.forEach(i => i.acc.filter(x => x.r === k && x.fel).forEach(x => ev.push({ f: x.fel, t: 'ini2', txt: `Elaboró la acción "${x.a}"`, d: i.n })));
  const evS = ev.filter(e => e.f >= ws && e.f <= we).sort((a, b) => b.f.localeCompare(a.f));
  const ICO = { aj: ['↺', '#E86A17'], ini: ['▶', '#E86A17'], fin: ['■', '#3C74D6'], ok: ['✓', '#2E9E62'], rev: ['⟳', '#3C74D6'], inn: ['★', '#C9962B'], ini2: ['◎', '#3C74D6'] };
  openSheet(`<div class="ed-cover" style="--c:${P.c}"><div class="sh-h" style="margin:0"><span class="chip">${esc(P.tipo)}</span><span class="chip">Semana del ${fs(ws)} al ${fs(we)}</span>${X}</div>
      <div class="ed-b">${av(k, 64)}<div><h2>${esc(P.n)}</h2><p>${esc(P.rol)}</p></div></div></div>
    <div class="dl" style="margin-top:12px"><div><small>Tiempo en plataforma</small><b>${hfmt(s.tot)}</b></div><div><small>Actividades de la semana</small><b>${s.hechas.length} de ${s.prog.length} terminadas</b></div><div><small>Con ajustes en la semana</small><b>${s.ajAct} actividad(es)</b></div><div><small>Ajustes recibidos en total</small><b>${s.ajTot}</b></div><div><small>Vencidas</small><b style="color:${s.venc ? 'var(--bad)' : ''}">${s.venc}</b></div></div>
    <div class="ed-cols">
      <section><h3 class="sh3">Tiempo por día</h3><p class="sub" style="font-size:11.5px;margin:-4px 0 8px">El conteo del día se detiene al enviar el reporte. Si vuelve a abrir la plataforma después, ese tiempo se muestra aparte como "después del cierre".</p><div class="ed-time">${s.horas.map((h, i) => `<div class="${s.dias[i] === HOY ? 'today' : ''}"><b>${h ? hfmt(h) : '—'}</b><span class="eb"><i style="height:${h / mx * 100}%;background:${P.c}"></i></span><small>${DS[i]} ${+s.dias[i].slice(8)}</small></div>`).join('')}</div></section>
      <section><h3 class="sh3">Actividades programadas en la semana</h3>${s.prog.length ? `<div class="rows">${s.prog.sort((a, b) => (a.f + a.h).localeCompare(b.f + b.h)).map(a => `<div class="rw"><span class="okc ${a.st === 'Terminado' ? 'yes' : 'pen'}">${a.st === 'Terminado' ? '✓' : '–'}</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m"><b>${DS[(new Date(a.f + 'T12:00:00').getDay() + 6) % 7]} ${fs(a.f)} · ${a.h}</b> · ${a.st}${nAj(a) ? ` · <span style="color:#B5530B;font-weight:600">${nAj(a)} ajuste(s)</span>` : ''}</div></div><span class="ppill" style="--c:${pj(a.p).c}"><i></i><span class="pn">${esc(pj(a.p).n)}</span></span></div>`).join('')}</div>` : '<div class="empty">Sin actividades programadas en esta semana.</div>'}</section>
    </div>
    <h3 class="sh3">Reportes de cierre del día</h3><div class="rlog">${Array.from({ length: 5 }, (_, i) => add(ws, i)).map(f => `<div class="rl"><b>${DS[(new Date(f + 'T12:00:00').getDay() + 6) % 7]} ${fs(f)}</b>${f > HOY ? '<span class="rchip na">Próximo</span>' : repChip(k, f)}${repDe(k, f) && repDe(k, f).com ? `<p>${esc(repDe(k, f).com)}</p>` : ''}${repDe(k, f) && repDe(k, f).bloq ? `<p class="blq">Apoyo: ${esc(repDe(k, f).bloq)}</p>` : ''}</div>`).join('')}</div>
    <h3 class="sh3">Avances de la semana</h3>${evS.length ? `<div class="tlx">${evS.map(e => `<div class="tx"><span class="tx-i" style="background:${ICO[e.t][1]}">${ICO[e.t][0]}</span><div><b>${esc(e.txt)}</b>${e.d ? `<p>${esc(e.d)}</p>` : ''}</div><small>${fs(e.f)}</small></div>`).join('')}</div>` : '<div class="empty">Sin avances registrados en esta semana.</div>'}
    <h3 class="sh3">Todas sus actividades abiertas</h3><div class="board" style="grid-template-columns:repeat(4,minmax(180px,1fr))">${['Pendiente', 'En progreso', 'Necesita revisión', 'Requiere ajustes'].map(st => { const ys = xs.filter(a => a.st === st); const c = COLS.find(x => x[0] === st)[1]; return `<div class="bc" style="--c:${c}"><div class="bh"><i></i>${st}<span>${ys.length}</span></div>${ys.map(a => `<div class="kc ${st === 'Requiere ajustes' ? 'prio' : ''}"><div class="kc-h"><span class="kd ${vencida(a) ? 'late' : ''}">${fs(a.f)} · ${a.h}</span></div><div class="kt">${esc(a.t)}</div><div class="km">${esc(pj(a.p).n)}</div></div>`).join('') || '<div class="bempty">Sin actividades</div>'}</div>`; }).join('')}</div>
    <div class="sh-f"><button class="btn" data-close>Cerrar</button></div>`, true);
}
const genClave = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; const a = new Uint32Array(10); crypto.getRandomValues(a); return Array.from(a, x => c[x % c.length]).join('').replace(/^(.{4})(.{3})(.{3})$/, '$1-$2-$3'); };
function eqForm(k) {
  const P = k ? PERS[k] : { n: '', rol: '', c: PAL[Object.keys(EQ()).length % PAL.length], t: 'usuario', area: AREAS.find(a => a === 'Académico') || AREAS[0] }, maestra = !!PERS[S.yo].maestra;
  const tipos = [['usuario', 'Usuario'], ['becario', 'Becario'], ['gestion', 'Gestión'], ['admin', 'Administradora'], ['academico', 'Académico'], ['area', 'Área solicitante']];
  const tSel = P.gestion ? 'gestion' : P.t === 'area' && P.area === 'Académico' ? 'academico' : P.t;
  openSheet(`<div class="sh-h"><h2>${k ? 'Editar usuario' : 'Crear usuario'}</h2>${X}</div>
    <div class="fg"><label class="f"><span>Nombre</span><input class="in" id="qn" value="${esc(P.n)}" ${k ? 'disabled' : ''}></label><label class="f"><span>Rol o puesto</span><input class="in" id="qr" value="${esc(P.rol)}" ${maestra ? '' : 'disabled'}></label>
      ${k ? `<div class="f full"><span>Correo</span><div class="ro">${esc(P.email || '')}</div></div>` : '<label class="f full"><span>Correo</span><input class="in" type="email" id="qe" placeholder="nombre@grupoexponencial.com" autocomplete="off"></label>'}
      <label class="f"><span>Tipo de usuario</span><select class="in" id="qt" ${maestra && !(k && P.maestra) ? '' : 'disabled'}>${k && P.maestra ? '<option>Administradora maestra</option>' : tipos.map(([v, l]) => `<option value="${v}" ${tSel === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="f" id="qaw" style="${P.t === 'area' ? '' : 'display:none'}"><span>Área</span><select class="in" id="qa">${AREAS.map(a => `<option ${P.area === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></label>
      ${maestra && !(k && P.maestra) ? `<div class="f full"><span>${k ? 'Nueva contraseña (déjala vacía para no cambiarla)' : 'Contraseña'}</span><div class="pwrow"><input class="in" type="text" id="qp" autocomplete="new-password" placeholder="Mínimo 8 caracteres" value="${k ? '' : genClave()}"><button type="button" class="btn sm" id="qgen">Generar</button><button type="button" class="btn sm" id="qcopy">Copiar</button></div></div>` : ''}
      ${maestra && !(k && P.maestra) ? fotoCampo(k, 'qfoto', k ? 'Se guarda al elegirla.' : 'Se guarda al crear el usuario.') : ''}
      ${k ? '' : `<div class="f full"><span>Color</span><div class="sws">${PAL.map(c => `<button type="button" class="sw ${P.c === c ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Color"></button>`).join('')}</div></div>`}</div>
    ${maestra ? `<p class="sub">${k ? 'Si cambias la contraseña, compártela tú con la persona; no se le envía correo.' : 'Comparte el correo y la contraseña directamente con la persona; no se le envía correo.'}</p>` : '<p class="sub">Solo la administradora maestra puede crear usuarios, cambiar contraseñas y tipos de usuario.</p>'}
    <div class="sh-f"><button class="btn" data-close>Cancelar</button>${maestra && !(k && P.maestra) ? `<button class="btn dark" id="qok">${k ? 'Guardar' : 'Crear usuario'}</button>` : ''}</div>`);
  const g = x => document.getElementById(x);
  if (g('qt')) g('qt').onchange = () => { g('qaw').style.display = g('qt').value === 'area' ? '' : 'none'; };
  document.querySelectorAll('.sw').forEach(b => b.onclick = () => { P.c = b.dataset.c; document.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x === b)); });
  let fotoNueva = null;
  enlazarFoto('qfoto', async (blob, prev) => {
    if (k) { toast('Subiendo foto…'); await guardar(() => subirFoto(k, blob), 'Foto actualizada'); closeSheet(); render(); eqForm(k); }
    else { fotoNueva = blob; const pv = g('qfotoprev'); if (pv) pv.innerHTML = `<img src="${prev}" alt="">`; document.querySelector('[data-foto="qfoto"]').textContent = 'Cambiar foto'; }
  });
  if (g('qfotodel')) g('qfotodel').onclick = async () => { await guardar(() => quitarFoto(k), 'Foto eliminada'); closeSheet(); render(); eqForm(k); };
  if (g('qgen')) g('qgen').onclick = () => { g('qp').value = genClave(); };
  if (g('qcopy')) g('qcopy').onclick = async () => { const v = g('qp').value; if (!v) return; try { await navigator.clipboard.writeText(v); toast('Contraseña copiada'); } catch (e) { g('qp').select(); toast('Selecciónala y cópiala manualmente'); } };
  if (g('qok')) g('qok').onclick = async () => {
    const tSel2 = g('qt').value, ges = tSel2 === 'gestion', n = g('qn').value.trim(), rol = g('qr').value.trim(), t = ges ? 'usuario' : tSel2 === 'academico' ? 'area' : tSel2, area = tSel2 === 'academico' ? 'Académico' : g('qa').value, pw = g('qp') ? g('qp').value.trim() : '';
    if (!n) { toast('Escribe el nombre.'); return; }
    if ((!k || pw) && pw.length < 8) { toast('La contraseña debe tener al menos 8 caracteres.'); return; }
    const b = g('qok'); b.disabled = true;
    try {
      if (k) { Object.assign(P, { rol, t, area: t === 'area' ? area : null }); await DB.perfilAdmin(k, P); await q(SB.rpc('marcar_gestion', { p: k, p_valor: ges })); if (pw) await DB.funcion('invitar', { accion: 'contrasena', id: k, password: pw }); toast(pw ? 'Usuario actualizado y contraseña cambiada' : 'Usuario actualizado'); }
      else { const email = g('qe').value.trim(); if (!email) { toast('Escribe el correo.'); b.disabled = false; return; } const r = await DB.funcion('invitar', { accion: 'crear', email, password: pw, nombre: n, rol, tipo: t, area, color: P.c }); if (ges && r && r.id) await q(SB.rpc('marcar_gestion', { p: r.id, p_valor: true }));
        if (fotoNueva && r && r.id) { PERS[r.id] = PERS[r.id] || { n, c: P.c }; try { await subirFoto(r.id, fotoNueva); } catch (e) { toast('Usuario creado, pero la foto no se pudo subir: ' + e.message); } }
        toast(`Usuario creado. Comparte con ${n} su correo y contraseña.`); }
      closeSheet(); await recargar();
    } catch (e) { b.disabled = false; toast(e.message); }
  };
}
function miClave() {
  openSheet(`<div class="sh-h"><h2>Cambiar mi contraseña</h2>${X}</div>
    <div class="fg"><label class="f full"><span>Nueva contraseña</span><input class="in" type="password" id="mp1" autocomplete="new-password"></label><label class="f full"><span>Confirma la contraseña</span><input class="in" type="password" id="mp2" autocomplete="new-password"></label></div>
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="mpok">Guardar</button></div>`);
  document.getElementById('mpok').onclick = async () => { const a = document.getElementById('mp1').value, b = document.getElementById('mp2').value;
    if (a.length < 8) { toast('Mínimo 8 caracteres.'); return; } if (a !== b) { toast('Las contraseñas no coinciden.'); return; }
    const { error } = await SB.auth.updateUser({ password: a }); if (error) { toast(error.message); return; } closeSheet(); toast('Contraseña actualizada'); };
}


/* =====================================================================
   DASHBOARD (solo administradoras)
   ===================================================================== */
// Actividades individuales (se detallarán en su propia pestaña)
const LOGO = 'data:image/webp;base64,UklGRnIfAABXRUJQVlA4WAoAAAAQAAAAfwAAfwAAQUxQSKcRAAAB90cmbdPWv/XtjojERzmUYNy2bSAryu9u/4Ud3K0Q0f8JyAn5LKjhUrFhDyCVHHTp+8sKoPkg3kGn2kCNR6LM6D68hFjqzgynHrucaq7dSuIVIAnpSugD3rDtXyQn/r/r9XrXTCYy8cCQiRsaxbPRZQO7BHdbd3d3d4V1F9iwhrtbcOLu7p6QSXe9X68H011V3RM+x+dhREwA/6cX/LVKRXBzQJMgVUReI1RJqdxAGUAqQUj0qKeJGdA68qRRQ/p178zh7TeeD9Ku86iuQNCjmQQFBr1uyhmjulLd7NF+IiBNl83+9/sGQzhqaQBO+NgFZ3YFzBAE8FKb/YkACJPM9v19PCJHpaDQ+20PtRlEVxGqW7k8BwFIeKAcrfR9VTn6BDPGvP3qFkhFhezBx9zlAUjDefdISmp/l0Tl6KLuvP5DFwYiKuRO4syLYjvjhh1J0Nhm1wAEcfOjg4gx7bOXQBqEYm/AAW88+FsMsVJ6y4gRPWkfMO94Ghn/kRmYq1Dw8d0QQBpWOYCV7M+/KG2Zt2zO8y/thyAdTJS+b5+Je6Dwzr1NgFhesEu80ifPMTNg84OzHnJChwpw3kUNWKB4TRBAAHXapXHQ1fFI6q4Kr/y6kSAdRhL6/2sQaaCGrzqVGxSnfcnu4o9WMsBNlLmXQOggKly20aJSuAs7DwKI0zehcijHsc07LLYDzM3+3kLSIcQbpvbHlcJdWbGP9k5rN6SCuLztwJ8wMpqHje+7V73+hNZxxEDxJumCEg4aGaZOZWFGckdZPAukCV/5FlJ3DBiJC4W7sGYBwUHoPhKTSuKDRixbrU5OQ299L1Jv/XojFB8Dz8xDHHGGjcSFimJdB+96ASF/msztQZ33a3ShcFM2P7gXB42MH0pGlxY2l/ECSJOezUj9CIJRuJvy0BMEA6HbxK5oNaEHpbJQbEpnxevFKYEUZgmLb9sCjkZOOYsoVBU6UzpCdnd3EEdVIFKnzsZI4QaHbnuUYIi6nDMKFyq7cLBzFyGrG4GMBm378Hpw1uxXL8g88O8TIUBIGXduA0p14VBTT6G6l8tmdmTJ/773ufe+/3N/eCGisHOveu08rFkqRqHmgdnfgkTQQOcLTicVqjoH9/buqlR1C2Yb/vnOExqoOuZmN2fZq1o74j0UG0WZ/4NbUEUCzLyiCRGqOrt3NPdNqOwWKN3/ll4AmrQPCRfdEBUeIdRK+cdh9XxuKsz/2c1lUSSBsf82UqWqCyt3De/RQEW3wM7ffAIIiQoVRZs3f8MS130PidYoWf8zjeQ1S+DJG+9ICVESGPTzNktVqOqBlQdPaBEqWmDLTd9bjAYhY8Jn9/VDifpnkhrJF18Kls0sgX33/P4JCCYSafnObrOyUd1JV/Ya2ScgQFT2/O5XWwlkV4bu+7YHsLCmEamJMHE9Gdw8AV6+ddZGRE0k0v9rW83K0aq5sHzdhNGdaO+I//OPO0nMsknCI9ZFBVzjULQm6NAntZzGGHGCAIvv+8/zEDB1Y8QH3mJWjmbVTHlhywmDmrydBR67ZSNJdHI28G0rEQAXG1UzP+HPZ1B115wnHnwlQmJoCqd94KoupEGobsK6OaPO7CICmLDl1tmE6ORfBO5U3NcLKU4AxOWN5w7pmW7fvGLeyl1A4q5mNM1853lCGoTq7srsZSNP6ewOmPLwPQhObmdzSaCCyQKUwoWKamRUdRcijLr22lEQVchogSUP9zi92UXAhVW3bSZEitxzODiVXe8gKUw4qUs7RMUdEdxRj3DsGy+f0YlIIKsphx7ZNW54owBY4OmnCJFCjxyiuie77keKEhn4vaDtqopKdDhm+iUzekOqSlZDeeqJPjOOo6Kz46Fd4BTreDULvyBQdMKNL9AYpJ2IEB0YPuX86b0hokJWQ3nxlnDZMJF2Fpg3m8QoUugRyGjJmttVihJ670rPI/MxY6ZPH9cEERUyG8pLf9oxfXSvBhxw8WfWglOk06MbmcInCRSd8E4rHfnh6b0OxaSxb+uoCWNP7glEVMjsFmDOXzdOvXCQuAvgbH4aNYoUp7UzkiF2+gOhVFjgjlgys+0H0k5NvRoAzESF7OYBHpu18/w39cdFABcWL0ONIiUyODiZz+zpQtFC4xpLYyka7c0QFXK6qbD/7oeSSdMGg9PeAnM34xSqdBmBSQahtdWEGrQetGhm0UEQcruJwrzbl7dMntIbR2jvHHjRxClSYODxuFBdvKk/QvHKsCMVjCLdRGHLA48dPvH88Y24UH3DKoJTpEROHkbOpj4INRS6bC2nhbi7Cux6+snVLZOn9QdHqOjC8rXgFKkeJvZCMrm0UOPAT+1IOWZzd1SAtc89tXnQqZMHBXChqisr9uAUqc4JZ2BKRheUWot2vtXMyiUEcESU9jsWvrAgPW70pFGAI1SPUl5OMIrUyMSxmJBVPCWvcHJzjvZX3LffjIzbNq5ZvHlX7xFjxh8DOAgZ02TvaoQi1Wk9pxkh+/6deJ7AW2YQcojAgAs+/Ys//33WLb/89rv3Na8b1u+40QMHKeAg5Ny5CbwIjUybQlSyOgfWkT+RH/+GJAcEJesvJzcPVABDEHJv2UWhGhk4swWEjA479iD5Ag+uQnKBhiQJISSNzY9MB9wRhNwOWw/gBYg6M2cQlawurNmOk1votTsORfNVloT/WDkBoVhhcwknv6ZMuKIPCFldWbSLIhM+YHY9SVEJ37IjDRQu7ECd3Op0v3ISUcnqsGOpixehyeJovyoscL6VohRlwn6U3BJg5mWNIGR1ZeU81Ckw8DZrs+eRYlRatsbUKNjEDiCeRxI4460jSZXMLvbiOsQpULT7hli2nT2RQgL3WNmKMikdJrckMPiXZaIKWR22PHkIo9CEn1vZYhyLFsKdOMVLSl7RlD5vvSaAktmC/XcgQSjUud0Bk2FIASr379fCxMXJKRppvv7dvUgDmV3Y+SEIFOsyf6MaOIMLCeseU6PwpAHPJCHS7bqPtJIGspvywv2IUqyHXfPFaT+AAgO/o3iXbmSWkNL8tk8PIwYhswl77l5JIKdoEtq5sACnYr8CRBsWqxUkTk8kg2pK7/d+YhhRhMzuygMPIU5WUfGYRiqvprLQB8+V8E5xCu9FdQkeaf3Yx4YQRcnsFlh62yrUqCoqZkDTKe/7+wAE9rl4BRByizStUiusFZcKGqJz5tc+1J8oSnYLHPzPA6hTUUKiAM2jJ501/sbrn2sADkeheoLnSXiXOUUPCA6giac03/Ddd/YkVSW7CfbfWfsRAyQkCtB7/FmTxhwHpMf8xAMximeISCWpJNKwJFoxpivO2C+m6hFOu/aywRBVyJ6WzR6cAsFcVMyAfuNeN2l0P8CjiHzw0jKdVChWKiRcYCmFuh+cuLjB3GDIhVdMhkggp7nZ3KsgBCQ6cOzoaRPH9gLMRAWcv7bQOTgZnX1VwjlIO+WuWC4mTa6b1VCGATMuOLcrpKrkNA+seE8jSaMA9B836cxxvQAzUaFi7PZPeis5tyIVuHewKihDDkcrJIaffQJGvv6CKc2QSiCvEVh+YzcqDpwwaeIpzYCZqJAxnfTxV3HJsZqqG/9NCCR83EqFmN761jOnn3dqI0RUyGsoK375p4OEzide89PnD3QFzESFvD+aVCKnshCvNM++B0kDT1u5mPTxIaOAiAp53URZ/N0/HySotKwzM4suKuR3ufRhJJvr3nlYO2F2avePhoFtFgtp71FUyO0W4PnvzjpIMEOZeOhwKQrFmg65i+wS/fHdwdsF7rE2a7v5DR+0shVkKAWaB7jjD7PaCOYAgbdZySjMn8MzJSI3I7QXtqPx2gdvTAP165aabf/9RCAIFSP/0F8Ri9K4qz/Zxb/XFCvBSggelfo1D9iizw8CCUL1VD6ttxGLcbbaMdk0Dr/BAxWd+QhBqVc3FQ4/eFlnCEpmN675XShsZVMnJBMf72RSbd6R4NSpmygs+t8tyyBRcgq9hiIUvbqPkFXTE882pbLp+pfd6sJcFLY+ePMTJTQI+fsPwihYS1ta8SxwAVmV30nt3FCBLY/d8cR2CG7kVWNEC4Uba48cg2Q6U5EMUWfNbSjXwt1VgA2P3Pn0TgiYkzvA6B5oYc7CXs1kFAYea0JGp3TVGmL0Ahx3VIDdc2c/+cJ+UDEnvwQGnYkJhQtrjg1Z6NbHhbyHbroU3BCp5DiuAQH2LHr+qTkAIQiFauTs0zCheG3bNaQtS+iKkP/yc9911oBAVkG8bc/GFXMWLNwESBKEYgV6ntMPoYbGaul7pIoTKdTlwXu6lE8YMKhv904QS4f27Vyzd/7KNjWAgFN4iEyejim1dOZ071aNA23FQPjECQ8suH/77jS1NJTauvedVAII4m4UH4TjLh6OCTVVVrcmscrOfRQdtzZcALu27TmQlhOSLp0PfGmHpji11IBefj6m1Nbl0Op+6oALm3biBSk7PE2kDxXdjvjK2Tg11QDnzG7BlVqxoNwXwAIrD+IUvkNEnMqC2+OEtBYaYMwss6jU3HlpcM8Gx2lbhDrFLwekCgj3UMsAHP/rIxZTofbK6gGauLB6MUrxzkKUjB4Ov4AXJWrOKR94SxdioA5ddm0diAZeXgJeA2PRXvUMxpItYoWIEmHq+y9tIKpQj8YLrw60pv2P78epKkW47n7JLYMzzwP5RSWFnhe9czJEFWrt3g6WDu0y7N7ZBKOqU6hyn3gGWEheEfUIYeI1F/fHTYVaO4I5KC+fXP7khYhTVfVYpADjtiPBqwlbg0oFQUTwCHQ69cILToZIoA6ND35EUnfZsfTZy36GUV1sxmjXIsLauyRmWRZLXqFqw4gzpk0aDh6DUJ9Nv9IfSDSWrf/z8uBkXfMFhGJ/hma5bsrw5gra3PeYoSeOPmmYgkdV6tKFNnr9UH8Qyjy8s0Ej1Z1lU6fFUEjU2Y9pzPCJxxcvW7Rgjoakd48G2kdXpV7VX6Xb1Ktv7/qrJp8tZmSU/Zs/S9HBzp4eQyWIolR3cxER6tZp283g40745Cd/qTdaX4Ss6abzBpoWBHyQzI5XEIT6dvZup+ug8bK/jY9yXUJG8YYjXOZC0WqtF5hm6MDbtlFKerbN3oIjZO/Ug4uF4hB/U3eTDmbKqm3d+vdZdvs8FJyQQejdm7EjTKjpBXQwU+Ye7tmr9MyTZXAyC7T2p9dZLtRSvfd4pAM5bHmJYzs9/uBugpFdUk7u40xAqK3YSf2jdBhLeH5e07GvPLMVNXImdBrfmDJEaoZwYvAO4rD/4e2tO5ZuQt3Jrsrw8UT6donU4zBcOoCVzO4+kUEtIEJeNaafCHRucKkDgf50wGi24Z3aqSuIkFeNIec2I4ROCHXp2lx3UbT0834kAkJeUeP8s0mFg2Wc+hRrbKyvKMo9p0GgyJBy6mV9IbDtCELderoX9TpxC/DIDx8kCAUG6H35JCKBdYdw6kjSdQSrB7MEHvjJQ6hSYFD0Hdc1ArQtQp26VubvAauRR1UO/e83zyIayR8UZj5vpCKsno9Q5y688iLBrTgzVVh6y81rUInkDwrTHzArqwWeX454vUGAaxaZeVSRPO5GYmab/nBeIwSlwODGlLvM0jRNbcM1EOiIKjS9/bkzgBQRBHDcUQVY/ruLewKJkl9CCm+4yyyW05LZn1sIQgcNwNRLZ5xI3tLauc891QkIQcivmqKXvfcci+VYMnvpTRDouBKAcNKE0cMH9OgpsP/glnUrFi9dnwIhCPklUaPv1W+fgJfTktnaDzUQhI4dJKV90hU4XKJiEBPySwjAhLde2YK5lM22frU3BDq+iOLmVFTF3Z38EgLQ7+33v0GJQLCNX2uBRDhqSgWnUNEkAN0v+NN2M1JIYOkn+kAiHPVFQxIA+sz81XozK7VpAuUH/3YXJMJRXEXamQF0Hjl5xtn9oGwhAeb897YlkAiviUnLiFNPP21wgLIG4MD8B+97CVSMo3vDaUN7Nh3XPKC1tS/VfduyF59/bhOQmHG0lz79hwwZdFyf5m4hGm17925bt2rlhgOABDNes1XdjddIERFwdwdEEdzd+X9ZAFZQOCCkDQAAsEAAnQEqgACAAD4pEIdCoaEJ5EdiDAFCWkAFe7f036APkz4w/m/yE/ar1/8yPsT2a/cr35aWvu1frPPHvr4AX5D/Lf8r+Yfuw8SfG81r/Xegj69fR/9V/cvx59Mr+i9J/sb7AH8k/nX+k/NrmYfsn++9gD+Sf1D/Jf4D9t/9n9MH9n/4/9T56Pzr/G/9/3Bf41/N/8t/c/8t/yv8V////h95fso/a72L/1NcbEX2Lcdr94d6oIygHr4Iq7p49B13KFRI4JZ6Z8mhP0zDRuqqxHAotyfUjbYELVZvHj/sTpKZ2PAJwVYG8HJpH/+qJliusO+lrXHhpgRj75Im3ii+MRHR9ExHPNlrthaJdh/4fIU0NvFMBOsVM1ct7TcU7iOWOcx3EE/kfDWxeIBKp/f9A+Z5uKrisJxsKhnyufZg0Qt/B7D1T2M06eQI2DOCxO4cDEhDxw7mmqT4LsT79YWFOKwrbX97pLKPBmyk85Sxtg/vKv6Y6TKu+wCtCgU5p0pMUHbKm+8Wn0mvokbHRD4xCxVHu8SP6b5eeqrvSS2h1uK1wMvsvfge/Xz4mbjNyjF3lH6WAO8tVXl/cf27vzKWWHljEbEeRA9yAOv8L+ieY+iWV9gfmrfzg+GQEy+Dod4eu4fnPPFnu956q+tBXzCdPXRr/sDpOge4fizixbzz7OOqvR/r9x5P7sAS1TMukAD+/4++m/6tWwf9srasCYy2/in1+2DL4HIWVL1OfkUiSnKfUT2H7excFVJXq1oPrqsbPrfs1W79Vys1HqEodb4ge9qSWcTnG1jgPDYaNrOGG0FvVnby1sdsbodrE8m8WjZakWWc4jJmFUfn/BbZy+A/DIol/NBEtVBQ1RgBxSNLqwQxXvnJKdi/9AUrx6V0PDHtOVCR1kT52ktRv9+3JPy3KHBlvt5R4ZMjnXiCLzFGgoiLYZ9pn/vcKN7o0JfP80JmTQ8TwYtj7yq/RSs3DDMF8G9gLP/rAFN/zT7UKRW5wbSV81ha4Y1RRX9pnwlFNavKqnKuLaR8TFtSPBYlT5Jrm7HvkKArt2jrH/yPBDBFSAQT6pZWnEgL7L86mpw29I3+TpeurJOJXb3sIJGCHANshdPHFBb8ZaYq2QvuwVP/1ptkR7erV6YCMF5D+GtdFqrkLDMOxBob3cUHn46R5GLQxmoKu6SbiAv3yMsb9PMc1HxuTZVPMU4bN86pdd6zfdZLCAcxXn8kx7n2T7sY2fkvjLtTz2JLajjcGd2UM9FdZ1XNCH/2xK09KvDzbgoX8+Ku53BssEJBLkx0NeHqinqvGCYDEmqogXf6zniGYOo9cGJIMkr3+EBnyg2Fc7bpMLjPZkK7rV6IPwFU6iEg/NqThKawCu+y4ytgr63rZmO5k8poBJjXogajAQTBbci6qi+LxGT3gXeQxeI3UaaBAOG6eid8MB7m7Wlkz3GLCl3rWFona1Opaqbx0aA8TvWW2yEirvEgRRAgTVVR36aLZ8/deIn+bhtVcQ1b8pMD0IOTeOeL4y5Bsz2PESsq1tdp6XPU/25GWUauIfePZEO73y2qi0h/9Dpb4zbfXSP/TiResm9qSNB7irVwtsLvPHe48X1TTbzrJ81+xv0IrmcuvB4ZaK/BKwIbDas+jjTlTh3cLhkDQIwpSDI3qItGMsG/HG9IYzQyItahWB3Gibq7WwstWTFioOYeEmC/sUb1q6LjsxVzzXOEipsomr/VS2FI8m3SRaC8iFtP8YJUEy9m0AsLVdP9w/2oOcH7cp5GjUJGoMbeowIPPwIxSJM/3k1P4kzCabMpF7aeK8bO2vh1FI74P0rdLGrixOCNdVfmhZ/rItc2a5E9HqKQnXKSQ4bw4Niic60RQuX4U5tIS66vaIQRZTFnF8u9s0mphUTda40xrMAi8VaIC9RuknFDoUlL+OvdSrc9o0j/Y+BDbK1NlbhPrE420G8ko2k1euEG/cSrSmDG1+443kVvsLcYxbY4xcnGqEFF2bMeWdKnfpSVFiwHY7/JJaHAyGRTPrAz96rcIbuoaJ4QfYVCaeRwRd5/WE6EkPa2MSZOECNZOtmwNIf+DSH/09l7VvVto7CeMJaxedxNLIgQs7aDlCzLUr+o+F1VpcvsaPfal/iXvU208l9AqUoijNpgBxXWh0TCEnzDY7DksSZyAqpt8pPsXqOudPP0bIdffhfVdNdNRYLqZDeU0aYrPXxS1B4vASv1+90R/hOMto+9T8LfxMKF6mBHxQpur+F7GZkkLHLJNcr9pTRKShuapgeOW7C4LiCY8u0lpLZUjMJAagbhnBY9a703yUcj0N5SySgJYxpsuCm/ZUt2+EiYB+HxnE+XdD+Sz5jQ0UIEnGGobOEG+sQL2zY7Q++wi3aHLUAzNZvC7bERjolDjfk3VN7CXMyv55q6cJmYFVRs+5Tc6SLAF2orFdEG7QwxT738jvx9K38rJPLkoM1Dey+6W2zY+7HJO/njuljwfWupujVbitGEILmoDg9ZKpJjSGEXq7pAcsRgqYc9oW75dzLpsutTldHbSIlTT7sC+SI3vniZt82AlRLqTg3+0QlT9sQGSZDsKO9vfy/OmlVXqYLi1LWwfzUa5OIJD7DW/BYNyLdSbqdTqOzWuVAMINmj9rUvyKDk7zuXC0+IT1DQKORwNxsKwNvdixj8XZ0H7W1DOjE7khF0rtQ0TaisTErBZ6L3oRVRJD6gyaBLBIXC4i4mv8GqqJzAy5NVs+cPNHub7PyvB+Cdm49nTqEkCCiTsRtm3uM0VTcS1ckYzuZ/xHEk6ag6jJif1q46Ns8DoJBJ/qbQWdhbAR2gR4FEZf6tAZUb/sKOOGW0cMu2Bsh515Z8pyhakizcuGZw+0QCvS9fsDfU02eG2K83NtigW5HPVsfYoL8wQf69H12gExB1WcRIeE8QV/AQ1eHyu72LbTItSGs+p13qpB22LSzH/fqBds0y738Wzx5NJxwaB2eW1fhS4I5KXvQ5N75MPGOvTb+SgzV/evK4R8QL0Y8NJxQ2H1oXcfJkUx5lRTGMVKturDLvObuqM2LEBI7SViDigZx1KqBC16WK4Q7n1oVQ98J99tjIiP3dWgCQNuxC9lf88VXsYaBcPgtO1y236McbZPbpqCfC6ca8ga4IoaUxi0Voyy9v8WOAka9dJ0zBes4PfxXb8/MXX4jsORiOQD7zU2NS05TN9cMM6LVknnbSiEP/Qoh89WVfLGh9WFUf3qC6LMU2MrKSO53TTm8Xp75fCF3Uci8c5Xx6hdMAANUIlA/G+TJXIfte8pQFh6DdjFtm/CDz91j9vrfhzyYp+kdSUEGeAyGOOUam79pkbzSN2V8cmeS68HdPF5JyXHJpF2fYFB+mEW4jVCJAkTFjCMML1ErDaOjvqCjtmQOTEVetYX//x+yqgHQmT9/xIPuReXJwnUO6RMeuNhoxp7hH3dSXAsyrnIliGfJ0cuHulfEiYD8H+zfB76uhu8mYu0wm516wpF5sUvpAAZOoRFyDnmjwFHbDfvLhumW2FEri4z8d1nG47ZZnHbW5O2adAJXQ9c3VVgo/UurJwkBKdVCkGBZxesdyBm1GLDSbY6csSBzJeX65ySpImHosqR63G/5XQjhc/UsAe2h25dSqa29tiyJN9lQ/hYtMdlT4Qh/1KuaM65fMiUk+ijNOmDBLgiD13sdbshCDnjWBwk8nG8vI52PD7KPGq8a78rPDrbVaT/EqKqTZ11dXU1pJkPV73cuYUhD7/j6jqGzNw82Ol+4X3wj2GN3XiHqOg3sSVuNnMGMZSZ5x2lIOenmU448pPxLn6ihZXpz5z5G91wVFskV7Vr5DunUS4o90CE9xRK4JxWIBFmcgk6AhU5VRVjyE+svZAG6AS+816O+BfutHo+q4biXOo1RGbJ0Fg+NpHtntP72JzU/Pf44Yugc3DNWTx7sRYbbsJPsm8pxMXGUspj0fj7P9GteJ53pNOYFRAyoTaxqCEe2fX/jA5+Gjr33iK2g9LZWxDRyEliFlCExUHJ6rbYCYHBfE7h8pOSapGijf/yZXh4IvEQLAweUlbx2yjzWpgznZ3otZztTRfoxK0Wz19MgasKs88mDRjTH2q7EycNWV0yueEz5RZbcCkZiJ1uSM8hQBqqB4BdGzfeBvVai4zBwJ3BBQolUH3B2LjFEU+jaVlIB3/yOyKE72NGVfGhXnjwMtlv2mb0hmf/koyVgQU2gwfP9+BI3vQCugWzuQ/k0tKElGacb6icMexAzt2jQQfldCq/uOR241SgkBV0/lFKgGruTZEXecVkw5Uzc5GmWkfD5W16wY/HvPPVG5oWQpH/jCFjxo5cD7M+mVPgYwpsPRW8mHmI70Uu84TCEj9BfcC36Z6bmqoG9JYkoy6u276zbcYLlch2RLGBJtWyHUxYHlQgW6xEfkSFFInz2MZcsWlqJmbcAK6cBpHC00fHwxsDIkTnncXcA9Z9jH3bJHwG+fI1qfEV+v304wIVg3OG70PjNst7yoJnmkDmljeQRLx2HCzfEsJbnyEWZy6KnNtWOWFRs/Fo2wuWSvG8r4iu/4rik7xddcGXT6oFD6Ya16X/sW2ASBzrbl3MUArPOJhufm8X9nRle2+Dk+CTxlf3NAQCDPGrwfNG0YnKf41KEyIKc8UNVqZc6m2b1UhPTXSvPHoqAAAAAA';
const IND = [];
const TIPOS5 = [...TIPOS, 'Actividades individuales'];
const TCOL = { 'Investigación': '#7A4CE0', 'Implementación': '#8DC63F', 'Automatización': '#3C74D6', 'Desarrollo de Recursos': '#E86A17', 'Actividades individuales': '#2A9D8F' };
const FD = { mo: 0 };
const metaTag = (v, m) => v >= m + 2 ? ['Arriba de la meta', 'up'] : v >= m - 2 ? ['En la meta', 'on'] : ['Debajo de la meta', 'down'];
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const enMes = (f, m0, m1) => f && f >= m0 && f <= m1;
// La administradora maestra no impacta los 4 KPIs: no cuentan sus actividades ni los proyectos donde solo participa ella.
const esMaestra = k => !!(PERS[k] && PERS[k].maestra);
const sinKPI = k => esMaestra(k) || !!(PERS[k] && PERS[k].gestion);
const cuentaAct = a => !sinKPI(a.r) && !(a.p && (PROY.find(x => x.id === a.p) || {}).sb);
const cuentaProy = p => !p.sb && (p.eq || []).some(k => PERS[k] && !sinKPI(k));
function calcDash() {
  const base = new Date(HOY.slice(0, 8) + '01T12:00:00'); base.setMonth(base.getMonth() + FD.mo);
  const m0 = iso(base), m1 = iso(new Date(base.getFullYear(), base.getMonth() + 1, 0, 12)), R = m1 < HOY ? m1 : HOY;
  const todas = [...A.map(a => ({ ...a, ind: false })), ...IND.map(a => ({ ...a, ind: true, fdone: a.st === 'Terminado' ? (a.doneH && a.doneH > a.fH ? add(a.f, 1) : a.f) : undefined }))];
  const acts = todas.filter(cuentaAct), actsFuera = todas.filter(a => !cuentaAct(a));
  // KPI 1 · Cumplimiento en fecha
  const vence = a => enMes(a.f, m0, m1) && a.f <= R, vencen = acts.filter(vence), aTiempo = vencen.filter(a => a.st === 'Terminado' && (a.fdone || a.f) <= a.f);
  // KPI 2 · Salud del portafolio
  const abiertas = acts.filter(a => a.st !== 'Terminado'), enTiempo = abiertas.filter(a => a.f >= R), vencAb = abiertas.filter(a => a.f < R);
  const esTarde = a => a.st === 'Terminado' && enMes(a.fdone, m0, m1) && a.fdone > a.f, tarde = acts.filter(esTarde), venc = vencAb.length + tarde.length;
  // KPI 3 y 4 · proyectos terminados al corte
  const termina = p => p.est === 'Terminado' && p.fter && enMes(p.fter, m0, m1) && p.fter <= R;
  const term = PROY.filter(p => termina(p) && cuentaProy(p)), impl = term.filter(p => p.imp && p.imp.impl), val = term.filter(p => p.imp && p.imp.final);
  const fuera = { k1: actsFuera.filter(vence).length, k2: actsFuera.filter(a => a.st !== 'Terminado' || esTarde(a)).length, k34: PROY.filter(p => termina(p) && !cuentaProy(p)).length };
  return { m0, m1, R, acts: todas, fuera, det: { vencen, aTiempo, enTiempo, vencAb, tarde, term, impl, val },
    k1: { v: pct(aTiempo.length, vencen.length), a: aTiempo.length, b: vencen.length }, k2: { v: pct(enTiempo.length, enTiempo.length + venc), activos: enTiempo.length + venc, tiempo: enTiempo.length, venc, vencAb: vencAb.length, tarde: tarde.length },
    k3: { v: pct(impl.length, term.length), a: impl.length, b: term.length }, k4: { v: pct(val.length, term.length), a: val.length, b: term.length } };
}
const etiquetar = () => document.querySelectorAll('#sheet .kd-tab').forEach(tb => { const h = [...tb.querySelectorAll('thead th')].map(x => x.textContent); tb.querySelectorAll('tbody tr').forEach(r => [...r.children].forEach((td, i) => { if (h[i] && !td.hasAttribute('colspan')) td.dataset.l = h[i]; })); });
// Detalle de cada KPI: cómo se calcula y qué se está contando
function detalleKPI(k, D, mesTxt) {
  const n = { k1: 'Cumplimiento en fecha', k2: 'Salud del portafolio', k3: 'Tasa de implementación', k4: 'Impacto validado' }[k], x = D[k], d = D.det;
  const sin = k === 'k2' ? !x.activos : !x.b, tg = sin ? ['Sin datos', 'na'] : metaTag(x.v, META[k]);
  const corte = `${fs(D.R)}`, quien = r => PERS[r] ? esc(PERS[r].n) : '—', ch = (t, c) => `<span class="kd-st ${c}">${t}</span>`;
  const filaA = (a, res) => `<tr><td><b>${esc(a.t)}</b></td><td>${esc(a.ind ? 'Actividad individual' : pj(a.p).n)}</td><td>${quien(a.r)}</td><td class="c">${a.f ? fs(a.f) : '—'}</td><td class="c">${a.st === 'Terminado' && a.fdone ? fs(a.fdone) : a.st === 'Terminado' ? fs(a.f) : '—'}</td><td>${res}</td></tr>`;
  const tablaA = (rows, vacio) => `<div class="tw"><table class="atab kd-tab"><thead><tr><th>Actividad</th><th>Proyecto</th><th>Responsable</th><th class="c">Fecha límite</th><th class="c">Terminada</th><th>Cómo cuenta</th></tr></thead><tbody>${rows.join('') || `<tr><td colspan="6" class="c">${vacio}</td></tr>`}</tbody></table></div>`;
  const filaP = (p, res) => `<tr><td><b>${esc(p.n)}</b></td><td>${esc(p.area || '—')}</td><td>${(p.eq || []).filter(q => PERS[q]).map(q => esc(PERS[q].n.split(' ')[0])).join(', ') || '—'}</td><td class="c">${p.fter ? fs(p.fter) : '—'}</td><td>${res}</td></tr>`;
  const tablaP = (rows, vacio) => `<div class="tw"><table class="atab kd-tab"><thead><tr><th>Proyecto</th><th>Área solicitante</th><th>Equipo</th><th class="c">Terminado</th><th>Cómo cuenta</th></tr></thead><tbody>${rows.join('') || `<tr><td colspan="5" class="c">${vacio}</td></tr>`}</tbody></table></div>`;
  let formula, reglas, tabla, nf;
  if (k === 'k1') {
    formula = ['Actividades terminadas a tiempo', 'Actividades con fecha límite en el mes', x.a, x.b];
    reglas = [`Se cuentan las actividades de proyectos y las actividades individuales cuya fecha límite cae en ${mesTxt}, hasta el corte del ${corte}.`, 'Cuenta como "a tiempo" la que se terminó en su fecha límite o antes.', 'Las que vencen después del corte todavía no se cuentan.'];
    const ok = new Set(d.aTiempo.map(a => a.id));
    tabla = tablaA(d.vencen.sort((a, b) => a.f.localeCompare(b.f)).map(a => filaA(a, ok.has(a.id) ? ch('A tiempo · cuenta a favor', 'ok') : a.st === 'Terminado' ? ch('Terminada tarde · cuenta en contra', 'bad') : ch('Sin terminar · cuenta en contra', 'bad'))), 'No hay actividades con fecha límite en este periodo.');
    nf = [D.fuera.k1, 'actividad(es)'];
  } else if (k === 'k2') {
    formula = ['Actividades abiertas en tiempo', 'Abiertas en tiempo + vencidas', x.tiempo, x.activos];
    reglas = [`"En tiempo": actividades abiertas cuya fecha límite es el ${corte} o posterior.`, `"Vencidas": actividades abiertas con fecha límite anterior al ${corte}, más las que se terminaron tarde durante ${mesTxt}.`, 'Las actividades terminadas a tiempo ya no cuentan aquí: salen del portafolio.'];
    tabla = tablaA([...d.vencAb.map(a => filaA(a, ch('Vencida · cuenta en contra', 'bad'))), ...d.tarde.map(a => filaA(a, ch('Terminada tarde · cuenta en contra', 'bad'))), ...d.enTiempo.sort((a, b) => a.f.localeCompare(b.f)).map(a => filaA(a, ch('En tiempo · cuenta a favor', 'ok')))], 'No hay actividades abiertas.');
    nf = [D.fuera.k2, 'actividad(es)'];
  } else {
    const ok = new Set((k === 'k3' ? d.impl : d.val).map(p => p.id));
    formula = k === 'k3' ? ['Proyectos terminados ya en implementación', 'Proyectos terminados en el mes', x.a, x.b] : ['Proyectos terminados con impacto validado', 'Proyectos terminados en el mes', x.a, x.b];
    reglas = [`Se cuentan los proyectos que se marcaron como terminados en ${mesTxt}, hasta el corte del ${corte}.`, k === 'k3' ? 'Cuenta a favor el proyecto que ya tiene registrada su implementación en Impacto validado.' : 'Cuenta a favor el proyecto cuya retroalimentación ya se finalizó como Impacto validado.', 'No se cuentan los proyectos en Standby ni aquellos en los que solo participa la administradora maestra.'];
    tabla = tablaP(d.term.map(p => filaP(p, ok.has(p.id) ? ch(k === 'k3' ? 'En implementación · cuenta a favor' : 'Validado · cuenta a favor', 'ok') : ch(k === 'k3' ? 'Sin implementación · cuenta en contra' : 'Por validar · cuenta en contra', 'bad'))), 'No hay proyectos terminados en este periodo.');
    nf = [D.fuera.k34, 'proyecto(s)'];
  }
  openSheet(`<div class="sh-h"><h2>${n}</h2><span class="sub">${mesTxt} · corte al ${corte}</span>${X}</div>
    <div class="kd-top"><div class="kd-v ${tg[1]}"><b>${sin ? '—' : x.v + '%'}</b><span>Meta mensual ${META[k]}% · ${tg[0]}</span></div>
      <div class="kd-f"><span class="kd-l">Cómo se calcula</span><div class="kd-frac"><div><b>${formula[2]}</b><small>${formula[0]}</small></div><i></i><div><b>${formula[3]}</b><small>${formula[1]}</small></div></div>
      <p>${formula[2]} ÷ ${formula[3]} = <b>${sin ? 'sin datos' : x.v + '%'}</b></p></div></div>
    <div class="kd-r"><span class="kd-l">Qué se considera</span><ul>${reglas.map(r => `<li>${r}</li>`).join('')}</ul></div>
    <div class="kd-r"><span class="kd-l">Qué se está contando</span>${tabla}</div>
    <p class="kd-note">${nf[0] ? `No se cuentan ${nf[0]} ${nf[1]} de la administradora maestra o de proyectos en Standby en este periodo.` : 'La administradora maestra y los proyectos en Standby no impactan este indicador.'}</p>`, true); etiquetar();
}
// Detalle al dar clic en Flujo, Salud del portafolio y Distribución
const ETAPAS = [
  ['Solicitudes recibidas', x => true, 'Todo proyecto y actividad individual con fecha de solicitud registrada.'],
  ['Proyectos aprobados', x => x.k === 'p', 'Solicitudes que se convirtieron en proyecto. Las actividades individuales no pasan por esta etapa.'],
  ['En ejecución', x => x.ej, 'Proyectos con al menos una actividad iniciada o ya terminados, y actividades individuales que ya no están en Pendiente.'],
  ['Soluciones implementadas', x => x.im, 'Proyectos terminados y actividades individuales terminadas.'],
  ['Impacto validado', x => x.va, 'Proyectos cuya retroalimentación ya se finalizó como Impacto validado.']];
function hojaDet(o) {
  openSheet(`<div class="sh-h"><h2>${o.titulo}</h2><span class="sub">${o.sub}</span>${X}</div>
    <div class="kd-top"><div class="kd-v kd-n"><b>${o.valor}</b><span>${o.valorSub}</span></div>
      <div class="kd-f"><span class="kd-l">Cómo se calcula</span><p class="kd-p">${o.calculo}</p></div></div>
    <div class="kd-r"><span class="kd-l">Qué se considera</span><ul>${o.reglas.map(r => `<li>${r}</li>`).join('')}</ul></div>
    <div class="kd-r"><span class="kd-l">Qué se está contando</span><div class="tw"><table class="atab kd-tab"><thead><tr>${o.cols.map(c => `<th${c[1] ? ' class="c"' : ''}>${c[0]}</th>`).join('')}</tr></thead><tbody>${o.filas.join('') || `<tr><td colspan="${o.cols.length}" class="c">${o.vacio}</td></tr>`}</tbody></table></div></div>
    <p class="kd-note">${o.nota}</p>`, true); etiquetar();
}
const quienTxt = k => PERS[k] ? esc(PERS[k].n) : '—';
const equipoTxt = eq => (eq || []).filter(q => PERS[q]).map(q => esc(PERS[q].n.split(' ')[0])).join(', ') || '—';
const notaMaestra = 'No se cuentan los proyectos en Standby ni sus actividades, ni los proyectos donde solo participa la administradora maestra ni sus actividades.';
function detalleFlujo(cod, IA, IM, D, mesTxt) {
  const mensual = cod[0] === 'm', i = +cod.slice(1), [n, fn, def] = ETAPAS[i], base = mensual ? IM : IA, lista = base.filter(fn), total = base.length;
  const estado = x => x.k === 'p' ? (x.va ? 'Impacto validado' : x.est === 'Terminado' ? 'Terminado' : x.ej ? 'En ejecución' : 'Aprobado, sin iniciar') : x.est;
  hojaDet({ titulo: `${n} · flujo ${mensual ? 'mensual' : 'acumulado'}`, sub: `${mesTxt} · corte al ${fs(D.R)}`, valor: lista.length,
    valorSub: i ? `de ${total} solicitudes (${pct(lista.length, total)}%)` : 'solicitudes en el periodo',
    calculo: mensual ? `Se toman las solicitudes recibidas en ${mesTxt} cuya fecha de compromiso también cae dentro del mes: <b>${total}</b>. De ellas, <b>${lista.length}</b> están en la etapa <b>${n}</b>.` : `Se toman todas las solicitudes recibidas hasta el cierre de ${mesTxt}, sin importar el mes en que llegaron: <b>${total}</b>. De ellas, <b>${lista.length}</b> están en la etapa <b>${n}</b>.`,
    reglas: [def, 'Cada etapa incluye lo que ya avanzó a las siguientes: un proyecto con impacto validado también cuenta como aprobado, en ejecución e implementado.', mensual ? 'Lo que no tiene fecha de compromiso dentro del mes pasa al flujo acumulado al cerrar el mes.' : 'El flujo acumulado muestra el avance total del área desde el inicio.'],
    cols: [['Solicitud'], ['Tipo'], ['Área solicitante'], ['Recibida', 1], ['Compromiso', 1], ['Estado actual']],
    filas: lista.slice().sort((a, b) => (a.f || '').localeCompare(b.f || '')).map(x => `<tr><td><b>${esc(x.n)}</b></td><td>${esc(x.tipo || '—')}</td><td>${esc(x.area || '—')}</td><td class="c">${x.f ? fs(x.f) : '—'}</td><td class="c">${x.fin ? fs(x.fin) : '—'}</td><td>${esc(estado(x))}</td></tr>`),
    vacio: 'No hay solicitudes en esta etapa.', nota: notaMaestra });
}
function detalleSalud(g, pAct, D, mesTxt) {
  const pT = pAct.filter(p => p.comp >= D.R), pV = pAct.filter(p => p.comp < D.R), d = D.det;
  const fP = (p, ok) => `<tr><td><b>${esc(p.n)}</b></td><td>Proyecto</td><td>${equipoTxt(p.eq)}</td><td class="c">${p.comp ? fs(p.comp) : '—'}</td><td><span class="kd-st ${ok ? 'ok' : 'bad'}">${ok ? 'En tiempo' : 'Vencido'}</span></td></tr>`;
  const fA = (a, c, t) => `<tr><td><b>${esc(a.t)}</b>${a.ind ? '' : `<small class="kd-sm">${esc(pj(a.p).n)}</small>`}</td><td>${a.ind ? 'Actividad individual' : 'Actividad'}</td><td>${quienTxt(a.r)}</td><td class="c">${a.f ? fs(a.f) : '—'}</td><td><span class="kd-st ${c}">${t}</span></td></tr>`;
  const ok = [...pT.map(p => fP(p, 1)), ...d.enTiempo.map(a => fA(a, 'ok', 'En tiempo'))];
  const mal = [...pV.map(p => fP(p, 0)), ...d.vencAb.map(a => fA(a, 'bad', 'Vencida')), ...d.tarde.map(a => fA(a, 'bad', 'Terminada tarde'))];
  const filas = g === 1 ? ok : g === 2 ? mal : [...mal, ...ok], tot = ok.length + mal.length, n = ['Activos', 'En tiempo', 'Vencidos'][g];
  hojaDet({ titulo: `Salud del portafolio · ${n}`, sub: `${mesTxt} · corte al ${fs(D.R)}`, valor: filas.length, valorSub: g ? `de ${tot} activos (${pct(filas.length, tot)}%)` : `${pAct.length} proyecto(s) y ${tot - pAct.length} actividad(es)`,
    calculo: `Activos = proyectos activos + actividades abiertas + actividades terminadas tarde en el mes = <b>${tot}</b>. En tiempo: <b>${ok.length}</b>. Vencidos: <b>${mal.length}</b>. Salud combinada: <b>${pct(ok.length, tot)}%</b> en tiempo.`,
    reglas: [`Un proyecto está en tiempo si su fecha de compromiso es el ${fs(D.R)} o posterior; si ya pasó, cuenta como vencido.`, 'Las actividades se clasifican igual que en el KPI Salud del portafolio: abiertas en tiempo, abiertas vencidas y terminadas tarde en el mes.', 'Las actividades terminadas a tiempo ya no forman parte del portafolio activo.'],
    cols: [['Nombre'], ['Tipo'], ['Responsable o equipo'], ['Fecha límite', 1], ['Estado']], filas, vacio: 'No hay registros en este grupo.', nota: notaMaestra });
}
function detalleDist(t, pAct, mesTxt) {
  const ind = t === 'Actividades individuales', abiertas = IND.filter(a => a.st !== 'Terminado' && cuentaAct(a)), lista = ind ? abiertas : pAct.filter(p => p.tipo === t), tot = pAct.length + abiertas.length;
  hojaDet({ titulo: `Distribución del portafolio · ${esc(t)}`, sub: `${mesTxt} · al ${fs(HOY)}`, valor: lista.length, valorSub: `de ${tot} activos (${pct(lista.length, tot)}%)`,
    calculo: `Total del portafolio = proyectos activos + actividades individuales abiertas = <b>${tot}</b>. ${esc(t)}: <b>${lista.length}</b>, que equivale al <b>${pct(lista.length, tot)}%</b>.`,
    reglas: ind ? ['Se cuentan las actividades individuales que todavía no están terminadas.', 'Cada actividad individual cuenta como una unidad del portafolio.'] : [`Se cuentan los proyectos activos cuyo tipo es ${esc(t)}.`, 'Los proyectos terminados salen de la distribución.'],
    cols: ind ? [['Actividad'], ['Área'], ['Responsable'], ['Fecha límite', 1], ['Estatus']] : [['Proyecto'], ['Área solicitante'], ['Equipo'], ['Compromiso', 1], ['Avance', 1]],
    filas: lista.map(x => { if (ind) return `<tr><td><b>${esc(x.t)}</b></td><td>${esc(x.area || '—')}</td><td>${quienTxt(x.r)}</td><td class="c">${x.f ? fs(x.f) : '—'}</td><td>${esc(x.st)}</td></tr>`;
      const xs = A.filter(a => a.p === x.id), tt = xs.filter(a => a.st === 'Terminado').length; return `<tr><td><b>${esc(x.n)}</b></td><td>${esc(x.area || '—')}</td><td>${equipoTxt(x.eq)}</td><td class="c">${x.comp ? fs(x.comp) : '—'}</td><td class="c">${pct(tt, xs.length)}%</td></tr>`; }),
    vacio: 'No hay registros de este tipo.', nota: notaMaestra });
}
function flujo(items) {
  return [['Solicitudes recibidas', items.length], ['Proyectos aprobados', items.filter(x => x.k === 'p').length], ['En ejecución', items.filter(x => x.ej).length], ['Soluciones implementadas', items.filter(x => x.im).length], ['Impacto validado', items.filter(x => x.va).length]];
}
function itemsFlujo(m0, m1, mensual) {
  const ps = PROY.filter(cuentaProy).map(p => { const xs = A.filter(a => a.p === p.id); return { k: 'p', id: p.id, n: p.n, tipo: p.tipo, area: p.area, eq: p.eq, est: p.est, f: p.fsol, fin: p.comp, ej: p.est === 'Terminado' || xs.some(a => a.st !== 'Pendiente'), im: p.est === 'Terminado', va: !!(p.imp && p.imp.final) }; });
  const is = IND.filter(cuentaAct).map(a => ({ k: 'i', id: a.id, n: a.t, tipo: 'Actividad individual', area: a.area, r: a.r, est: a.st, f: a.fsol, fin: a.f, ej: a.st !== 'Pendiente', im: a.st === 'Terminado', va: false }));
  const all = [...ps, ...is].filter(x => x.f <= m1);
  return mensual ? all.filter(x => x.f >= m0 && x.fin <= m1) : all;
}
function donut(segs, total) {
  const R = 54, C = 2 * Math.PI * R; let off = 0;
  return `<svg viewBox="0 0 140 140" class="donut" role="img" aria-label="Distribución de proyectos activos">${segs.filter(s => s.v).map(s => { const len = s.v / total * C, el = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${s.c}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"><title>${s.n}: ${s.v}</title></circle>`; off += len; return el; }).join('') || `<circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--card-2)" stroke-width="22"/>`}
    <text x="70" y="66" text-anchor="middle" class="dn-b">${total}</text><text x="70" y="84" text-anchor="middle" class="dn-s">activos</text></svg>`;
}
function renderDash() {
  const D = calcDash(), actual = FD.mo === 0, mesTxt = `${MES[+D.m0.slice(5, 7) - 1].replace(/^./, c => c.toUpperCase())} ${D.m0.slice(0, 4)}`;
  const IC = {
    k1: '<path d="M8 3v3M16 3v3M4 9h16"/><rect x="4" y="5" width="16" height="16" rx="3"/><path d="M9 15l2 2 4-4"/>',
    k2: '<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/><path d="M8 12h2l1-2 2 4 1-2h2"/>',
    k3: '<path d="M14 4l6 6-9 9H5v-6z"/><path d="M12 6l6 6"/>',
    k4: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    s1: '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>', s2: '<path d="M9 11l2 2 4-4"/><rect x="4" y="4" width="16" height="16" rx="3"/>',
    s3: '<circle cx="12" cy="12" r="8"/><path d="M10 9l5 3-5 3z"/>', s4: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.9.7 1.5 1.7 1.5 2.8V17h4v-.3c0-1.1.6-2.1 1.5-2.8A6 6 0 0 0 12 3z"/>',
    s5: '<path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.5 2.5V9h5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.3 20H7"/>'
  };
  const svgI = p => `<svg viewBox="0 0 24 24">${p}</svg>`;
  const kt = (n, t, v, meta, det, sin) => { const tg = sin ? ['Sin datos', 'na'] : metaTag(v, meta); return `<div class="dz-k ${tg[1]}" data-kd="k${n}" role="button" tabindex="0" title="${esc(det)} · clic para ver el detalle"><div class="dz-kh"><span class="dz-ki">${svgI(IC['k' + n])}</span><b>${t}</b></div><div class="dz-kv">${sin ? '—' : v + '%'}</div><div class="dz-km">Meta mensual ${meta}%</div><span class="dz-tag ${tg[1]}">${tg[1] === 'up' ? '▲ ' : tg[1] === 'down' ? '▼ ' : tg[1] === 'on' ? '● ' : ''}${tg[0]}</span></div>`; };
  const IM = itemsFlujo(D.m0, D.m1, true), IA = itemsFlujo(D.m0, D.m1, false), fm = flujo(IM), fa = flujo(IA);
  const chev = (arr, m) => `<div class="dz-chev">${arr.map(([n, v], i) => `<div class="dz-c c${i}" data-fl="${m}${i}" role="button" tabindex="0" title="${n}: ${v} · clic para ver el detalle"><b>${v}</b></div>`).join('')}</div>`;
  const pAct = PROY.filter(p => p.est === 'Activo' && cuentaProy(p)), pT = pAct.filter(p => p.comp >= D.R).length, pV = pAct.length - pT;
  const fun = [pAct.length + D.k2.activos, pT + D.k2.tiempo, pV + D.k2.venc];
  const desg = PROY.filter(p => p.est === 'Activo').map(p => { const xs = A.filter(a => a.p === p.id), t = xs.filter(a => a.st === 'Terminado').length; return { p, n: xs.length, t, v: pct(t, xs.length) }; }).sort((a, b) => a.p.comp.localeCompare(b.p.comp));
  const dist = TIPOS5.map(t => t === 'Actividades individuales' ? { n: t, c: TCOL[t], v: IND.filter(a => a.st !== 'Terminado' && cuentaAct(a)).length } : { n: t, c: TCOL[t], v: pAct.filter(p => p.tipo === t).length });
  const totD = dist.reduce((s, x) => s + x.v, 0);
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Dashboard</h1><span class="date">${mesTxt}${actual ? ` · corte al ${fs(HOY)}` : ' · cierre de mes'}</span>
      <div class="acts">
        <div class="wk"><button class="ib" id="dp" aria-label="Mes anterior">‹</button><button class="pill ${actual ? 'on' : ''}" id="dt">Este mes</button><button class="ib" id="dn" aria-label="Mes siguiente" ${actual ? 'disabled' : ''}>›</button></div>
        <button class="btn" id="djunta"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>Resumen para junta semanal</button>
        <button class="btn dark" id="drep"><svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/></svg>Enviar reporte por correo</button></div></div>
    <section class="dz">
      <div class="dz-head"><span class="dz-logo"><img src="${LOGO}" alt="" width="42" height="42"></span><div><h2>Innovación &amp; Disrupción</h2><small>${mesTxt} · ${actual ? `actualizado al ${fs(HOY)}` : 'cierre del mes'}</small></div></div>
      <div class="dz-r1">
        <div class="dz-p"><span class="dz-pt">General</span><div class="dz-kg">
          ${kt(1, 'Cumplimiento en fecha', D.k1.v, META.k1, `${D.k1.a} de ${D.k1.b} actividades a tiempo`, !D.k1.b)}${kt(2, 'Salud del portafolio', D.k2.v, META.k2, `${D.k2.tiempo} en tiempo y ${D.k2.venc} vencidas`, !D.k2.activos)}
          ${kt(3, 'Tasa de implementación', D.k3.v, META.k3, `${D.k3.a} de ${D.k3.b} proyectos terminados en el mes ya en implementación`, !D.k3.b)}${kt(4, 'Impacto validado', D.k4.v, META.k4, `${D.k4.a} de ${D.k4.b} proyectos terminados en el mes con impacto validado`, !D.k4.b)}</div></div>
        <div class="dz-p"><span class="dz-pt">Flujo general acumulado</span>${chev(fa, 'a')}<span class="dz-pt" style="margin-top:12px">Flujo general mensual</span>${chev(fm, 'm')}
          <div class="dz-stg">${fa.map(([n], i) => `<div data-fl="a${i}" role="button" tabindex="0"><span class="dz-si c${i}">${svgI(IC['s' + (i + 1)])}</span><b><span class="lg">${n}</span><span class="shn">${['Solicitudes', 'Aprobados', 'Ejecución', 'Implementados', 'Validados'][i]}</span></b></div>`).join('')}</div></div>
      </div>
      <div class="dz-r2">
        <div class="dz-p"><div class="dz-ph"><span class="dz-pt">Salud del portafolio</span><span class="dz-sub">Proyectos y actividades</span></div>
          <div class="dz-fun">${[['Activos', fun[0], 'f0'], ['En tiempo', fun[1], 'f1'], ['Vencidos', fun[2], 'f2']].map(([n, v, c]) => `<div class="dz-fr" data-sp="${c.slice(1)}" role="button" tabindex="0"><div class="dz-fz ${c}"><span>${n}</span></div><b class="dz-fn ${c}">${v}</b><em>${pct(v, fun[0])}%</em></div>`).join('')}</div>
          <p class="dz-note">Salud combinada: <b>${pct(fun[1], fun[0])}%</b> en tiempo. El KPI 2 se calcula solo con actividades (<b>${D.k2.v}%</b>).</p></div>
        <div class="dz-p"><span class="dz-pt">Distribución del portafolio</span><div class="dz-dist">${donut(dist, totD).replace('activos</text>', 'activos</text>')}
          <div class="dz-dl">${dist.map(x => `<div data-ds="${esc(x.n)}" role="button" tabindex="0"><i style="background:${x.c}"></i><span>${x.n}</span><b>${x.v}</b><em>${pct(x.v, totD)}%</em></div>`).join('')}</div></div></div>
      </div>
      <div class="dz-p"><div class="dz-ph"><span class="dz-pt">Desglose de proyectos</span><span class="dz-sub">${desg.length} proyecto(s) activos</span></div>
        <div class="dz-tw"><table class="dz-tab"><thead><tr><th class="c">No.</th><th>Proyecto</th><th class="c">Actividades</th><th class="c">Terminadas</th><th>Avance</th></tr></thead><tbody>
        ${desg.map((d, i) => `<tr data-pj="${d.p.id}"><td class="c">${i + 1}</td><td><span class="dz-pn"><i style="background:${d.p.c}"></i>${esc(d.p.n)}</span></td><td class="c"><b>${d.n}</b></td><td class="c"><b>${d.t}</b></td><td><div class="dz-av"><div class="dz-bar"><i style="width:${Math.max(d.v, 2)}%;background:${d.p.c}"></i></div><b>${d.v}%</b></div></td></tr>`).join('') || '<tr><td colspan="5" class="c">Sin proyectos activos.</td></tr>'}</tbody></table></div></div>
    </section>
    <p class="note">Da clic en cada KPI, etapa del flujo, nivel de salud o tipo de la distribución para ver cómo se calcula y qué se está contando. La administradora maestra y los proyectos en Standby no impactan los KPIs, el flujo, la salud ni la distribución del portafolio. Lo que no tiene fecha de entrega dentro del mes pasa al flujo acumulado al cerrar el mes.</p>`;
  const g = x => document.getElementById(x);
  (g('as') || {}).onchange = e => { S.yo = e.target.value; render(); };
  g('dp').onclick = () => { FD.mo--; render(); }; g('dt').onclick = () => { FD.mo = 0; render(); }; g('dn').onclick = () => { if (FD.mo < 0) { FD.mo++; render(); } };
  g('djunta').onclick = () => junta(D);
  g('drep').onclick = () => { openSheet(`<div class="sh-h"><h2>Enviar reporte por correo</h2>${X}</div><p class="sub">Reporte de indicadores de ${mesTxt}${actual ? ` con corte al ${fs(HOY)}` : ''}: el correo con el dashboard y el Excel de avance de indicadores adjunto.</p>
      <div class="f full" style="margin-top:10px"><span style="font-size:12px;font-weight:600;color:var(--ink-2)">Enviar a</span><div class="opts" id="rto" style="margin-top:6px">${Object.entries(EQ()).filter(([, x]) => x.admin).map(([k, x]) => `<button type="button" class="opt on" data-k="${k}">${x.n} · ${x.rol}</button>`).join('')}</div></div>
      <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="rok">Enviar</button></div>`);
    document.querySelectorAll('#rto .opt').forEach(b => b.onclick = () => b.classList.toggle('on'));
    document.getElementById('rok').onclick = async () => { const ids = [...document.querySelectorAll('#rto .opt.on')].map(b => b.dataset.k); if (!ids.length) { toast('Elige al menos un destinatario.'); return; }
      const bt = document.getElementById('rok'); bt.disabled = true; bt.textContent = 'Enviando…';
      const kx = (k, det, sin, a, b) => ({ v: D[k].v, det, sin, a, b });
      const Y = +D.m0.slice(0, 4), mesIdx = +D.m0.slice(5, 7) - 1, hoyIdx = +HOY.slice(5, 7) - 1, hoyY = +HOY.slice(0, 4), moG = FD.mo;
      const serie = { meses: Array.from({ length: 12 }, (_, i) => `${Y}-${String(i + 1).padStart(2, '0')}`), k1: [], k2: [], k3: [], k4: [], actualIdx: mesIdx };
      for (let i = 0; i < 12; i++) { const futuro = Y > hoyY || (Y === hoyY && i > hoyIdx); if (futuro) { ['k1', 'k2', 'k3', 'k4'].forEach(k => serie[k].push(null)); continue; }
        FD.mo = (Y - hoyY) * 12 + (i - hoyIdx); const X = calcDash();
        serie.k1.push(X.k1.b ? X.k1.v / 100 : null); serie.k2.push(i === mesIdx && X.k2.activos ? X.k2.v / 100 : null); serie.k3.push(X.k3.b ? X.k3.v / 100 : null); serie.k4.push(X.k4.b ? X.k4.v / 100 : null); }
      FD.mo = moG;
      const payload = { destinatarios: ids, mes: mesTxt, actual, anio: Y, corteLargo: `${+HOY.slice(8)} de ${MES[hoyIdx]}`, metas: META, serie,
        k: { k1: kx('k1', `${D.k1.a} de ${D.k1.b} actividades a tiempo`, !D.k1.b, D.k1.a, D.k1.b), k2: kx('k2', `${D.k2.tiempo} en tiempo · ${D.k2.venc} vencidas`, !D.k2.activos, D.k2.tiempo, D.k2.activos),
          k3: kx('k3', `${D.k3.a} de ${D.k3.b} proyectos en implementación`, !D.k3.b, D.k3.a, D.k3.b), k4: kx('k4', `${D.k4.a} de ${D.k4.b} proyectos validados`, !D.k4.b, D.k4.a, D.k4.b) },
        fa: fa.map(x => x[1]), fm: fm.map(x => x[1]), fun, dist: dist.map(x => ({ n: x.n, c: x.c, v: x.v })),
        desg: desg.map(d => ({ n: d.p.n, c: d.p.c, act: d.n, ter: d.t, av: d.v })) };
      try { await DB.funcion('indicadores', payload); closeSheet(); toast('Reporte de indicadores enviado con el Excel adjunto.'); } catch (e) { bt.disabled = false; bt.textContent = 'Enviar'; toast(e.message); } }; };
  document.querySelectorAll('.dz-tab [data-pj]').forEach(r => r.onclick = () => proyecto(r.dataset.pj));
  const clic = (sel, fn) => document.querySelectorAll(sel).forEach(el => { el.onclick = () => fn(el); el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(el); } }; });
  clic('[data-fl]', el => detalleFlujo(el.dataset.fl, IA, IM, D, mesTxt)); clic('[data-sp]', el => detalleSalud(+el.dataset.sp, pAct, D, mesTxt)); clic('[data-ds]', el => detalleDist(el.dataset.ds, pAct, mesTxt));
  document.querySelectorAll('.dz-k[data-kd]').forEach(el => { el.onclick = () => detalleKPI(el.dataset.kd, D, mesTxt); el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); detalleKPI(el.dataset.kd, D, mesTxt); } }; });
}
function junta(D) {
  const ws = lunes(HOY), we = add(ws, 6), acts = D.acts;
  const venc = acts.filter(a => a.st !== 'Terminado' && a.f < HOY), sem = acts.filter(a => a.f >= ws && a.f <= we), hechas = sem.filter(a => a.st === 'Terminado');
  const ajs = A.flatMap(a => (a.aj || []).filter(j => j.f >= ws && j.f <= we).map(j => ({ a, j }))), porVal = PROY.filter(p => p.est === 'Terminado' && !(p.imp && p.imp.final));
  const innS = INN.filter(n => n.sem === ws), iniT = INI.filter(i => i.t === trim(HOY));
  const tag = (v, m) => `<span class="mtag ${metaTag(v, m)[1]}">${v}% · ${metaTag(v, m)[0].toLowerCase()}</span>`;
  openSheet(`<div class="sh-h"><h2>Resumen para la junta semanal</h2>${X}</div><p class="sub">Semana del ${fs(ws)} al ${fs(we)} · listo para revisar con Dirección</p>
    <div class="jn"><section><h3>1. KPIs del mes</h3><ul><li>Cumplimiento en fecha: ${tag(D.k1.v, META.k1)}</li><li>Salud del portafolio: ${tag(D.k2.v, META.k2)}</li><li>Tasa de implementación: ${tag(D.k3.v, META.k3)}</li><li>Impacto validado: ${tag(D.k4.v, META.k4)}</li></ul></section>
      <section><h3>2. Avance de la semana</h3><ul><li>${hechas.length} de ${sem.length} actividades programadas terminadas.</li><li>${ajs.length} ajuste(s) solicitados en la semana.</li><li>${venc.length} actividad(es) vencidas por atender.</li></ul></section>
      <section><h3>3. Vencidas por atender</h3>${venc.length ? `<ul>${venc.slice(0, 8).map(a => `<li><b>${esc(a.t)}</b> · ${esc(PERS[a.r].n)} · venció ${fs(a.f)}</li>`).join('')}</ul>` : '<p class="sub">Sin vencidas.</p>'}</section>
      <section><h3>4. Impacto por validar</h3>${porVal.length ? `<ul>${porVal.map(p => `<li><b>${esc(p.n)}</b> · ${esc(p.area)} · terminado el ${fs(p.fter)}</li>`).join('')}</ul>` : '<p class="sub">Todo validado.</p>'}</section>
      <section><h3>5. Innovación de la semana</h3>${innS.length ? `<ul>${innS.map(n => `<li><b>${esc(PERS[n.r].n)}:</b> ${esc(n.n)} (${esc(n.est.toLowerCase())})</li>`).join('')}</ul>` : '<p class="sub">Sin propuestas registradas.</p>'}</section>
      <section><h3>6. Iniciativas del trimestre</h3>${iniT.length ? `<ul>${iniT.map(i => `<li><b>${esc(i.n)}:</b> ${avIni(i)}% de avance</li>`).join('')}</ul>` : '<p class="sub">Sin iniciativas definidas.</p>'}</section></div>
    <div class="sh-f"><button class="btn" data-close>Cerrar</button><button class="btn" onclick="window.print()">Imprimir</button><button class="btn dark" id="jsend">Enviarme por correo</button></div>`, true);
  document.getElementById('jsend').onclick = () => toast('En el sitio real te llegará este resumen por correo, listo para reenviar.');
}


/* =====================================================================
   ACTIVIDADES INDIVIDUALES (todo el equipo)
   ===================================================================== */
const MEDIOS_E = ['Correo', 'Drive', 'Plataforma', 'Mensaje', 'En persona'];
const FIx = { tab: 'Abiertas', area: '', resp: '', sup: '', todo: false };
const dtTxt = s => s ? `${fs(s.slice(0, 10))} · ${s.slice(11, 16)}` : '—';
const nowDT = () => { const d = new Date(); return `${HOY}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const indVenc = a => a.st !== 'Terminado' && !['Necesita revisión'].includes(a.st) && a.fH < nowDT();
const ICOL = { 'Pendiente': '#8FA192', 'En progreso': '#D99A12', 'Necesita revisión': '#3C74D6', 'Requiere ajustes': '#E86A17', 'Terminado': '#2E9E62' };
const stChip = st => `<span class="ichip" style="--c:${ICOL[st]}">${st}</span>`;
// Completar los datos de ejemplo con los campos de registro

function renderInd() {
  const yo = PERS[S.yo], todos = yo.admin && FIx.todo;
  const base = IND.filter(a => todos || a.r === S.yo || a.aut === S.yo);
  const porAut = IND.filter(a => a.aut === S.yo && a.st === 'Necesita revisión');
  const mes0 = HOY.slice(0, 8) + '01', mias = IND.filter(a => todos || a.r === S.yo);
  const termMes = mias.filter(a => a.st === 'Terminado' && a.fdone >= mes0), aTiempo = termMes.filter(a => (a.doneH || a.fdone) <= a.fH);
  const list = base.filter(a => (FIx.tab === 'Abiertas' ? a.st !== 'Terminado' : a.st === 'Terminado') && (!FIx.area || a.area === FIx.area) && (!FIx.resp || a.r === FIx.resp) && (!FIx.sup || (FIx.sup === 'si') === a.sup))
    .sort((a, b) => FIx.tab === 'Abiertas' ? a.fH.localeCompare(b.fH) : (b.doneH || '').localeCompare(a.doneH || ''));
  const kpi = (l, v, s, c) => `<div class="kpi"><div class="l">${l}</div><b style="${c ? `color:${c}` : ''}">${v}</b><em>${s}</em></div>`;
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Actividades individuales</h1><span class="date">Solicitudes que requieren una sola acción</span>
      <div class="acts">
        <button class="btn dark" id="xnew"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nueva actividad</button></div></div>
    <section class="band"><div><small>${todos ? 'Todo el equipo' : 'Tus actividades'}</small><h2>${todos ? 'Solicitudes de las áreas al equipo' : 'Lo que te pidieron las áreas'}</h2>${yo.admin ? `<div class="seg" id="xscope" style="margin-top:10px"><button data-v="0" class="${FIx.todo ? '' : 'on'}">Mis actividades</button><button data-v="1" class="${FIx.todo ? 'on' : ''}">Todo el equipo</button></div>` : ''}</div>
      <div class="kp" style="grid-template-columns:repeat(4,1fr)">${kpi('Abiertas', mias.filter(a => a.st !== 'Terminado').length, `${mias.filter(indVenc).length} vencida(s)`, mias.filter(indVenc).length ? 'var(--bad)' : '')}${kpi('Por autorizar', porAut.length, 'te toca revisar', porAut.length ? 'var(--info)' : '')}${kpi('Terminadas en el mes', termMes.length, 'entregadas')}${kpi('A tiempo', `${termMes.length ? Math.round(aTiempo.length / termMes.length * 100) : 0}%`, 'de las terminadas en el mes')}</div></section>
    ${porAut.length ? `<section class="card authz"><div class="ch"><h3>Por autorizar</h3><span class="badge r" style="background:color-mix(in srgb,var(--info) 14%,transparent);color:var(--info)">${porAut.length}</span></div><div class="rows">${porAut.map(a => `<div class="rw xrow" data-x="${a.id}"><span class="okc pen">!</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m"><b>${esc(PERS[a.r].n)}</b> la entregó el ${dtTxt(a.doneH)} · ${esc(a.area)}</div></div><span class="btn sm">Revisar</span></div>`).join('')}</div></section>` : ''}
    <div class="tools"><div class="seg" id="xtab">${['Abiertas', 'Terminadas'].map(t => `<button data-t="${t}" class="${FIx.tab === t ? 'on' : ''}">${t} · ${base.filter(a => t === 'Abiertas' ? a.st !== 'Terminado' : a.st === 'Terminado').length}</button>`).join('')}</div>
      <select class="fsel" id="xarea"><option value="">Área: todas</option>${AREAS.map(x => `<option ${FIx.area === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
      ${todos ? `<select class="fsel" id="xresp"><option value="">Responsable: todos</option>${Object.entries(EQ()).map(([k, p]) => `<option value="${k}" ${FIx.resp === k ? 'selected' : ''}>${p.n}</option>`).join('')}</select>` : ''}
      <select class="fsel" id="xsup"><option value="">Supervisión: todas</option><option value="si" ${FIx.sup === 'si' ? 'selected' : ''}>Con supervisión</option><option value="no" ${FIx.sup === 'no' ? 'selected' : ''}>Sin supervisión</option></select></div>
    ${list.length ? `<div class="xlist">${list.map(a => { const v = indVenc(a); return `<button class="xcard ${v ? 'late' : ''} ${a.st === 'Requiere ajustes' ? 'adj' : ''}" data-x="${a.id}"><div class="xc-l">${av(a.r, 34)}</div>
        <div class="xc-m"><div class="xc-t">${esc(a.t)}</div><div class="xc-s"><span class="xarea">${esc(a.area)}</span><span>Solicita: <b>${esc(a.sol)}</b></span><span>${a.sup ? `Autoriza: <b>${esc(PERS[a.aut].n)}</b>` : 'Sin supervisión'}</span>${a.aj.length ? `<span class="kn">${a.aj.length} ajuste(s)</span>` : ''}</div></div>
        <div class="xc-d"><small>Pedida</small><b>${dtTxt(a.fsolH)}</b></div><div class="xc-d"><small>${a.st === 'Terminado' ? 'Terminada' : 'Entrega'}</small><b class="${v ? 'latet' : ''}">${a.st === 'Terminado' ? dtTxt(a.doneH) : dtTxt(a.fH)}</b></div>
        <div class="xc-st">${stChip(a.st)}${v ? '<small class="latet">Vencida</small>' : a.st === 'Terminado' && a.doneH > a.fH ? '<small class="latet">Entregada tarde</small>' : ''}</div></button>`; }).join('')}</div>`
      : `<div class="empty">${FIx.tab === 'Abiertas' ? 'No hay actividades abiertas. Registra una con "Nueva actividad".' : 'Aún no hay actividades terminadas.'}</div>`}`;
  const g = x => document.getElementById(x);
  (g('as') || {}).onchange = e => { S.yo = e.target.value; FIx.resp = ''; render(); };
  g('xnew').onclick = () => indForm();
  if (g('xscope')) document.querySelectorAll('#xscope button').forEach(b => b.onclick = () => { FIx.todo = b.dataset.v === '1'; render(); });
  document.querySelectorAll('#xtab button').forEach(b => b.onclick = () => { FIx.tab = b.dataset.t; render(); });
  g('xarea').onchange = e => { FIx.area = e.target.value; render(); }; g('xsup').onchange = e => { FIx.sup = e.target.value; render(); };
  if (g('xresp')) g('xresp').onchange = e => { FIx.resp = e.target.value; render(); };
  document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => indDetalle(b.dataset.x));
}

function indForm(a) {
  const yo = PERS[S.yo], e = a ? { ...a } : { t: '', area: AREAS[0], sol: '', r: S.yo, sup: false, aut: Object.keys(EQ()).find(k => k !== S.yo && PERS[k].admin && !PERS[k].off) || Object.keys(EQ()).find(k => k !== S.yo) || null, fsolH: nowDT(), fH: add(HOY, 1) + 'T17:00', notas: '' };
  const draw = () => {
    openSheet(`<div class="sh-h"><h2>${a ? 'Editar actividad individual' : 'Nueva actividad individual'}</h2>${X}</div><p class="sub">Para solicitudes de un área que requieren una sola acción, sin abrir un proyecto.</p>
      <div class="fg"><label class="f full"><span>Nombre de la actividad</span><input class="in" id="x1" value="${esc(e.t)}" placeholder="Ej. Revisión de presentación comercial Q4"></label>
        <label class="f"><span>Área que solicita</span><select class="in" id="x2">${AREAS.map(x => `<option ${e.area === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label class="f"><span>¿Quién solicita?</span><input class="in" id="x3" value="${esc(e.sol)}" placeholder="Nombre y puesto"></label>
        <label class="f"><span>Responsable</span><select class="in" id="x4" ${yo.admin ? '' : 'disabled'}>${Object.entries(EQ()).map(([k, p]) => `<option value="${k}" ${e.r === k ? 'selected' : ''}>${p.n}</option>`).join('')}</select></label>
        <div class="f"><span>¿Requiere supervisión?</span><div class="opts" id="x5"><button type="button" class="opt ${e.sup ? 'on' : ''}" data-v="1">Sí</button><button type="button" class="opt ${e.sup ? '' : 'on'}" data-v="0">No</button></div></div>
        ${e.sup ? `<label class="f full"><span>¿Quién autoriza?</span><select class="in" id="x6">${Object.entries(EQ()).filter(([k]) => k !== e.r).map(([k, p]) => `<option value="${k}" ${e.aut === k ? 'selected' : ''}>${p.n} · ${p.rol}</option>`).join('')}</select></label>` : ''}
        <label class="f"><span>Fecha y hora en que se pide</span><input class="in" type="datetime-local" id="x7" value="${e.fsolH}"></label>
        <label class="f"><span>Fecha y hora de entrega</span><input class="in" type="datetime-local" id="x8" value="${e.fH}"></label>
        <label class="f full"><span>Comentarios</span><textarea class="in" id="x9" rows="2" placeholder="Contexto de la solicitud">${esc(e.notas)}</textarea></label></div>
      <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="xok">${a ? 'Guardar' : 'Registrar actividad'}</button></div>`);
    const g = x => document.getElementById(x);
    const sync = () => { e.t = g('x1').value; e.area = g('x2').value; e.sol = g('x3').value; e.r = g('x4').value; if (g('x6')) e.aut = g('x6').value; e.fsolH = g('x7').value; e.fH = g('x8').value; e.notas = g('x9').value; };
    document.querySelectorAll('#x5 .opt').forEach(b => b.onclick = () => { sync(); e.sup = b.dataset.v === '1'; if (e.sup && (!e.aut || e.aut === e.r)) e.aut = Object.keys(EQ()).find(k => k !== e.r && PERS[k].admin) || Object.keys(EQ()).find(k => k !== e.r); draw(); });
    g('x4').onchange = () => { sync(); if (e.aut === e.r) e.aut = Object.keys(EQ()).find(k => k !== e.r); draw(); };
    g('xok').onclick = () => { sync();
      if (!e.t.trim() || !e.sol.trim()) { toast('Escribe la actividad y quién la solicita.'); return; }
      if (!e.fsolH || !e.fH) { toast('Captura la fecha y hora en que se pide y la de entrega.'); return; }
      if (e.fH < e.fsolH) { toast('La entrega no puede ser anterior a la solicitud.'); return; }
      const row = { t: e.t.trim(), area: e.area, sol: e.sol.trim(), r: e.r, sup: e.sup, aut: e.sup ? e.aut : null, fsolH: e.fsolH, fH: e.fH, fsol: e.fsolH.slice(0, 10), f: e.fH.slice(0, 10), notas: e.notas.trim() };
      let it = a; if (a) Object.assign(a, row); else { it = { id: uid(), st: 'Pendiente', aj: [], ...row }; IND.push(it); }
      guardar(() => DB.individual(it, !a));
      toast(a ? 'Actividad actualizada' : (it.r !== S.yo ? `Actividad registrada y asignada a ${PERS[it.r].n}` : 'Actividad registrada')); render(); indDetalle(it.id); };
  };
  draw();
}

function indDetalle(id) {
  const a = IND.find(x => x.id === id), yo = PERS[S.yo], esResp = a.r === S.yo, esAut = a.sup && a.aut === S.yo, u = a.aj[a.aj.length - 1];
  const puedeEntregar = esResp && ['Pendiente', 'En progreso', 'Requiere ajustes'].includes(a.st);
  let bloque = '';
  if (a.st === 'Necesita revisión' && esAut) bloque = `<section class="revbox"><h3>Autorización</h3><p class="sub">${esc(PERS[a.r].n)} entregó esta actividad el ${dtTxt(a.doneH)}. Revisa el entregable y decide.</p>
      <details class="drop" id="xad"><summary>Requiere ajustes</summary><label class="f full"><span>Ajustes necesarios</span><textarea class="in" id="xaj" rows="4"></textarea></label><div class="sh-f" style="margin-top:10px"><button class="btn warn" id="xdev">Devolver</button></div></details>
      <div class="sh-f"><button class="btn ok" id="xaut">Autorizar y terminar</button></div></section>`;
  else if (a.st === 'Necesita revisión') bloque = `<section class="revbox info"><h3>Por autorizar</h3><p class="sub">Esperando la autorización de ${esc(PERS[a.aut].n)}.</p></section>`;
  if (a.st === 'Requiere ajustes' && u) bloque = `<section class="revbox adj"><h3>Requiere ajustes · ajuste ${a.aj.length}</h3><blockquote><cite>${esc(PERS[u.sol].n)} el ${fs(u.f)}</cite>${esc(u.com)}</blockquote><p class="sub">Corrige y vuelve a registrar la entrega.</p></section>`;
  const entregaForm = puedeEntregar ? `<section class="dbox"><h3>Registrar entrega</h3><div class="fg">
      <label class="f full"><span>¿Qué se entregó?</span><input class="in" id="d1" value="${esc(a.ent || '')}" placeholder="Ej. Presentación corregida con 12 láminas"></label>
      <label class="f"><span>¿Cómo se entregó?</span><select class="in" id="d2">${MEDIOS_E.map(m => `<option ${a.medio === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      <label class="f"><span>Fecha y hora en que se termina</span><input class="in" type="datetime-local" id="d4" value="${nowDT()}"></label>
      <label class="f full"><span>¿Dónde está el entregable?</span><input class="in" id="d3" value="${esc(a.ubi || '')}" placeholder="Liga o ruta: Drive, correo enviado, plataforma"></label></div>
      <p class="sub">${a.sup ? `Al registrar la entrega, ${esc(PERS[a.aut].n)} recibirá la notificación para autorizarla.` : 'Al registrar la entrega, la actividad queda terminada.'}</p>
      <div class="sh-f"><button class="btn dark" id="dok">${a.sup ? 'Entregar para autorización' : 'Entregar y terminar'}</button></div></section>` : '';
  openSheet(`<div class="sh-h"><span class="chip dark" style="--c:#5E9A22">${esc(a.area)}</span>${stChip(a.st)}${a.aj.length ? `<span class="chip warn">${a.aj.length} ajuste(s)</span>` : ''}${X}</div>
    <h2 class="ptitle">${esc(a.t)}</h2>${bloque}
    <div class="dl"><div><small>Quién solicita</small><b>${esc(a.sol)}</b></div><div><small>Responsable</small><b>${esc(PERS[a.r].n)}</b></div><div><small>Supervisión</small><b>${a.sup ? `Sí · autoriza ${esc(PERS[a.aut].n)}` : 'No requiere'}</b></div>
      <div><small>Se pidió</small><b>${dtTxt(a.fsolH)}</b></div><div><small>Entrega comprometida</small><b class="${indVenc(a) ? 'latet' : ''}">${dtTxt(a.fH)}</b></div><div><small>Se terminó</small><b>${a.st === 'Terminado' ? dtTxt(a.doneH) : '—'}</b></div></div>
    ${a.notas ? `<p class="iobj"><b>Comentarios:</b> ${esc(a.notas)}</p>` : ''}
    ${a.ent ? `<section class="dbox done"><h3>Entrega</h3><div class="dl"><div><small>Qué se entregó</small><b>${esc(a.ent)}</b></div><div><small>Cómo se entregó</small><b>${esc(a.medio || '—')}</b></div><div><small>Dónde está el entregable</small><b>${esc(a.ubi || '—')}</b></div></div></section>` : ''}
    ${esResp && a.st === 'Pendiente' ? '<div class="sh-f" style="justify-content:flex-start"><button class="btn" id="dstart">Marcar en progreso</button></div>' : ''}
    ${entregaForm}
    ${a.aj.length ? `<h3 class="sh3">Historial de ajustes · ${a.aj.length}</h3><div class="hist">${a.aj.map((j, i) => `<div class="hi"><b>Ajuste ${i + 1} · ${esc(PERS[j.sol].n)}, ${fs(j.f)}</b><p>${esc(j.com)}</p></div>`).join('')}</div>` : ''}
    <div class="sh-f">${yo.admin && a.st !== 'Terminado' ? '<button class="btn" id="dedit">Editar</button>' : ''}<button class="btn" data-close>Cerrar</button></div>`, true);
  const g = x => document.getElementById(x);
  if (g('dstart')) g('dstart').onclick = () => { a.st = 'En progreso'; guardar(() => DB.estado('individuales', a.id, 'En progreso')); toast('Actividad en progreso'); render(); indDetalle(id); };
  if (g('dedit')) g('dedit').onclick = () => indForm(a);
  if (g('dok')) g('dok').onclick = () => { if (a.sup && a.aut && !confirm(`¿Ya terminaste "${a.t}"? Se enviará a ${PERS[a.aut] ? PERS[a.aut].n : 'quien autoriza'} para su autorización.`)) return; const ent = g('d1').value.trim(), ubi = g('d3').value.trim(), dH = g('d4').value;
    if (!ent || !ubi || !dH) { toast('Indica qué se entregó, dónde está y la fecha y hora en que se terminó.'); return; }
    Object.assign(a, { ent, medio: g('d2').value, ubi, doneH: dH });
    if (a.sup) { a.st = 'Necesita revisión'; toast(`Notificación enviada a ${PERS[a.aut].n}: "${a.t}" está lista para autorizar.`); }
    else { a.st = 'Terminado'; a.fdone = dH.slice(0, 10); toast(dH > a.fH ? 'Actividad terminada. Quedó registrada como entregada tarde.' : 'Actividad terminada a tiempo.'); }
    guardar(() => DB.entregaInd(a));
    render(); indDetalle(id); };
  if (g('xaut')) g('xaut').onclick = () => { a.st = 'Terminado'; guardar(() => DB.estado('individuales', a.id, 'Terminado')); a.fdone = (a.doneH || nowDT()).slice(0, 10); toast(`Autorizada. Notificación enviada a ${PERS[a.r].n}.`); render(); indDetalle(id); };
  if (g('xdev')) g('xdev').onclick = () => { const com = g('xaj').value.trim(); if (!com) { toast('Anota los ajustes antes de devolver.'); return; }
    const nj = { id: uid(), com, sol: S.yo, f: HOY }; a.aj.push(nj); a.st = 'Requiere ajustes';
    guardar(async () => { await DB.ajuste(nj, 'individual_id', a.id); await DB.estado('individuales', a.id, 'Requiere ajustes'); }); toast(`Notificación enviada a ${PERS[a.r].n}: la actividad regresó con ajustes.`); render(); indDetalle(id); };
}


/* =====================================================================
   REPORTE DE CIERRE DEL DÍA (lunes a viernes)
   ===================================================================== */
const esHabil = f => { const d = new Date(f + 'T12:00:00').getDay(); return d >= 1 && d <= 5; };
const horaAhora = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
// Historial de ejemplo: enviado por el integrante o enviado automáticamente a las 19:00
const REP = {};


const repDe = (k, f) => (REP[k] || {})[f];
function eventosDelDia(k, f) {
  const ev = [];
  A.filter(a => a.r === k).forEach(a => {
    if (a.st === 'Terminado' && a.fdone === f) ev.push(['ok', `Terminó "${a.t}"`, pj(a.p).n]);
    if (a.st === 'Necesita revisión' && a.f === f) ev.push(['rev', `Envió a revisión "${a.t}"`, pj(a.p).n]);
    (a.aj || []).forEach((j, n) => { if (j.ini && j.ini.slice(0, 10) === f) ev.push(['ini', `Inició el ajuste ${n + 1} de "${a.t}"`, pj(a.p).n]); if (j.fin && j.fin.slice(0, 10) === f) ev.push(['fin', `Entregó el ajuste ${n + 1} de "${a.t}"`, pj(a.p).n]); });
    if (a.st === 'En progreso' && a.f >= f && a.ini <= f) ev.push(['prog', `Avanzó en "${a.t}"`, pj(a.p).n]); });
  IND.filter(a => a.r === k && a.doneH && a.doneH.slice(0, 10) === f).forEach(a => ev.push(['ind', `Entregó la actividad individual "${a.t}"`, `${a.area} · ${a.medio || ''}`]));
  INN.filter(n => n.r === k).forEach(n => n.av.filter(x => x.f === f).forEach(x => ev.push(['inn', `Avance en innovación: ${n.n}`, x.t])));
  INI.forEach(i => i.acc.filter(x => x.r === k && x.fel === f).forEach(x => ev.push(['ini2', `Elaboró la acción "${x.a}"`, i.n])));
  return ev;
}
function pendientesManana(k) {
  const man = add(HOY, 1);
  return [...A.filter(a => a.r === k && a.st !== 'Terminado' && a.f <= man).map(a => ({ t: a.t, f: a.f, h: a.h, p: pj(a.p).n })), ...IND.filter(a => a.r === k && a.st !== 'Terminado' && a.f <= man).map(a => ({ t: a.t, f: a.f, h: a.fH.slice(11, 16), p: 'Actividad individual' }))].sort((a, b) => (a.f + a.h).localeCompare(b.f + b.h));
}
const EVI = { ok: ['✓', '#2E9E62'], rev: ['⟳', '#3C74D6'], ini: ['▶', '#E86A17'], fin: ['■', '#3C74D6'], prog: ['●', '#D99A12'], ind: ['✓', '#5E9A22'], inn: ['★', '#C9962B'], ini2: ['◎', '#3C74D6'] };
function cierreDia() {
  const k = S.yo;
  if (!esHabil(HOY)) return;
  const ya = repDe(k, HOY);
  if (ya) { toast(`Ya enviaste tu reporte de hoy a las ${ya.h}.`); return; }
  const ev = eventosDelDia(k, HOY), pend = pendientesManana(k), horas = horasDia(k, HOY);
  const dest = Object.values(PERS).filter(p => p.admin && !p.off).map(p => p.n.split(' ')[0]).join(' y ') || 'las administradoras';
  openSheet(`<div class="sh-h"><span class="medal sm" style="background:linear-gradient(135deg,#8DC63F,#2A6243)"><svg viewBox="0 0 24 24" style="fill:none;stroke:#fff;stroke-width:2"><path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/></svg></span><h2>Reporte de cierre del día</h2>${X}</div>
    <p class="sub">${DIA[new Date().getDay()].replace(/^./, c => c.toUpperCase())} ${fs(HOY)} · se enviará a ${esc(dest)}. Al enviarlo, tu día queda cerrado y solo se puede enviar un reporte por día.</p>
    <div class="dl"><div><small>Actividades registradas hoy</small><b>${ev.length}</b></div><div><small>Tiempo en plataforma hoy</small><b>${hfmt(horas)}</b></div><div><small>Pendientes para mañana</small><b>${pend.length}</b></div></div>
    <h3 class="sh3">Lo que realizaste hoy</h3>${ev.length ? `<div class="tlx">${ev.map(([t, x, d]) => `<div class="tx"><span class="tx-i" style="background:${EVI[t][1]}">${EVI[t][0]}</span><div><b>${esc(x)}</b>${d ? `<p>${esc(d)}</p>` : ''}</div><small></small></div>`).join('')}</div>` : '<div class="empty">La plataforma no registró movimientos hoy. Describe en los comentarios lo que realizaste.</div>'}
    <h3 class="sh3">Pendiente para mañana</h3>${pend.length ? `<div class="rows">${pend.map(a => `<div class="rw"><span class="okc pen">–</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m"><b>${a.f < HOY ? `Vencida ${fs(a.f)}` : a.f === HOY ? 'Hoy' : 'Mañana'} · ${a.h}</b> · ${esc(a.p)}</div></div></div>`).join('')}</div>` : '<div class="empty">Sin pendientes para mañana.</div>'}
    <div class="fg" style="margin-top:12px"><label class="f full"><span>Comentarios del día (opcional)</span><textarea class="in" id="rc1" rows="3" placeholder="Lo que quieras destacar de tu día, avances que no quedan en la plataforma"></textarea></label>
      <label class="f full"><span>¿Necesitas apoyo o tienes algún bloqueo? (opcional)</span><textarea class="in" id="rc2" rows="2"></textarea></label></div>
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="rsend"><svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/></svg>Enviar reporte y terminar mi día</button></div>`, true);
  document.getElementById('rsend').onclick = async () => {
    const b = document.getElementById('rsend'); b.disabled = true; b.textContent = 'Enviando…';
    const com = document.getElementById('rc1').value.trim(), bloq = document.getElementById('rc2').value.trim();
    try {
      const r = await DB.funcion('cierre', { comentarios: com, bloqueos: bloq, eventos: ev.map(([t, x, d]) => ({ tipo: t, texto: x, detalle: d })),
        pendientes: pend.map(a => ({ t: a.t, p: a.p, cuando: `${a.f < HOY ? `Vencida ${fs(a.f)}` : a.f === HOY ? 'Hoy' : 'Mañana'} · ${a.h}`, vencida: a.f < HOY })) });
      REP[k] = REP[k] || {}; REP[k][HOY] = { auto: false, h: r.hora || horaAhora(), com, bloq };
      closeSheet(); toast(r.enviado ? `Reporte enviado a ${dest}. ¡Buen cierre de día!` : 'Reporte registrado. El correo no se pudo enviar; quedó guardado en la plataforma.'); render();
    } catch (e) { b.disabled = false; b.textContent = 'Enviar reporte y terminar mi día'; toast(e.message); }
  };
}
function repChip(k, f) {
  const r = repDe(k, f);
  if (!esHabil(f) || (PERS[k] && PERS[k].desde && f < PERS[k].desde)) return '<span class="rchip na">No aplica</span>';
  if (r && !r.auto) return `<span class="rchip ok">Enviado ${r.h}</span>`;
  if (r && r.auto) return `<span class="rchip bad">No lo envió · automático ${CFG.horaRep}</span>`;
  if (f < HOY) return '<span class="rchip bad">No lo envió</span>';
  return horaAhora() >= CFG.horaRep ? `<span class="rchip bad">No lo envió · automático ${CFG.horaRep}</span>` : '<span class="rchip pen">Pendiente</span>';
}
function repSemana(k, ws) {
  const dias = Array.from({ length: 5 }, (_, i) => add(ws, i)).filter(f => f <= HOY && !(PERS[k] && PERS[k].desde && f < PERS[k].desde));
  return { dias, env: dias.filter(f => repDe(k, f) && !repDe(k, f).auto).length, auto: dias.filter(f => (repDe(k, f) && repDe(k, f).auto) || (f < HOY && !repDe(k, f))).length };
}


/* =====================================================================
   NOTIFICACIONES: globos por pestaña y campana
   ===================================================================== */
const NAVMAP = { rev: 'navRev', ini: 'navIni', dash: 'navDash', proy: 'navProy', inn: 'navInn', iniv: 'navIniv', prog: 'navProg', imp: 'navImp', ind: 'navInd', eq: 'navEq' };
const SECN = { rev: 'Por revisar', proy: 'Proyectos', ind: 'Actividades individuales', inn: 'Innovación', iniv: 'Iniciativas', imp: 'Impacto validado', prog: 'Programas', eq: 'Equipo' };
function pendientesDe(k) {
  const yo = PERS[k], out = [], add2 = (view, tipo, txt, det, go, urg) => out.push({ view, tipo, txt, det, go, urg: !!urg });
  if (yo.ext) { porRevisarDe(k).forEach(({ a, p }) => add2('rev', 'rev', `Revisar entregable: ${a.t}`, `${p.n} · enviado el ${fs(a.ext.fenv)}`, () => acRevisar(a.id), true));
    retroPend(k).forEach(p => add2('proy', 'val', `Proyecto terminado: ${p.n}`, 'Cuéntanos si sirvió', () => acRetro(p.id))); return out; }
  // Actividades de proyecto
  A.filter(a => a.r === k).forEach(a => {
    if (a.st === 'Requiere ajustes') add2('proy', 'aj', `Atender ajustes: ${a.t}`, pj(a.p).n, () => { S.view = 'proy'; render(); actividad(a.id); }, true);
    else if (vencida(a)) add2('proy', 'venc', `Vencida: ${a.t}`, `${pj(a.p).n} · venció ${fs(a.f)}`, () => { S.view = 'proy'; render(); actividad(a.id); }, true);
    else if (a.st !== 'Terminado' && a.st !== 'Necesita revisión' && a.f === HOY) add2('proy', 'hoy', `Entrega hoy ${a.h}: ${a.t}`, pj(a.p).n, () => { S.view = 'proy'; render(); actividad(a.id); }); });
  A.filter(a => a.sup === k && a.st === 'Necesita revisión').forEach(a => add2('proy', 'rev', `Revisar: ${a.t}`, `${PERS[a.r].n} · ${pj(a.p).n}`, () => { S.view = 'proy'; render(); actividad(a.id); }, true));
  // Actividades individuales
  IND.filter(a => a.r === k).forEach(a => {
    if (a.st === 'Requiere ajustes') add2('ind', 'aj', `Atender ajustes: ${a.t}`, a.area, () => { S.view = 'ind'; render(); indDetalle(a.id); }, true);
    else if (indVenc(a)) add2('ind', 'venc', `Vencida: ${a.t}`, `${a.area} · venció ${dtTxt(a.fH)}`, () => { S.view = 'ind'; render(); indDetalle(a.id); }, true);
    else if (a.st !== 'Terminado' && a.st !== 'Necesita revisión' && a.f === HOY) add2('ind', 'hoy', `Entrega hoy ${a.fH.slice(11, 16)}: ${a.t}`, a.area, () => { S.view = 'ind'; render(); indDetalle(a.id); }); });
  IND.filter(a => a.aut === k && a.st === 'Necesita revisión').forEach(a => add2('ind', 'rev', `Autorizar: ${a.t}`, `${PERS[a.r].n} · ${a.area}`, () => { S.view = 'ind'; render(); indDetalle(a.id); }, true));
  // Innovación
  INN.filter(n => n.r === k && n.est === 'Por retroalimentar').forEach(n => add2('inn', 'fb', `Retroalimentar: ${n.n}`, 'Decide si se queda en tu trabajo diario', () => { S.view = 'inn'; render(); innDetalle(n.id); }));
  if (esHabil(HOY) && !INN.some(n => n.r === k && n.sem === lunes(HOY))) add2('inn', 'prop', 'Proponer tu herramienta de la semana', `Semana del ${fs(lunes(HOY))}`, () => { S.view = 'inn'; render(); innForm(); });
  // Iniciativas
  INI.filter(i => i.t === trim(HOY)).forEach(i => i.acc.forEach((x, n) => {
    if (x.r === k && !x.fel && x.lim < HOY) add2('iniv', 'venc', `Acción vencida: ${x.a}`, `${i.n} · límite ${fs(x.lim)}`, () => { S.view = 'iniv'; render(); iniDetalle(i.id); }, true);
    if (yo.admin && x.fel && x.ok === null) add2('iniv', 'rev', `Evaluar acción: ${x.a}`, `${PERS[x.r].n} · ${i.n}`, () => { S.view = 'iniv'; render(); iniDetalle(i.id); }); }));
  if (yo.admin) {
    PROY.filter(p => p.est === 'Terminado' && !(p.imp && p.imp.final)).forEach(p => add2('imp', 'val', `Validar impacto: ${p.n}`, `${p.area} · terminado el ${fs(p.fter)}`, () => { S.view = 'imp'; render(); impForm(p.id); }, diasEntre(p.fter, HOY) > 15));
    PROGS.filter(g => g.est === 'En curso').forEach(g => eventosDia(HOY, [g]).forEach(e => add2('prog', 'ses', `${e.txt}: ${e.m.n}`, g.n, () => { S.view = 'prog'; render(); programa(g.id); })));
    if (esHabil(HOY) && horaAhora() >= CFG.horaRep) conReporte().filter(x => x !== k && !repDe(x, HOY)).forEach(x => add2('eq', 'rep', `${PERS[x].n} no envió su reporte`, 'Se envió el resumen automático de las 19:00', () => { S.view = 'eq'; render(); eqDetalle(x); }, true));
  }
  return out;
}
const NICO = { aj: ['↺', '#E86A17'], venc: ['!', '#D6453D'], hoy: ['●', '#D99A12'], rev: ['⟳', '#3C74D6'], fb: ['★', '#C9962B'], prop: ['★', '#C9962B'], val: ['✓', '#2E9E62'], ses: ['▶', '#7A4CE0'], rep: ['✉', '#D6453D'] };
function pintarNotificaciones() {
  const ps = pendientesDe(S.yo), por = {};
  ps.forEach(p => { por[p.view] = (por[p.view] || 0) + 1; });
  // Inicio: lo urgente de actividades (vencidas y ajustes)
  por.ini = ps.filter(p => ['proy', 'ind'].includes(p.view) && ['venc', 'aj'].includes(p.tipo)).length;
  Object.entries(NAVMAP).forEach(([v, id]) => { const btn = document.getElementById(id); if (!btn) return; let b = btn.querySelector('.b'); if (!b) { b = document.createElement('span'); b.className = 'b'; btn.appendChild(b); }
    const n = por[v] || 0; b.textContent = n; b.style.display = n ? '' : 'none'; b.classList.toggle('urg', ps.some(p => p.view === v && p.urg) || v === 'ini'); });
  const acts = document.querySelector('#main .top .acts'); if (!acts) return;
  const bell = document.createElement('div'); bell.className = 'bellw';
  bell.innerHTML = `<button class="ibtn" id="bellbtn" aria-label="Notificaciones" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>${ps.length ? `<span class="bcount">${ps.length > 99 ? '99+' : ps.length}</span>` : ''}</button>
    <div class="bpanel" id="bpanel" hidden><div class="bp-h"><b>Lo que te falta</b><span>${ps.length ? `${ps.length} pendiente(s)` : 'Todo al día'}</span></div>
      ${ps.length ? Object.keys(SECN).filter(v => ps.some(p => p.view === v)).map(v => `<div class="bp-s">${SECN[v]}</div>${ps.filter(p => p.view === v).sort((a, b) => b.urg - a.urg).map((p, i) => `<button class="bp-i" data-ni="${ps.indexOf(p)}"><span class="bp-ic" style="background:${NICO[p.tipo][1]}">${NICO[p.tipo][0]}</span><span class="bp-t"><b>${esc(p.txt)}</b><small>${esc(p.det)}</small></span></button>`).join('')}`).join('') : '<div class="bp-empty">No tienes pendientes. ¡Todo al día!</div>'}</div>`;
  acts.appendChild(bell);
  const btn = bell.querySelector('#bellbtn'), panel = bell.querySelector('#bpanel');
  btn.onclick = e => { e.stopPropagation(); panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', String(!panel.hidden)); };
  panel.querySelectorAll('[data-ni]').forEach(b => b.onclick = () => { panel.hidden = true; ps[+b.dataset.ni].go(); });
}
document.addEventListener('click', e => { const p = document.getElementById('bpanel'); if (p && !p.hidden && !e.target.closest('.bellw')) p.hidden = true; });


/* =====================================================================
   AJUSTES
   ===================================================================== */
const META = { k1: 85, k2: 80, k3: 80, k4: 70 };
const CFG = { horaRep: '19:00', horaAgenda: '09:00', notif: { agenda: [true, true], agendaEq: [true, false], aj: [true, true], rev: [true, true], venc: [true, true], rep: [true, false], auto: [true, true], inn: [false, true] } };
const NTIP = [['agenda', 'Agenda del día: mis actividades de hoy (9:00 a. m.)', 'Todos'], ['agendaEq', 'Agenda del equipo (9:00 a. m.)', 'Fernanda: todo el equipo · Ximena: colaboradores'], ['aj', 'Me regresan una actividad con ajustes', 'Todos'], ['rev', 'Tengo una actividad por revisar o autorizar', 'Todos'], ['venc', 'Una actividad mía venció', 'Todos'], ['inn', 'Comentarios en mis herramientas de innovación', 'Todos'], ['rep', 'Reporte de cierre de cada integrante', 'Fernanda y Ximena'], ['auto', 'Integrante que no envió su reporte (automático)', 'Fernanda y Ximena']];
const FA = { tab: 'perfil' };
const PERMS_EXT = 1;
const PERMS = [['Ver Inicio, Proyectos, Innovación, Iniciativas y Actividades individuales', 1, 1, 1, 1], ['Ver Dashboard, Programas, Impacto validado y Equipo', 1, 1, 0, 0], ['Crear proyectos y sus actividades', 1, 1, 'Sí, y gestiona los que crea', 'Sí, sin editarlos después'], ['Agregar actividades en proyectos donde participa', 1, 1, 1, 1], ['Editar actividades y cambiar fechas establecidas', 1, 1, 'Las suyas', 0], ['Editar cualquier proyecto, iniciativas y programas', 1, 1, 0, 0], ['Revisar, aprobar y pedir ajustes', 1, 1, 'Si es supervisor asignado', 'Si es supervisor asignado'], ['Enviar reporte de cierre del día', 1, 1, 1, 1], ['Poner proyectos en Standby', 1, 0, 0, 0], ['Crear usuarios, asignar contraseñas y tipo de usuario', 1, 0, 0, 0], ['Editar metas, catálogos, notificaciones y reportes automáticos', 1, 0, 0, 0]];
const tipoDe = k => PERS[k].tipo;
function renderAjustes() {
  const yo = PERS[S.yo], maestra = !!PERS[S.yo].maestra;
  const tabs = [['perfil', 'Mi perfil'], ...(maestra ? [['notif', 'Notificaciones'], ['usuarios', 'Usuarios y permisos'], ['metas', 'Metas de KPIs'], ['cat', 'Catálogos'], ['rep', 'Reportes automáticos']] : [])];
  if (!tabs.some(t => t[0] === FA.tab)) FA.tab = 'perfil';
  let body = '';
  if (FA.tab === 'perfil') body = `<section class="card"><div class="ch"><h3>Mi perfil</h3></div><div class="aj-prof">${av(S.yo, 72)}<div class="fg" style="flex:1">
      <label class="f"><span>Nombre</span><input class="in" id="pn" value="${esc(yo.n)}"></label><label class="f"><span>Rol</span><input class="in" id="pr" value="${esc(yo.rol)}" ${maestra ? '' : 'disabled'}></label>
      <div class="f"><span>Tipo de usuario</span><div class="ro">${tipoDe(S.yo)}</div></div><div class="f"><span>Correo</span><div class="ro">${esc(yo.email || '')}</div></div>
      ${fotoCampo(S.yo, 'pfoto')}
      <div class="f full"><span>Color</span><div class="sws">${PAL.map(c => `<button type="button" class="sw ${yo.c === c ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Color"></button>`).join('')}</div></div>
      <div class="f full"><span>Cuenta y notificaciones</span><small class="sub" style="display:block;margin:0 0 2px">Versión de la plataforma: ${esc((window.ID_CONFIG || {}).version || '')}</small><small class="sub" id="pstat" style="display:block;margin:0 0 6px">Revisando notificaciones…</small><div style="display:flex;gap:8px;flex-wrap:wrap">${maestra ? '<button type="button" class="btn sm" id="ppw">Cambiar mi contraseña</button>' : ''}<button type="button" class="btn sm" id="ppush">Activar notificaciones en este dispositivo</button><button type="button" class="btn sm" id="ptest">Enviar notificación de prueba</button><button type="button" class="btn sm" id="plog" style="color:var(--bad)">Cerrar sesión</button></div></div></div></div>
      <div class="sh-f"><button class="btn dark" id="psave">Guardar perfil</button></div></section>`;
  if (FA.tab === 'notif') body = `<section class="card"><div class="ch"><h3>Notificaciones del equipo</h3><span class="sub r">Obligatorias para todos; solo la administradora maestra las configura</span></div>
      <table class="ntab"><thead><tr><th>Aviso</th><th>Lo recibe</th><th class="c">Correo</th><th class="c">En la plataforma</th></tr></thead><tbody>${NTIP.map(([k, n, quien]) => `<tr><td>${n}</td><td><span class="ichip" style="--c:${quien === 'Todos' ? '#2A6243' : '#5E9A22'}">${quien}</span></td>${[0, 1].map(i => `<td class="c"><label class="tg"><input type="checkbox" data-nt="${k}:${i}" ${CFG.notif[k][i] ? 'checked' : ''}><span></span></label></td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="sub" style="margin-top:10px">Los usuarios no pueden desactivar estos avisos. Los cambios aplican de inmediato para todo el equipo.</p></section>`;
  if (FA.tab === 'usuarios') body = `<section class="card"><div class="ch"><h3>Usuarios</h3><button class="btn dark sm r" id="uinv"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Crear usuario</button></div>
      <div class="tw"><table class="atab" style="min-width:720px"><thead><tr><th>Usuario</th><th>Rol</th><th>Tipo de usuario</th><th class="c">Activo</th><th></th></tr></thead><tbody>
      ${Object.entries(PERS).map(([k, p]) => `<tr><td><span class="who">${av(k, 28)}<b>${esc(p.n)}</b></span></td><td>${esc(p.rol)}</td><td>${p.maestra ? '<span class="ichip" style="--c:#5E9A22">Administradora maestra</span>' : p.ext ? `<span class="ichip" style="--c:${p.tipo === 'Académico' ? '#C8102E' : '#5145CD'}">${p.tipo === 'Académico' ? 'Académico' : 'Área solicitante · ' + esc(p.area)}</span>` : `<select class="fsel" data-ut="${k}">${['Usuario', 'Becario', 'Gestión', 'Administradora'].map(t => `<option ${p.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select>`}</td>
        <td class="c">${p.maestra ? '—' : `<label class="tg"><input type="checkbox" data-ua="${k}" ${p.off ? '' : 'checked'}><span></span></label>`}</td><td>${p.maestra ? '' : `<button class="btn sm" data-ue="${k}">Editar</button>`}</td></tr>`).join('')}</tbody></table></div>
      <p class="sub" style="margin-top:10px">Un usuario inactivo ya no puede entrar a la plataforma, pero su historial se conserva.</p></section>
    <section class="card"><div class="ch"><h3>Permisos por tipo de usuario</h3></div><div class="tw"><table class="atab ptab"><thead><tr><th>Permiso</th><th class="c">Administradora maestra</th><th class="c">Administradora</th><th class="c">Usuario</th><th class="c">Becario</th><th class="c">Gestión</th><th class="c">Académico</th><th class="c">Área solicitante</th></tr></thead><tbody>
      ${PERMS.map(([n, ...v]) => `<tr><td>${n}</td>${v.map(x => `<td class="c">${x === 1 ? '<span class="okc yes">✓</span>' : x === 0 ? '<span class="okc pen">–</span>' : `<small>${x}</small>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  if (FA.tab === 'metas') body = `<section class="card"><div class="ch"><h3>Metas mensuales de KPIs</h3><span class="sub r">"En la meta" = ±2 puntos alrededor de la meta</span></div><div class="mgrid2">
      ${[['k1', 'Cumplimiento en fecha'], ['k2', 'Salud del portafolio'], ['k3', 'Tasa de implementación'], ['k4', 'Impacto validado']].map(([k, n]) => `<label class="f"><span>${n}</span><div class="pin"><input class="in" type="number" min="0" max="100" data-meta="${k}" value="${META[k]}"><b>%</b></div></label>`).join('')}</div>
      <div class="sh-f"><button class="btn dark" id="msave">Guardar metas</button></div></section>`;
  if (FA.tab === 'cat') { const cats = [['Tipos de proyecto', TIPOS], ['Instituciones', INSTS], ['Áreas solicitantes', AREAS], ['Medios de entrega', MEDIOS_E], ['Medios de retroalimentación', MEDIOS]];
    body = `<div class="catg">${cats.map(([n, arr], ci) => `<section class="card"><div class="ch"><h3>${n}</h3><span class="badge r">${arr.length}</span></div><div class="catl">${arr.map((x, i) => `<span class="cat">${esc(x)}<button data-cdel="${ci}:${i}" aria-label="Quitar">✕</button></span>`).join('')}</div><div class="addrow"><input class="in" data-cin="${ci}" placeholder="Agregar"><button class="btn sm" data-cadd="${ci}">Agregar</button></div></section>`).join('')}</div>`;
    S._cats = cats; }
  if (FA.tab === 'rep') body = `<section class="card"><div class="ch"><h3>Agenda del día</h3><span class="ichip r" style="--c:#5E9A22">Lunes a viernes</span></div><div class="fg">
      <label class="f"><span>Hora de envío</span><input class="in" type="time" id="ra" value="${CFG.horaAgenda}"></label><div class="f"><span>Días</span><div class="ro">Lunes a viernes</div></div></div>
      <table class="ntab" style="margin-top:12px"><thead><tr><th>Quién</th><th>Recibe</th></tr></thead><tbody>
        <tr><td><b>Todos los integrantes</b></td><td>Correo individual con sus actividades de hoy, sus vencidas, sus ajustes por atender y lo que debe revisar o autorizar.</td></tr>
        <tr><td><b>Fernanda</b></td><td>Su correo individual y, además, la <b>agenda del equipo</b> con las actividades de hoy de todos, incluida Ximena.</td></tr>
        <tr><td><b>Ximena</b></td><td>Su correo individual y, además, la <b>agenda de los colaboradores</b>, sin incluir a Fernanda.</td></tr></tbody></table></section>
    <section class="card"><div class="ch"><h3>Reporte de cierre del día</h3><span class="ichip r" style="--c:#5E9A22">Lunes a viernes</span></div><div class="fg">
      <label class="f"><span>Hora del envío automático</span><input class="in" type="time" id="rh" value="${CFG.horaRep}"></label><div class="f"><span>Días</span><div class="ro">Lunes a viernes</div></div>
      <div class="f full"><span>Quién recibe los reportes</span><div class="ro" style="height:auto;padding:10px 12px;display:block;font-weight:500">Todos los reportes de cierre, incluidos los de Fernanda y Ximena, llegan a Fernanda y a Ximena.</div></div></div>
      <p class="sub">Si alguien no envía su reporte a esta hora, la plataforma envía automáticamente el resumen del día indicando que no lo mandó. Los integrantes no ven este aviso.</p></section>
    <section class="card"><div class="ch"><h3>Reporte de indicadores</h3></div><p class="sub" style="margin:0">Se envía al dar clic en "Enviar reporte por correo" en el Dashboard, con el Excel de avance de indicadores adjunto.</p>
      <div class="sh-f"><button class="btn dark" id="rsave">Guardar horarios</button></div></section>`;
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Ajustes</h1><span class="date">${esc(yo.n)} · ${tipoDe(S.yo)}</span>
      <div class="acts"></div></div>
    <div class="seg" id="atabs" style="align-self:flex-start;flex-wrap:wrap">${tabs.map(([k, n]) => `<button data-at="${k}" class="${FA.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${body}`;
  const g = x => document.getElementById(x);
  (g('as') || {}).onchange = e => { S.yo = e.target.value; render(); };
  document.querySelectorAll('#atabs button').forEach(b => b.onclick = () => { FA.tab = b.dataset.at; render(); });
  document.querySelectorAll('.sw').forEach(b => b.onclick = () => { yo.c = b.dataset.c; guardar(() => DB.perfilPropio(yo)); render(); });
  if (g('psave')) g('psave').onclick = () => { yo.n = g('pn').value.trim() || yo.n; guardar(() => DB.perfilPropio(yo), 'Perfil guardado'); render(); };
  if (g('ppw')) g('ppw').onclick = miClave;
  if (g('plog')) g('plog').onclick = salir;
  if (g('pstat')) estadoPush().then(t => { if (g('pstat')) g('pstat').textContent = t; });
  if (g('ptest')) g('ptest').onclick = async () => { const { error } = await SB.rpc('aviso_prueba'); toast(error ? 'No se pudo enviar la prueba: ' + error.message : 'Prueba enviada. Debe llegar a tus dispositivos en menos de un minuto.'); };
  if (g('ppush')) { const o = g('ppush').onclick; g('ppush').onclick = async () => { await o(); estadoPush().then(t => { if (g('pstat')) g('pstat').textContent = t; }); }; }
  enlazarFoto('pfoto', async blob => { toast('Subiendo foto…'); await guardar(() => subirFoto(S.yo, blob), 'Foto actualizada'); render(); });
  if (g('pfotodel')) g('pfotodel').onclick = async () => { await guardar(() => quitarFoto(S.yo), 'Foto eliminada'); render(); };
  if (g('ppush')) g('ppush').onclick = async () => toast(await activarPush(true) ? 'Notificaciones activadas en este dispositivo.' : 'No se pudieron activar. Revisa los permisos del navegador; en iPhone, primero instala la app en tu pantalla de inicio.');
  document.querySelectorAll('[data-nt]').forEach(c => c.onchange = () => { const [k, i] = c.dataset.nt.split(':'); CFG.notif[k][+i] = c.checked; guardar(() => DB.config(), 'Configuración aplicada a todo el equipo'); });
  if (g('uinv')) g('uinv').onclick = () => eqForm();
  document.querySelectorAll('[data-ue]').forEach(b => b.onclick = () => eqForm(b.dataset.ue));
  document.querySelectorAll('[data-ut]').forEach(sl => sl.onchange = () => { const p = PERS[sl.dataset.ut]; p.t = { Usuario: 'usuario', Becario: 'becario', Administradora: 'admin', 'Gestión': 'usuario' }[sl.value]; p.tipo = sl.value; p.admin = p.t === 'admin'; p.gestion = sl.value === 'Gestión'; guardar(async () => { await DB.perfilAdmin(sl.dataset.ut, p); await q(SB.rpc('marcar_gestion', { p: sl.dataset.ut, p_valor: p.gestion })); }, `${p.n} ahora es ${sl.value.toLowerCase()}`); render(); });
  document.querySelectorAll('[data-ua]').forEach(c => c.onchange = () => { const p = PERS[c.dataset.ua]; p.off = !c.checked; guardar(() => DB.perfilAdmin(c.dataset.ua, p)); toast(c.checked ? `${p.n} reactivado` : `${p.n} desactivado`); });
  if (g('msave')) g('msave').onclick = () => { document.querySelectorAll('[data-meta]').forEach(i => META[i.dataset.meta] = Math.max(0, Math.min(100, +i.value || 0))); guardar(() => DB.config(), 'Metas guardadas. El Dashboard ya las usa.'); };
  document.querySelectorAll('[data-cadd]').forEach(b => b.onclick = () => { const ci = +b.dataset.cadd, v = document.querySelector(`[data-cin="${ci}"]`).value.trim(); if (!v) return; const arr = S._cats[ci][1]; arr.push(v); guardar(() => DB.catalogoAgregar(CAT_TIPO[S._cats[ci][0]], v, arr.length)); render(); });
  document.querySelectorAll('[data-cdel]').forEach(b => b.onclick = () => { const [ci, i] = b.dataset.cdel.split(':').map(Number); const arr = S._cats[ci][1]; if (arr.length <= 1) { toast('El catálogo debe tener al menos una opción.'); return; } const v0 = arr[i]; arr.splice(i, 1); guardar(() => DB.catalogoQuitar(CAT_TIPO[S._cats[ci][0]], v0)); render(); });
  if (g('rsave')) g('rsave').onclick = () => { CFG.horaRep = g('rh').value || '19:00'; CFG.horaAgenda = g('ra').value || '09:00'; guardar(() => DB.config()); toast(`Agenda a las ${CFG.horaAgenda} · cierre automático a las ${CFG.horaRep}`); };
}


/* =====================================================================
   USUARIO DE ÁREA SOLICITANTE (Académico)
   ===================================================================== */
const esExt = k => !!(PERS[k] && PERS[k].ext);
const proysArea = k => PROY.filter(p => p.area === PERS[k].area || (p.inv || []).includes(k));
const entregablesDe = p => A.filter(a => a.p === p.id && a.val);
const extEst = a => !a.ext ? (a.st === 'Terminado' ? 'Aprobado' : 'Próximo') : a.ext.st;
const EXC = { 'Próximo': ['#8FA192', 'Próximo'], 'Por validar': ['#3C74D6', 'Por revisar'], 'Aprobado': ['#2E9E62', 'Aprobado'], 'Cambios': ['#E86A17', 'Cambios solicitados'] };
const exChip = a => { const e = EXC[extEst(a)]; return `<span class="ichip" style="--c:${e[0]}">${e[1]}</span>`; };
const porRevisarDe = k => proysArea(k).flatMap(p => entregablesDe(p).filter(a => a.ext && a.ext.st === 'Por validar').map(a => ({ a, p })));
const retroPend = k => proysArea(k).filter(p => p.est === 'Terminado' && !(p.imp && p.imp.final));
const verComo = () => ``;
const bindVerComo = () => { (document.getElementById('as') || {}).onchange = e => { S.yo = e.target.value; render(); }; };

function renderAcInicio() {
  const yo = PERS[S.yo], ps = proysArea(S.yo), act = ps.filter(p => p.est === 'Activo'), rev = porRevisarDe(S.yo), ret = retroPend(S.yo);
  const prox = act.flatMap(p => entregablesDe(p).filter(a => !a.ext && a.st !== 'Terminado').map(a => ({ a, p }))).sort((x, y) => x.a.f.localeCompare(y.a.f)).slice(0, 5);
  const d = new Date(), sal = d.getHours() < 12 ? 'Buenos días' : d.getHours() < 19 ? 'Buenas tardes' : 'Buenas noches';
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Inicio</h1><span class="date">${DIA[d.getDay()].replace(/^./, c => c.toUpperCase())} ${d.getDate()} de ${MES[d.getMonth()]}, ${d.getFullYear()}</span><div class="acts">${verComo()}</div></div>
    <section class="band"><div><small>Área ${esc(yo.area)} · Innovación &amp; Disrupción</small><h2>${sal}, ${esc(yo.n.split(' ')[0])}. Así van los proyectos de tu área.</h2></div>
      <div class="kp"><div class="kpi"><div class="l">Proyectos activos</div><b>${act.length}</b><em>de tu área</em></div><div class="kpi"><div class="l">Por revisar</div><b style="color:${rev.length ? '#4A7A17' : ''}">${rev.length}</b><em>entregables esperan tu visto bueno</em></div><div class="kpi"><div class="l">Terminados</div><b>${ps.filter(p => p.est === 'Terminado').length}</b><em>${ret.length} esperan tu retroalimentación</em></div></div></section>
    ${rev.length ? `<section class="card acrev"><div class="ch"><h3>Entregables por revisar</h3><span class="badge r" style="background:#EEF7E2;color:#4A7A17">${rev.length}</span></div><div class="rows">${rev.map(({ a, p }) => `<div class="rw"><span class="okc" style="background:#3C74D6;color:#fff">!</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m">${esc(p.n)} · enviado el ${fs(a.ext.fenv)}${diasEntre(a.ext.fenv, HOY) >= 3 ? ` · <span class="lt">${diasEntre(a.ext.fenv, HOY)} días esperando</span>` : ''}</div></div><button class="btn dark sm" data-acr="${a.id}">Revisar</button></div>`).join('')}</div></section>` : ''}
    <div class="row2">
      <section class="card"><div class="ch"><h3>Proyectos de tu área</h3><button class="btn sm r" id="acall">Ver todos</button></div>${act.length ? act.map(p => { const v = avance(p); return `<button class="acp" data-acp="${p.id}" style="--c:${p.c}"><div class="acp-h"><i></i><b>${esc(p.n)}</b><em>${v}%</em></div><div class="pbar"><i style="width:${Math.max(v, 2)}%;background:${p.c}"></i></div><small>Compromiso ${fs(p.comp)} · ${entregablesDe(p).filter(a => extEst(a) === 'Aprobado').length} de ${entregablesDe(p).length} entregables aprobados</small></button>`; }).join('') : '<div class="empty">Tu área no tiene proyectos activos.</div>'}</section>
      <section class="card"><div class="ch"><h3>Próximas entregas para tu revisión</h3></div>${prox.length ? `<div class="rows">${prox.map(({ a, p }) => `<div class="rw"><span class="okc pen">–</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m"><b>${fs(a.f)}</b> · ${esc(p.n)}</div></div></div>`).join('')}</div>` : '<div class="empty">Sin entregas programadas.</div>'}
        ${ret.length ? `<div class="acret"><b>Proyectos terminados: cuéntanos si sirvió</b>${ret.map(p => `<div class="rw"><span class="okc yes">✓</span><div style="min-width:0"><div class="t">${esc(p.n)}</div><div class="m">Terminado el ${fs(p.fter)}</div></div><button class="btn sm" data-acf="${p.id}">Dar retroalimentación</button></div>`).join('')}</div>` : ''}</section>
    </div>`;
  bindVerComo();
  document.querySelectorAll('[data-acr]').forEach(b => b.onclick = () => acRevisar(b.dataset.acr));
  document.querySelectorAll('[data-acp]').forEach(b => b.onclick = () => proyecto(b.dataset.acp));
  document.querySelectorAll('[data-acf]').forEach(b => b.onclick = () => acRetro(b.dataset.acf));
  document.getElementById('acall').onclick = () => { S.view = 'proy'; render(); };
}
function renderAcProy() {
  const ps = proysArea(S.yo), tab = S.acTab || 'Activo', list = ps.filter(p => p.est === tab);
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Mis proyectos</h1><span class="date">Área ${esc(PERS[S.yo].area)}</span><div class="acts">${verComo()}</div></div>
    <div class="tools"><div class="seg" id="actab">${['Activo', 'Terminado'].map(t => `<button data-t="${t}" class="${tab === t ? 'on' : ''}">${t === 'Activo' ? 'Activos' : 'Terminados'} · ${ps.filter(p => p.est === t).length}</button>`).join('')}</div></div>
    ${list.length ? `<div class="pgal">${list.map(p => { const v = avance(p), en = entregablesDe(p); return `<button class="pcard" data-acp="${p.id}"><div class="pcov" style="--c:${p.c}${fondoFoto(p.foto)}"><span class="chip">${esc(p.tipo)}</span>${p.sb ? '<span class="chip sbc">Standby</span>' : ''}${en.some(a => extEst(a) === 'Por validar') ? '<span class="chip warn">Por revisar</span>' : ''}</div>
      <div class="pbody"><div class="pt2">${esc(p.n)}</div><div class="pinst">${esc(p.inst)}</div><div class="pgrid"><div><small>Solicitud</small><b>${fs(p.fsol)}</b></div><div><small>Compromiso</small><b>${fs(p.comp)}</b></div><div><small>Entregables</small><b>${en.filter(a => extEst(a) === 'Aprobado').length}/${en.length}</b></div></div>
      <div class="pfoot"><span>Avance</span><b>${v}%</b></div><div class="pbar"><i style="width:${Math.max(v, 2)}%;background:${p.c}"></i></div></div></button>`; }).join('')}</div>` : '<div class="empty">No hay proyectos en esta vista.</div>'}`;
  bindVerComo();
  document.querySelectorAll('#actab button').forEach(b => b.onclick = () => { S.acTab = b.dataset.t; render(); });
  document.querySelectorAll('[data-acp]').forEach(b => b.onclick = () => proyecto(b.dataset.acp));
}
function renderAcRev() {
  const rev = porRevisarDe(S.yo), hist = proysArea(S.yo).flatMap(p => entregablesDe(p).flatMap(a => (a.extH || []).map(h => ({ a, p, h })))).sort((x, y) => y.h.f.localeCompare(x.h.f));
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Por revisar</h1><span class="date">Entregables enviados a tu área</span><div class="acts">${verComo()}</div></div>
    <section class="card"><div class="ch"><h3>Esperan tu revisión</h3><span class="badge r">${rev.length}</span></div>${rev.length ? `<div class="rows">${rev.map(({ a, p }) => `<div class="rw"><span class="okc" style="background:#3C74D6;color:#fff">!</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m">${esc(p.n)} · ${esc(a.ent || 'Entregable')} · enviado el ${fs(a.ext.fenv)}</div></div><button class="btn dark sm" data-acr="${a.id}">Revisar</button></div>`).join('')}</div>` : '<div class="empty">No tienes entregables por revisar.</div>'}</section>
    <section class="card"><div class="ch"><h3>Historial de revisiones</h3></div>${hist.length ? `<div class="tlx">${hist.map(({ a, p, h }) => `<div class="tx"><span class="tx-i" style="background:${h.ok ? '#2E9E62' : '#E86A17'}">${h.ok ? '✓' : '↺'}</span><div><b>${h.ok ? 'Aprobaste' : 'Solicitaste cambios en'} "${esc(a.t)}"</b><p>${esc(p.n)}${h.com ? ` · ${esc(h.com)}` : ''}</p></div><small>${fs(h.f)}</small></div>`).join('')}</div>` : '<div class="empty">Aún no hay revisiones.</div>'}</section>`;
  bindVerComo();
  document.querySelectorAll('[data-acr]').forEach(b => b.onclick = () => acRevisar(b.dataset.acr));
}
function extBloque(p) {
  const en = entregablesDe(p).sort((a, b) => a.f.localeCompare(b.f));
  return `<div class="extb"><h3 class="sh3" style="margin-top:0">Entregables para tu área</h3>${en.length ? `<div class="enl">${en.map(a => `<div class="en"><div class="en-d"><b>${fs(a.f)}</b></div><div style="flex:1;min-width:0"><b>${esc(a.t)}</b><small>${esc(a.ent || 'Entregable')}${a.ext && a.ubi ? ` · ${esc(a.ubi)}` : ''}</small></div>${exChip(a)}${a.ext && a.ext.st === 'Por validar' ? `<button class="btn dark sm" data-acr="${a.id}">Revisar</button>` : ''}</div>`).join('')}</div>` : '<div class="empty">Este proyecto no tiene entregables para revisión del área.</div>'}
    ${p.est === 'Terminado' && !(p.imp && p.imp.final) ? `<div class="sh-f" style="justify-content:flex-start"><button class="btn dark" data-acf="${p.id}">El proyecto terminó: dar retroalimentación</button></div>` : ''}</div>`;
}
function acProyecto(id) {
  const p = PROY.find(x => x.id === id), v = avance(p), en = entregablesDe(p).sort((a, b) => a.f.localeCompare(b.f)), eq = [...new Set(A.filter(a => a.p === p.id).map(a => a.r))];
  openSheet(`<div class="sh-h"><span class="chip dark" style="--c:${p.c}">${esc(p.tipo)}</span><span class="chip">${esc(p.inst)}</span><span class="chip ${p.est === 'Activo' ? 'id' : 'ok'}">${p.est}</span>${X}</div>
    <div class="ban" style="--c:${p.c}${fondoFoto(p.foto, true)}"></div><h2 class="ptitle">${esc(p.n)}</h2>${sbBanner(p)}
    <div class="dl"><div><small>Área solicitante</small><b>${esc(p.area)}</b></div><div><small>Fecha de solicitud</small><b>${fs(p.fsol)}</b></div><div><small>Fecha compromiso</small><b>${fs(p.comp)}</b></div>${p.est === 'Terminado' ? `<div><small>Terminado</small><b>${fs(p.fter)}</b></div>` : ''}</div>
    <div class="adv"><b>${v}%</b><div><div class="pbar"><i style="width:${Math.max(v, 2)}%;background:${p.c}"></i></div><small>Avance general del proyecto</small></div></div>
    <h3 class="sh3">Equipo responsable</h3><div class="people">${eq.map(k => `<div class="person">${av(k, 30)}<div><b>${esc(PERS[k].n)}</b><small>${esc(PERS[k].rol)}</small></div></div>`).join('')}</div>
    <h3 class="sh3">Entregables para tu área</h3>${en.length ? `<div class="enl">${en.map(a => `<div class="en"><div class="en-d"><b>${fs(a.f)}</b></div><div style="flex:1;min-width:0"><b>${esc(a.t)}</b><small>${esc(a.ent || 'Entregable')}${a.ext && a.ubi ? ` · ${esc(a.ubi)}` : ''}</small></div>${exChip(a)}${a.ext && a.ext.st === 'Por validar' ? `<button class="btn dark sm" data-acr="${a.id}">Revisar</button>` : ''}</div>`).join('')}</div>` : '<div class="empty">Este proyecto no tiene entregables para revisión del área.</div>'}
    ${p.est === 'Terminado' ? (p.imp && p.imp.final ? `<section class="dbox done"><h3>Tu retroalimentación</h3><p style="margin:0;font-size:13px">${esc(p.imp.com)}</p></section>` : `<section class="dbox"><h3>El proyecto terminó</h3><p class="sub" style="margin:0 0 10px">Cuéntanos si lo que entregamos sirvió y si ya lo están implementando.</p><button class="btn dark" data-acf="${p.id}">Dar retroalimentación</button></section>`) : ''}
    <div class="sh-f"><button class="btn" data-close>Cerrar</button></div>`, true);
  document.querySelectorAll('#sheet [data-acr]').forEach(b => b.onclick = () => acRevisar(b.dataset.acr));
  document.querySelectorAll('#sheet [data-acf]').forEach(b => b.onclick = () => acRetro(b.dataset.acf));
}
function acRevisar(id) {
  const a = A.find(x => x.id === id), p = pj(a.p);
  openSheet(`<div class="sh-h"><span class="chip dark" style="--c:${p.c}">${esc(p.n)}</span>${exChip(a)}${X}</div><h2 class="ptitle">${esc(a.t)}</h2>
    <div class="dl"><div><small>Entregable</small><b>${esc(a.ent || '—')}</b></div><div><small>¿Dónde está?</small><b>${esc(a.ubi || '—')}</b></div><div><small>Responsable</small><b>${esc(PERS[a.r].n)}</b></div><div><small>Enviado</small><b>${fs(a.ext.fenv)}</b></div></div>
    ${a.notas ? `<p class="iobj"><b>Notas del equipo:</b> ${esc(a.notas)}</p>` : ''}
    <div class="fg" style="margin-top:12px"><label class="f full"><span>Comentarios para el equipo</span><textarea class="in" id="acc" rows="4" placeholder="Si solicitas cambios, describe con claridad qué ajustar"></textarea></label></div>
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn warn" id="acno">Solicitar cambios</button><button class="btn ok" id="acok">Aprobar entregable</button></div>`);
  const g = x => document.getElementById(x);
  g('acok').onclick = () => { guardar(() => q(SB.rpc('area_revisar', { p_actividad: a.id, p_aprobado: true, p_comentario: g('acc').value.trim() }))); a.ext = { ...a.ext, st: 'Aprobado', fresp: HOY }; (a.extH = a.extH || []).push({ ok: true, f: HOY, com: g('acc').value.trim(), por: S.yo }); toast(`Entregable aprobado. Se notificó a ${PERS[a.r].n} y a la supervisión.`); closeSheet(); render(); };
  g('acno').onclick = () => { const com = g('acc').value.trim(); if (!com) { toast('Describe los cambios que necesitas.'); return; }
    guardar(() => q(SB.rpc('area_revisar', { p_actividad: a.id, p_aprobado: false, p_comentario: com })).then(recargar));
    a.ext = { ...a.ext, st: 'Cambios', fresp: HOY }; (a.extH = a.extH || []).push({ ok: false, f: HOY, com, por: S.yo });
    a.aj = a.aj || []; a.aj.push({ com, sol: S.yo, f: HOY, ini: null, fin: null, area: true }); a.st = 'Requiere ajustes';
    toast(`Cambios solicitados. ${PERS[a.r].n} recibió la notificación con prioridad.`); closeSheet(); render(); };
}
function acRetro(id) {
  const p = PROY.find(x => x.id === id);
  openSheet(`<div class="sh-h"><span class="chip dark" style="--c:${p.c}">${esc(p.n)}</span>${X}</div><h2 class="ptitle">¿Lo que entregamos sirvió?</h2><p class="sub">Tu respuesta nos ayuda a medir el impacto real de nuestro trabajo.</p>
    <div class="fg"><div class="f full"><span>¿El proyecto cumplió lo que necesitaba tu área?</span><div class="opts" id="rv">${Object.keys(VALOR).map(k => `<button type="button" class="opt" data-x="${k}">${VALOR[k][1]}</button>`).join('')}</div></div>
      <div class="f"><span>¿Ya lo están implementando?</span><div class="opts" id="ri"><button type="button" class="opt" data-x="1">Sí</button><button type="button" class="opt" data-x="0">Todavía no</button></div></div>
      <label class="f"><span>¿Desde cuándo?</span><input class="in" type="date" id="rif" value="${HOY}"></label>
      <label class="f full"><span>Comentarios</span><textarea class="in" id="rc" rows="4" placeholder="Qué resultados han visto y qué mejorarían"></textarea></label></div>
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="rok">Enviar retroalimentación</button></div>`);
  ['rv', 'ri'].forEach(id2 => document.querySelectorAll(`#${id2} .opt`).forEach(b => b.onclick = () => document.querySelectorAll(`#${id2} .opt`).forEach(x => x.classList.toggle('on', x === b))));
  document.getElementById('rok').onclick = () => { const v = document.querySelector('#rv .on'), im = document.querySelector('#ri .on'), com = document.getElementById('rc').value.trim();
    if (!v || !im || !com) { toast('Responde si sirvió, si ya lo implementan y deja tus comentarios.'); return; }
    p.imp = { frec: HOY, medio: 'Plataforma', quien: `${PERS[S.yo].n}, ${PERS[S.yo].rol}`, com, valor: v.dataset.x, final: true, por: S.yo, ffin: HOY, impl: im.dataset.x === '1' ? document.getElementById('rif').value : null };
    guardar(() => q(SB.rpc('area_retro', { p_proyecto: p.id, p_valor: p.imp.valor, p_impl: p.imp.impl, p_comentario: com })));
    toast('¡Gracias! Tu retroalimentación quedó registrada como impacto validado.'); closeSheet(); render(); };
}

function pintarCierre() {
 const cd = document.getElementById('closeday'), r = repDe(S.yo, HOY);
    if (!esHabil(HOY) || esExt(S.yo) || esGes(S.yo)) cd.innerHTML = '';
    else if (r && !r.auto) cd.innerHTML = `<div class="cd-in done"><b>Día cerrado ✓</b><small>Reporte enviado a las ${r.h}.</small></div>`;
    else cd.innerHTML = `<div class="cd-in solo"><button id="cdbtn">Enviar reporte</button></div>`;
    const b = document.getElementById('cdbtn'); if (b) b.onclick = cierreDia; 
}

/* =====================================================================
   APP MÓVIL: barra inferior, menú "Más" y vista en marco de celular
   ===================================================================== */
const TABS = {
  maestra: [['navIni', 'Inicio', 'ini'], ['navDash', 'Dashboard', 'dash'], ['navProy', 'Proyectos', 'proy'], ['navInd', 'Individuales', 'ind']],
  admin: [['navIni', 'Inicio', 'ini'], ['navDash', 'Dashboard', 'dash'], ['navProy', 'Proyectos', 'proy'], ['navInd', 'Individuales', 'ind']],
  user: [['navIni', 'Inicio', 'ini'], ['navProy', 'Proyectos', 'proy'], ['navInd', 'Individuales', 'ind'], ['navInn', 'Innovación', 'inn']],
  ext: [['navIni', 'Inicio', 'ini'], ['navProy', 'Proyectos', 'proy'], ['navRev', 'Por revisar', 'rev'], ['navAdmin', 'Perfil', 'aj']]
};
const esMovil = () => S.phone || window.innerWidth <= 760;
function pintarMovil() {
  document.body.classList.toggle('m', esMovil());
  const tb = document.getElementById('tabbar'); if (!tb) return;
  const yo = PERS[S.yo], set = yo.ext ? (esAcad(S.yo) ? TABS.acad : TABS.ext) : yo.gestion ? TABS.ges : yo.admin ? TABS.admin : TABS.user;
  const badge = id => { const b = document.querySelector(`#${id} .b`); return b && b.style.display !== 'none' ? b.textContent : ''; };
  const icon = id => (document.querySelector(`#${id} svg`) || {}).outerHTML || '';
  const enMas = [...document.querySelectorAll('.side .nav button')].filter(b => b.offsetParent !== null || b.style.display !== 'none').filter(b => b.style.display !== 'none' && !set.some(t => t[0] === b.id));
  const masN = enMas.reduce((n, b) => n + (+badge(b.id) || 0), 0);
  tb.innerHTML = set.map(([id, n, v]) => `<button class="${S.view === v ? 'on' : ''}" data-tab="${id}">${icon(id)}<span>${n}</span>${badge(id) ? `<i>${badge(id)}</i>` : ''}</button>`).join('')
    + (false ? '' : `<button data-tab="mas" class="${set.some(t => t[2] === S.view) ? '' : 'on'}"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg><span>Más</span>${masN ? `<i>${masN}</i>` : ''}</button>`);
  tb.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (b.dataset.tab === 'mas') return menuMas(enMas.map(x => x.id)); document.getElementById(b.dataset.tab).click(); document.getElementById('scroller').scrollTo?.(0, 0); window.scrollTo(0, 0); });
  const mt = document.getElementById('mtop'); if (mt) { mt.innerHTML = `<span class="logo">${document.querySelector('.side .logo').innerHTML}</span><div><b>Innovación &amp; Disrupción</b><small>Grupo Exponencial</small></div>`; const bw = document.querySelector('#main .bellw'); if (bw && esMovil()) mt.appendChild(bw); }
  const pv = document.getElementById('phonebtn'); if (pv) { pv.style.display = window.innerWidth > 760 ? '' : 'none'; pv.textContent = S.phone ? 'Vista escritorio' : 'Vista app'; }
}
function menuMas(ids) {
  const yo = PERS[S.yo], r = repDe(S.yo, HOY), cierre = !yo.ext && esHabil(HOY);
  openSheet(`<div class="sh-h"><h2>Más</h2>${X}</div>
    <div class="mas-p">${av(S.yo, 46)}<div><b>${esc(yo.n)}</b><small>${esc(yo.rol)} · ${esc(yo.tipo)}</small></div></div>
    <div class="mas-l">${ids.map(id => { const b = document.getElementById(id), lab = [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(), bd = b.querySelector('.b'); return `<button data-mas="${id}">${b.querySelector('svg').outerHTML}<span>${esc(lab)}</span>${bd && bd.style.display !== 'none' ? `<i>${bd.textContent}</i>` : ''}<em>›</em></button>`; }).join('')}</div>
    <button class="btn" id="maslog" style="width:100%;margin-top:10px;justify-content:center;color:var(--bad)">Cerrar sesión</button>
    ${cierre ? (r && !r.auto ? `<div class="cd-in done" style="margin-top:12px"><b>Día cerrado ✓</b><small>Reporte enviado a las ${r.h}.</small></div>` : '<button class="btn dark" id="masrep" style="width:100%;margin-top:12px;justify-content:center;background:#8DC63F;border-color:#8DC63F;color:#14321F">Enviar reporte</button>') : ''}`);
  document.querySelectorAll('[data-mas]').forEach(b => b.onclick = () => { closeSheet(); document.getElementById(b.dataset.mas).click(); });
  const mr = document.getElementById('masrep'); if (mr) mr.onclick = () => { closeSheet(); cierreDia(); };
  document.getElementById('maslog').onclick = salir;
}
if (document.getElementById('phonebtn')) document.getElementById('phonebtn').onclick = () => { S.phone = !S.phone; document.body.classList.toggle('phone', S.phone); render(); };
window.addEventListener('resize', () => pintarMovil());

function render() {
  const ext = esExt(S.yo);
  if ((ext || esGes(S.yo)) && !['ini', 'proy', 'rev', 'aj', ...(ext && !esAcad(S.yo) ? [] : ['prog'])].includes(S.view)) S.view = 'ini';
  if (!ext && !esGes(S.yo) && S.view === 'rev') S.view = 'ini';
  ['navDash', 'navInn', 'navIniv', 'navProg', 'navImp', 'navInd', 'navEq'].forEach(id => { const b = document.getElementById(id); if (b && (ext || esGes(S.yo))) b.style.display = 'none'; else if (b && !['navDash', 'navProg', 'navImp', 'navEq'].includes(id)) b.style.display = ''; });
  document.getElementById('navRev').style.display = ext || esGes(S.yo) ? '' : 'none';
  document.getElementById('navRev').classList.toggle('on', S.view === 'rev');
  document.getElementById('navProy').childNodes.forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) n.textContent = ext || esGes(S.yo) ? 'Mis proyectos' : 'Proyectos'; });
  if (['prog', 'imp', 'eq', 'dash'].includes(S.view) && !PERS[S.yo].admin && !(S.view === 'prog' && (esCoordSch(S.yo) || esGes(S.yo) || esAcad(S.yo) || esID(S.yo)))) S.view = 'ini';
  document.getElementById('navDash').style.display = PERS[S.yo].admin ? '' : 'none';
  document.getElementById('navDash').classList.toggle('on', S.view === 'dash');
  document.getElementById('navEq').style.display = PERS[S.yo].admin ? '' : 'none';
  document.getElementById('navEq').classList.toggle('on', S.view === 'eq');
  document.getElementById('navImp').style.display = PERS[S.yo].admin ? '' : 'none';
  document.getElementById('navImp').classList.toggle('on', S.view === 'imp');
  document.getElementById('navProg').style.display = PERS[S.yo].admin || esCoordSch(S.yo) || esGes(S.yo) || esAcad(S.yo) || esID(S.yo) ? '' : 'none';
  document.getElementById('navProg').classList.toggle('on', S.view === 'prog');
  document.getElementById('navIni').classList.toggle('on', S.view === 'ini');
  document.getElementById('navProy').classList.toggle('on', S.view === 'proy');
  document.getElementById('navInn').classList.toggle('on', S.view === 'inn');
  document.getElementById('navInd').classList.toggle('on', S.view === 'ind');
  document.getElementById('navIniv').classList.toggle('on', S.view === 'iniv');
  document.getElementById('foot').innerHTML = `${av(S.yo, 40)}<div style="min-width:0"><b>${esc(PERS[S.yo].n)}</b><small>${esc(PERS[S.yo].rol)} · ${esc(PERS[S.yo].tipo)}</small></div>`;
  document.getElementById('navAdmin').classList.toggle('on', S.view === 'aj');
  if (ext && S.view === 'ini') renderAcInicio(); else if (S.view === 'rev') renderAcRev(); else if (S.view === 'aj') renderAjustes(); else if (S.view === 'ind') renderInd(); else if (S.view === 'dash') renderDash(); else if (S.view === 'eq') renderEq(); else if (S.view === 'iniv') renderIni(); else if (S.view === 'imp') renderImp(); else if (S.view === 'proy') renderProy(); else if (S.view === 'prog') renderProg(); else if (S.view === 'inn') renderInn(); else renderInicio();
  pintarNotificaciones();
  pintarCierre();
  pintarMovil();
}
document.getElementById('navIni').onclick = () => { S.view = 'ini'; closeSheet(); render(); };
document.querySelectorAll('.side .nav button').forEach(b => b.addEventListener('click', () => { const f = document.getElementById('scroller'); if (f) f.scrollTop = 0; }));
document.getElementById('navProy').onclick = () => { S.view = 'proy'; closeSheet(); render(); };
document.getElementById('navInn').onclick = () => { S.view = 'inn'; closeSheet(); render(); };
document.getElementById('navIniv').onclick = () => { S.view = 'iniv'; closeSheet(); render(); };
document.getElementById('navRev').onclick = () => { S.view = 'rev'; closeSheet(); render(); };
document.getElementById('navAdmin').onclick = () => { S.view = 'aj'; closeSheet(); render(); };
document.getElementById('navInd').onclick = () => { S.view = 'ind'; closeSheet(); render(); };
document.getElementById('navDash').onclick = () => { S.view = 'dash'; closeSheet(); render(); };
document.getElementById('navEq').onclick = () => { S.view = 'eq'; closeSheet(); render(); };
document.getElementById('navImp').onclick = () => { S.view = 'imp'; closeSheet(); render(); };
document.getElementById('navProg').onclick = () => { S.view = 'prog'; closeSheet(); render(); };


/* =====================================================================
   DATOS: conexión con Supabase, carga y guardado
   ===================================================================== */
const CONF = window.ID_CONFIG;
const esBec = () => !!PERS[S.yo] && PERS[S.yo].t === 'becario';
const puedeCrearP = () => !!PERS[S.yo] && (PERS[S.yo].admin || (PERS[S.yo].t === 'usuario' && !PERS[S.yo].gestion));
const participa = p => !!p && !!PERS[S.yo] && ['usuario', 'becario'].includes(PERS[S.yo].t) && (p.eq || []).includes(S.yo);
const puedeAgregarAct = p => gestiona(p) || participa(p);
const gestionaAct = a => !!a && (gestiona(pj(a.p)) || (a.creador && a.creador === S.yo && !esBec()));
const gestiona = p => !!p && !!PERS[S.yo] && (PERS[S.yo].admin || (PERS[S.yo].t === 'usuario' && p.creador === S.yo));
const SB = window.supabase.createClient(CONF.supabaseUrl, CONF.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
const TIPO_LABEL = { maestra: 'Administradora maestra', admin: 'Administradora', usuario: 'Usuario', becario: 'Becario', area: 'Área solicitante' };
const loc = ts => { if (!ts) return null; const d = new Date(ts); return `${iso(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const tsz = s => s ? new Date(s).toISOString() : null;
const TIEMPO = {};
let CATS = [];
async function q(p) { const { data, error } = await p; if (error) throw error; return data; }
const mapAj = j => ({ id: j.id, com: j.comentario, sol: j.solicitado_por, f: j.fecha, ini: loc(j.inicio), fin: loc(j.fin), area: j.del_area });
const vaciar = o => Array.isArray(o) ? (o.length = 0) : Object.keys(o).forEach(k => delete o[k]);

async function cargar() {
  const yo = PERS[S.yo] || {};
  const tabla = (t, f) => q(f ? f(SB.from(t).select('*')) : SB.from(t).select('*'));
  const [perf, cats, cfg, proys, peq, acts, ajs, revs, inds, reps, inns, innc, inis, accs, progs, tiempo] = await Promise.all([
    tabla('perfiles'), tabla('catalogos', x => x.order('orden')), q(SB.from('config').select('*').maybeSingle()), tabla('proyectos'), tabla('proyecto_equipo'),
    tabla('actividades'), tabla('ajustes', x => x.order('created_at')), tabla('ext_revisiones', x => x.order('created_at')), tabla('individuales'), tabla('reportes_cierre'),
    tabla('innovaciones'), tabla('innovacion_comentarios', x => x.order('created_at')), tabla('iniciativas'), tabla('ini_acciones', x => x.order('orden')), tabla('programas'), tabla('tiempo_plataforma')]);
  vaciar(PERS);
  perf.forEach(p => PERS[p.id] = { n: p.nombre || p.email, rol: p.rol || '', tipo: p.gestion && p.tipo === 'usuario' ? 'Gestión' : p.tipo === 'area' && p.area === 'Académico' ? 'Académico' : TIPO_LABEL[p.tipo], t: p.tipo, gestion: !!p.gestion && p.tipo === 'usuario', admin: ['maestra', 'admin'].includes(p.tipo), maestra: p.tipo === 'maestra', ext: p.tipo === 'area', area: p.area, c: p.color || '#2A6243', off: !p.activo, email: p.email, foto: p.foto || null, desde: p.created_at ? iso(new Date(p.created_at)) : null });
  CATS = cats;
  const fill = (arr, t) => { const v = cats.filter(c => c.tipo === t).map(c => c.valor); arr.length = 0; arr.push(...v); };
  fill(TIPOS, 'tipo_proyecto'); TIPOS_PRG.forEach(t => { if (!TIPOS.includes(t)) TIPOS.push(t); }); fill(INSTS, 'institucion'); fill(AREAS, 'area'); fill(MEDIOS_E, 'medio_entrega'); fill(MEDIOS, 'medio_retro');
  if (cfg) { Object.assign(META, cfg.metas || {}); CFG.horaRep = cfg.hora_rep || CFG.horaRep; CFG.horaAgenda = cfg.hora_agenda || CFG.horaAgenda; Object.entries(cfg.notif || {}).forEach(([k, v]) => { if (CFG.notif[k]) CFG.notif[k] = v; }); }
  vaciar(PROY);
  proys.forEach(p => PROY.push({ id: p.id, n: p.nombre, c: p.color || '#8DC63F', comp: p.fcomp, fsol: p.fsol, tipo: p.tipo, inst: p.institucion, area: p.area, est: p.estado, sb: !!p.standby, sbr: p.standby_razon || '', sbd: p.standby_desde || null, fter: p.fter, foto: p.foto || null, creador: p.created_by, mods: Array.isArray(p.modulos) && p.modulos.length ? p.modulos : null,
    eq: peq.filter(x => x.proyecto_id === p.id).map(x => x.perfil_id),
    imp: p.imp_frec || p.imp_final ? { frec: p.imp_frec, medio: p.imp_medio, quien: p.imp_quien || '', com: p.imp_com || '', valor: p.imp_valor || '', impl: p.imp_impl, final: p.imp_final, por: p.imp_por, ffin: p.imp_ffin } : undefined }));
  vaciar(A);
  acts.forEach(a => A.push({ id: a.id, p: a.proyecto_id, t: a.titulo, r: a.responsable, sup: a.supervisor || a.responsable, ini: a.inicio || a.entrega, f: a.entrega, h: (a.hora || '17:00').slice(0, 5), st: a.estado, o: a.orden ?? null, mod: a.modulo ?? null,
    ent: a.entregable || '', ubi: a.ubicacion || '', notas: a.notas || '', val: a.requiere_val, ext: a.ext_estado ? { st: a.ext_estado === 'Aprobado' ? 'Aprobado' : a.ext_estado, fenv: a.ext_fenv } : null,
    extH: revs.filter(r => r.actividad_id === a.id).map(r => ({ ok: r.aprobado, f: r.fecha, com: r.comentario || '', por: r.por })),
    fdone: a.fdone ? iso(new Date(a.fdone)) : null, creador: a.created_by || null, aj: ajs.filter(j => j.actividad_id === a.id).map(mapAj) }));
  vaciar(IND);
  inds.forEach(a => { const fsolH = loc(a.fsol), fH = loc(a.fentrega), doneH = loc(a.fdone);
    IND.push({ id: a.id, t: a.titulo, area: a.area, sol: a.solicitante || '', r: a.responsable, sup: a.requiere_sup, aut: a.autoriza, fsolH, fH, fsol: fsolH.slice(0, 10), f: fH.slice(0, 10), st: a.estado,
      ent: a.entregado || '', medio: a.medio || '', ubi: a.ubicacion || '', doneH, fdone: a.estado === 'Terminado' && doneH ? doneH.slice(0, 10) : null, notas: a.notas || '', aj: ajs.filter(j => j.individual_id === a.id).map(mapAj) }); });
  vaciar(REP);
  reps.forEach(r => { (REP[r.perfil_id] = REP[r.perfil_id] || {})[r.fecha] = { h: (r.hora || '').slice(0, 5), auto: r.automatico, com: r.comentarios || '', bloq: r.bloqueos || '' }; });
  vaciar(INN);
  inns.forEach(n => INN.push({ id: n.id, r: n.perfil_id, n: n.nombre, tarea: n.tarea || '', obj: n.objetivo || '', sem: n.semana, ahorroE: +n.ahorro_est || 0, ahorro: `${+n.ahorro_est || 0} h por semana`, est: n.estado,
    sub: n.subtareas || [], av: n.avances || [], fb: n.fb, com: innc.filter(c => c.innovacion_id === n.id).map(c => ({ k: c.perfil_id, f: c.fecha, t: c.texto })) }));
  vaciar(INI);
  inis.forEach(i => INI.push({ id: i.id, t: i.trimestre, n: i.nombre, obj: i.objetivo || '', kpi: i.kpi || KPIS[0], meta: i.meta || '', c: i.color || '#3C74D6',
    acc: accs.filter(x => x.iniciativa_id === i.id).map(x => ({ id: x.id, a: x.accion, r: x.responsable, lim: x.limite, res: x.resultado || '', fel: x.felab, obt: x.obtenido || '', ok: x.cumplio, w: 0 })) }));
  vaciar(PROGS);
  progs.forEach(g => PROGS.push({ id: g.id, n: g.nombre, cli: g.cliente || '', inst: g.institucion || '', c: g.color || '#7A4CE0', horas: +g.horas || 0, grupos: g.grupos || 1, porSes: g.por_sesiones, nSes: g.n_sesiones || 0, est: g.estado, foto: g.foto || null,
    mods: (g.modulos || []).map((m, k) => ({ n: m.n, ini: m.ini, fin: m.fin, ses: m.ses || [], profs: m.profs || [], k })) }));
  vaciar(TIEMPO);
  tiempo.forEach(t => { (TIEMPO[t.perfil_id] = TIEMPO[t.perfil_id] || {})[t.fecha] = { s: t.segundos, post: t.segundos_post }; });
}

async function guardar(fn, okMsg) {
  try { await fn(); if (okMsg) toast(okMsg); return true; }
  catch (e) { console.error(e); toast('No se pudo guardar: ' + (e.message || 'revisa tu conexión')); await recargar(); return false; }
}
async function recargar() { try { await cargar(); } catch (e) { console.error(e); } const sh = document.getElementById('sheet'); render(); if (sh.classList.contains('on') && S._reabrir) S._reabrir(); }

const DB = {
  proyecto: async (p, nuevo) => {
    const row = { nombre: p.n, tipo: p.tipo, institucion: p.inst, area: p.area, fsol: p.fsol || null, fcomp: p.comp || null, color: p.c, estado: p.est || 'Activo', fter: p.fter || null, modulos: p.mods && p.mods.length ? p.mods : null };
    if (!PERS[S.yo].admin && !p.eq.includes(S.yo)) p.eq.push(S.yo);
    if (nuevo) { await q(SB.from('proyectos').insert({ id: p.id, ...row })); p.creador = S.yo; } else await q(SB.from('proyectos').update(row).eq('id', p.id));
    await q(SB.from('proyecto_equipo').delete().eq('proyecto_id', p.id));
    if (p.eq.length) await q(SB.from('proyecto_equipo').insert(p.eq.map(k => ({ proyecto_id: p.id, perfil_id: k }))));
  },
  standby: p => q(SB.from('proyectos').update({ standby: !!p.sb, standby_razon: p.sb ? p.sbr : null, standby_desde: p.sb ? p.sbd : null, standby_por: p.sb ? S.yo : null }).eq('id', p.id)),
  estadoProyecto: p => q(SB.from('proyectos').update({ estado: p.est, fter: p.est === 'Terminado' ? (p.fter || HOY) : null, ...(p.est === 'Terminado' ? {} : { imp_frec: null, imp_final: false }) }).eq('id', p.id)),
  impacto: p => q(SB.from('proyectos').update({ imp_frec: p.imp.frec || null, imp_medio: p.imp.medio || null, imp_quien: p.imp.quien || null, imp_com: p.imp.com || null, imp_valor: p.imp.valor || null, imp_impl: p.imp.impl || null, imp_final: !!p.imp.final, imp_por: S.yo, imp_ffin: p.imp.final ? HOY : null }).eq('id', p.id)),
  actividad: (a, nuevo) => {
    const row = { proyecto_id: a.p, titulo: a.t, responsable: a.r, supervisor: a.sup || a.r, inicio: a.ini || a.f, entrega: a.f, hora: a.h || '17:00', entregable: a.ent || null, ubicacion: a.ubi || null, notas: a.notas || null, estado: a.st, requiere_val: !!a.val, modulo: a.mod ?? null };
    if (!nuevo) { if (!gestionaAct(a)) { delete row.proyecto_id; delete row.responsable; delete row.requiere_val; } else if (!PERS[S.yo].admin) delete row.proyecto_id; }
    return nuevo ? q(SB.from('actividades').insert({ id: a.id, ...row })) : q(SB.from('actividades').update(row).eq('id', a.id));
  },
  orden: a => q(SB.from('actividades').update({ orden: a.o }).eq('id', a.id)),
  estado: (tabla, id, estado, extra = {}) => q(SB.from(tabla).update({ estado, ...extra }).eq('id', id)),
  ajuste: (j, campo, id) => q(SB.from('ajustes').insert({ id: j.id, [campo]: id, solicitado_por: S.yo, fecha: j.f, comentario: j.com, del_area: !!j.area })),
  ajusteFechas: j => q(SB.from('ajustes').update({ inicio: tsz(j.ini), fin: tsz(j.fin) }).eq('id', j.id)),
  individual: (a, nuevo) => {
    const row = { titulo: a.t, area: a.area, solicitante: a.sol, responsable: a.r, requiere_sup: !!a.sup, autoriza: a.sup ? a.aut : null, fsol: tsz(a.fsolH), fentrega: tsz(a.fH), notas: a.notas || null };
    if (!PERS[S.yo].admin && !nuevo) { delete row.responsable; delete row.requiere_sup; delete row.autoriza; }
    return nuevo ? q(SB.from('individuales').insert({ id: a.id, estado: 'Pendiente', ...row })) : q(SB.from('individuales').update(row).eq('id', a.id));
  },
  entregaInd: a => q(SB.from('individuales').update({ entregado: a.ent, medio: a.medio, ubicacion: a.ubi, fdone: tsz(a.doneH), estado: a.st }).eq('id', a.id)),
  innovacion: (n, nuevo) => {
    const row = { nombre: n.n, tarea: n.tarea, objetivo: n.obj, semana: n.sem, ahorro_est: n.ahorroE, estado: n.est, subtareas: n.sub, avances: n.av, fb: n.fb || null };
    return nuevo ? q(SB.from('innovaciones').insert({ id: n.id, perfil_id: S.yo, ...row })) : q(SB.from('innovaciones').update(row).eq('id', n.id));
  },
  comentarioInn: (n, t) => q(SB.from('innovacion_comentarios').insert({ innovacion_id: n.id, perfil_id: S.yo, texto: t })),
  iniciativa: (i, nuevo) => { const row = { trimestre: i.t, nombre: i.n, objetivo: i.obj, kpi: i.kpi, meta: i.meta, color: i.c }; return nuevo ? q(SB.from('iniciativas').insert({ id: i.id, ...row })) : q(SB.from('iniciativas').update(row).eq('id', i.id)); },
  borrarProyecto: async p => {
    await q(SB.from('proyectos').delete().eq('id', p.id));
    if (p.foto && p.foto.includes('/portadas/')) SB.storage.from('portadas').remove([p.foto.split('/portadas/')[1]]).then(() => { }, () => { });
  },
  borrarIniciativa: i => q(SB.from('iniciativas').delete().eq('id', i.id)),
  accion: (i, x, nuevo, orden) => {
    if (!PERS[S.yo].admin) return q(SB.from('ini_acciones').update({ felab: x.fel || null, obtenido: x.obt || null }).eq('id', x.id));
    const row = { iniciativa_id: i.id, accion: x.a, responsable: x.r, limite: x.lim, resultado: x.res, felab: x.fel || null, obtenido: x.obt || null, cumplio: x.ok, orden: orden || 0 };
    return nuevo ? q(SB.from('ini_acciones').insert({ id: x.id, ...row })) : q(SB.from('ini_acciones').update(row).eq('id', x.id));
  },
  borrarAccion: x => q(SB.from('ini_acciones').delete().eq('id', x.id)),
  programa: (g, nuevo) => {
    const row = { nombre: g.n, cliente: g.cli, institucion: g.inst, color: g.c, horas: g.horas, grupos: g.grupos, por_sesiones: !!g.porSes, n_sesiones: g.nSes || 0, estado: g.est || 'En curso', modulos: g.mods.map(m => ({ n: m.n, ini: m.ini, fin: m.fin, ses: m.ses || [], profs: m.profs || [] })) };
    return nuevo ? q(SB.from('programas').insert({ id: g.id, ...row })) : q(SB.from('programas').update(row).eq('id', g.id));
  },
  perfilPropio: p => q(SB.from('perfiles').update({ nombre: p.n, color: p.c }).eq('id', S.yo)),
  perfilAdmin: (k, p) => q(SB.rpc('actualizar_perfil', { p: k, p_rol: p.rol, p_tipo: p.t, p_activo: !p.off, p_area: p.t === 'area' ? p.area : null })),
  config: () => q(SB.from('config').update({ metas: META, hora_agenda: CFG.horaAgenda, hora_rep: CFG.horaRep, notif: CFG.notif, updated_at: new Date().toISOString() }).eq('id', 1)),
  catalogoAgregar: (tipo, valor, orden) => q(SB.from('catalogos').insert({ tipo, valor, orden })),
  catalogoQuitar: (tipo, valor) => q(SB.from('catalogos').delete().eq('tipo', tipo).eq('valor', valor)),
  funcion: async (nombre, body) => { const { data, error } = await SB.functions.invoke(nombre, { body });
    if (error) { let m = error.message, st = error.context && error.context.status; try { const j = await error.context.clone().json(); m = j.error || j.message || j.msg || m; } catch (e) { try { m = (await error.context.text()) || m; } catch (x) { } }
      const pista = st === 401 ? ' Revisa que la función tenga desactivado "Verify JWT".' : st === 404 ? ` La función "${nombre}" no está publicada con ese nombre.` : '';
      throw new Error(`${m}${st ? ` (código ${st})` : ''}.${pista}`); }
    if (data && data.error) throw new Error(data.error); return data; }
};
const CAT_TIPO = { 'Tipos de proyecto': 'tipo_proyecto', 'Instituciones': 'institucion', 'Áreas solicitantes': 'area', 'Medios de entrega': 'medio_entrega', 'Medios de retroalimentación': 'medio_retro' };

/* ---------- Tiempo en plataforma ----------
   Cuenta el tiempo real que la plataforma permanece abierta, aunque esté minimizada o en el Dock:
   en cada latido se envía el tiempo transcurrido desde el anterior (el servidor evita duplicar entre dispositivos). */
let latido = null, ultimoPulso = Date.now(), enviandoPulso = false;
function pulsoTiempo() {
  if (!S.yo || !PERS[S.yo] || PERS[S.yo].ext || enviandoPulso) return;
  const ahora = Date.now(), seg = Math.round((ahora - ultimoPulso) / 1000);
  if (seg < 20) return;
  enviandoPulso = true;
  SB.rpc('sumar_tiempo', { p_segundos: seg }).then(r => { if (!r || !r.error) ultimoPulso = ahora; }, () => { }).finally(() => { enviandoPulso = false; });
}
function iniciarTiempo() {
  if (latido || !PERS[S.yo] || PERS[S.yo].ext) return;
  ultimoPulso = Date.now();
  latido = setInterval(pulsoTiempo, 60000);
  ['visibilitychange', 'focus', 'pageshow', 'online'].forEach(ev => window.addEventListener(ev, pulsoTiempo));
}

/* ---------- Cambios en vivo ---------- */
const TABLAS_VIVO = ['perfiles', 'config', 'catalogos', 'proyectos', 'proyecto_equipo', 'actividades', 'ajustes', 'ext_revisiones', 'individuales', 'reportes_cierre', 'innovaciones', 'innovacion_comentarios', 'iniciativas', 'ini_acciones', 'programas'];
let tRecarga = null, recargaPendiente = false;
const fichaAbierta = () => document.getElementById('sheet').classList.contains('on');
const escribiendo = () => { const a = document.activeElement; return !!(a && a.closest && a.closest('#main') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
function programarRecarga() {
  clearTimeout(tRecarga);
  tRecarga = setTimeout(() => { if (!S.yo) return; if (fichaAbierta() || escribiendo()) { recargaPendiente = true; return; } recargaPendiente = false; recargar(); }, 600);
}
function trasCerrarFicha() { if (recargaPendiente) programarRecarga(); }
function enVivo() {
  try {
    const ch = SB.channel('id-cambios');
    TABLAS_VIVO.forEach(t => ch.on('postgres_changes', { event: '*', schema: 'public', table: t }, programarRecarga));
    ch.subscribe();
  } catch (e) { console.warn('tiempo real', e); }
  document.addEventListener('focusout', () => { if (recargaPendiente) setTimeout(programarRecarga, 300); });
}

/* ---------- Notificaciones push: registrar el dispositivo ---------- */
async function activarPush(pedir) {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !CONF.vapidPublicKey) return false;
    if (Notification.permission === 'denied') return false;
    if (Notification.permission !== 'granted') { if (!pedir) return false; if (await Notification.requestPermission() !== 'granted') return false; }
    const reg = await navigator.serviceWorker.ready;
    const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(CONF.vapidPublicKey) });
    const j = sub.toJSON();
    await SB.from('push_suscripciones').upsert({ perfil_id: S.yo, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: 'endpoint' });
    return true;
  } catch (e) { console.warn('push', e); return false; }
}

async function estadoPush() {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return 'Este navegador no admite notificaciones. En iPhone, abre la plataforma desde el ícono de tu pantalla de inicio.';
    if (Notification.permission === 'denied') return 'Las notificaciones están bloqueadas para este sitio en el navegador o en el sistema.';
    const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    return sub && Notification.permission === 'granted' ? 'Notificaciones activas en este dispositivo.' : 'Este dispositivo todavía no tiene las notificaciones activadas.';
  } catch (e) { return 'No se pudo revisar el estado de las notificaciones.'; }
}

/* ---------- Acceso ---------- */
const HASH0 = location.hash;
const authBox = document.getElementById('auth');
function pantallaAcceso(modo, msg) {
  document.body.classList.add('sin-sesion');
  const t = { entrar: ['Entrar', 'Escribe tu correo y contraseña.'], olvido: ['Recuperar contraseña', 'Te enviaremos un correo para crear una nueva contraseña.'], crear: ['Crea tu contraseña', 'Elige una contraseña para entrar a la plataforma.'] }[modo];
  authBox.innerHTML = `<div class="au-card"><div class="au-logo"><img src="icono-v2-192.png" alt=""></div><h1>Innovación &amp; Disrupción</h1><p class="au-sub">Grupo Exponencial</p>
    <h2>${t[0]}</h2><p class="au-tx">${t[1]}</p>${msg ? `<div class="au-msg">${esc(msg)}</div>` : ''}
    ${modo === 'crear' ? '<label class="f"><span>Nueva contraseña</span><input class="in" type="password" id="ap1" autocomplete="new-password" minlength="8"></label><label class="f"><span>Confirma la contraseña</span><input class="in" type="password" id="ap2" autocomplete="new-password"></label>'
      : `<label class="f"><span>Correo</span><input class="in" type="email" id="ae" autocomplete="email" value="${esc(localStorage.getItem('id-email') || '')}"></label>${modo === 'entrar' ? '<label class="f"><span>Contraseña</span><input class="in" type="password" id="ap" autocomplete="current-password"></label>' : ''}`}
    <button class="btn dark au-btn" id="ago">${modo === 'entrar' ? 'Entrar' : modo === 'olvido' ? 'Enviar correo' : 'Guardar y entrar'}</button>
    ${modo === 'entrar' ? '<p class="au-tx" style="text-align:center;margin-top:4px">¿Olvidaste tu contraseña? Pide a la administradora que la restablezca.</p>' : ''}</div>`;
  const g = x => document.getElementById(x);
  const go = async () => {
    const b = g('ago'); b.disabled = true;
    try {
      if (modo === 'entrar') { const email = g('ae').value.trim(); localStorage.setItem('id-email', email); const { error } = await SB.auth.signInWithPassword({ email, password: g('ap').value }); if (error) throw new Error(/invalid/i.test(error.message) ? 'Correo o contraseña incorrectos.' : error.message); await entrar(); return; }
      if (modo === 'olvido') { const { error } = await SB.auth.resetPasswordForEmail(g('ae').value.trim(), { redirectTo: CONF.siteUrl }); if (error) throw error; pantallaAcceso('entrar', 'Listo. Revisa tu correo para crear una nueva contraseña.'); return; }
      if (modo === 'crear') { const p1 = g('ap1').value, p2 = g('ap2').value; if (p1.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.'); if (p1 !== p2) throw new Error('Las contraseñas no coinciden.'); const { error } = await SB.auth.updateUser({ password: p1 }); if (error) throw error; history.replaceState(null, '', location.pathname); await entrar(); }
    } catch (e) { pantallaAcceso(modo, e.message); }
  };
  g('ago').onclick = go; authBox.querySelectorAll('input').forEach(i => i.onkeydown = e => { if (e.key === 'Enter') go(); });
  if (g('aolv')) g('aolv').onclick = () => pantallaAcceso('olvido');
  if (g('aent')) g('aent').onclick = () => pantallaAcceso('entrar');
}
async function entrar() {
  const { data: { session } } = await SB.auth.getSession();
  if (!session) return pantallaAcceso('entrar');
  S.yo = session.user.id;
  try { await cargar(); } catch (e) { console.error(e); return pantallaAcceso('entrar', 'No se pudo cargar la información: ' + e.message); }
  if (!PERS[S.yo]) { await SB.auth.signOut(); return pantallaAcceso('entrar', 'Tu usuario no tiene perfil en la plataforma. Pide a la administradora que te invite.'); }
  if (PERS[S.yo].off) { await SB.auth.signOut(); return pantallaAcceso('entrar', 'Tu usuario está desactivado. Contacta a la administradora.'); }
  document.body.classList.remove('sin-sesion'); authBox.innerHTML = '';
  render(); iniciarTiempo(); enVivo(); activarPush(false);
}
async function salir() { await SB.auth.signOut(); location.reload(); }
async function iniciar() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  const invita = /type=(invite|recovery|signup)/.test(HASH0) && false;
  SB.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') pantallaAcceso('entrar'); });
  const { data: { session } } = await SB.auth.getSession();
  if (session && invita) return pantallaAcceso('crear');
  if (/error_description=/.test(HASH0)) return pantallaAcceso('entrar', 'El enlace ya expiró o no es válido. Pide que te reenvíen el acceso.');
  await entrar();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.yo) programarRecarga(); });
  window.addEventListener('focus', () => { if (S.yo) programarRecarga(); });
  setInterval(() => { if (S.yo) programarRecarga(); }, 60000);
}

/* ---------- Fotos de perfil ---------- */
function prepararFoto(file) {
  return new Promise((res, rej) => {
    if (!file || !/^image\//.test(file.type)) return rej(new Error('Elige una imagen JPG o PNG.'));
    if (file.size > 12 * 1024 * 1024) return rej(new Error('La imagen es demasiado grande (máximo 12 MB).'));
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 400;
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 400, 400); URL.revokeObjectURL(url);
      c.toBlob(b => b ? res(b) : rej(new Error('No se pudo procesar la imagen.')), 'image/jpeg', 0.85); };
    img.onerror = () => rej(new Error('No se pudo leer la imagen.')); img.src = url;
  });
}
async function subirFoto(k, blob) {
  const path = `${k}/foto-${Date.now()}.jpg`;
  const { error } = await SB.storage.from('avatares').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
  if (error) throw error;
  const urlNueva = SB.storage.from('avatares').getPublicUrl(path).data.publicUrl;
  const previa = PERS[k] && PERS[k].foto;
  await q(SB.rpc('poner_foto', { p: k, p_url: urlNueva }));
  if (PERS[k]) PERS[k].foto = urlNueva;
  if (previa && previa.includes('/avatares/')) SB.storage.from('avatares').remove([previa.split('/avatares/')[1]]).then(() => { }, () => { });
}
async function quitarFoto(k) {
  const previa = PERS[k] && PERS[k].foto;
  await q(SB.rpc('poner_foto', { p: k, p_url: null }));
  if (PERS[k]) PERS[k].foto = null;
  if (previa && previa.includes('/avatares/')) SB.storage.from('avatares').remove([previa.split('/avatares/')[1]]).then(() => { }, () => { });
}
const fotoCampo = (k, id, nota) => `<div class="f full fotof"><span>Foto de perfil</span><div class="fotoup">${k && PERS[k] ? av(k, 64) : `<span class="av fotoprev" id="${id}prev" style="width:64px;height:64px;background:#CED8CB"></span>`}
  <div><input type="file" id="${id}" accept="image/jpeg,image/png,image/webp" hidden><button type="button" class="btn sm" data-foto="${id}">${k && PERS[k] && PERS[k].foto ? 'Cambiar foto' : 'Subir foto'}</button>${k && PERS[k] && PERS[k].foto ? ` <button type="button" class="btn sm" id="${id}del" style="color:var(--bad)">Quitar</button>` : ''}<small class="sub" style="display:block;margin-top:4px">${nota || 'JPG o PNG. Se recorta en cuadrado automáticamente.'}</small></div></div></div>`;
function enlazarFoto(id, alElegir) {
  const inp = document.getElementById(id); if (!inp) return;
  document.querySelector(`[data-foto="${id}"]`).onclick = () => inp.click();
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const blob = await prepararFoto(f); await alElegir(blob, URL.createObjectURL(blob)); } catch (e) { toast(e.message); } inp.value = ''; };
}

/* ---------- Fotos de portada (proyectos y programas) ---------- */
function prepararPortada(file) {
  return new Promise((res, rej) => {
    if (!file || !/^image\//.test(file.type)) return rej(new Error('Elige una imagen JPG o PNG.'));
    if (file.size > 15 * 1024 * 1024) return rej(new Error('La imagen es demasiado grande (máximo 15 MB).'));
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const W = 1200, H = 600, r = Math.max(W / img.width, H / img.height), w = W / r, h = H / r, c = document.createElement('canvas'); c.width = W; c.height = H;
      c.getContext('2d').drawImage(img, (img.width - w) / 2, (img.height - h) / 2, w, h, 0, 0, W, H); URL.revokeObjectURL(url);
      c.toBlob(b => b ? res(b) : rej(new Error('No se pudo procesar la imagen.')), 'image/jpeg', 0.82); };
    img.onerror = () => rej(new Error('No se pudo leer la imagen.')); img.src = url;
  });
}
async function subirPortada(tabla, item, blob) {
  const path = `${tabla}/${item.id}/portada-${Date.now()}.jpg`;
  const { error } = await SB.storage.from('portadas').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
  if (error) throw error;
  const url = SB.storage.from('portadas').getPublicUrl(path).data.publicUrl, previa = item.foto;
  await q(SB.from(tabla).update({ foto: url }).eq('id', item.id));
  item.foto = url;
  if (previa && previa.includes('/portadas/')) SB.storage.from('portadas').remove([previa.split('/portadas/')[1]]).then(() => { }, () => { });
}
async function quitarPortada(tabla, item) {
  const previa = item.foto;
  await q(SB.from(tabla).update({ foto: null }).eq('id', item.id));
  item.foto = null;
  if (previa && previa.includes('/portadas/')) SB.storage.from('portadas').remove([previa.split('/portadas/')[1]]).then(() => { }, () => { });
}
const ICO_IMG = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M21 17l-5-5-8 7"/></svg>';
const portadaCampo = (id, titulo, url) => `<div class="f full fotof"><span>${titulo}</span><div class="portup"><div class="portprev" id="${id}prev" style="${url ? `background-image:url('${esc(url)}')` : ''}">${url ? '' : ICO_IMG}</div>
  <div><input type="file" id="${id}" accept="image/jpeg,image/png,image/webp" hidden><button type="button" class="btn sm" data-foto="${id}">${url ? 'Cambiar foto' : 'Subir foto'}</button>${url ? ` <button type="button" class="btn sm" id="${id}del" style="color:var(--bad)">Quitar</button>` : ''}<small class="sub" style="display:block;margin-top:4px">JPG o PNG. Se recorta en formato horizontal y se guarda al dar clic en Guardar.</small></div></div></div>`;
function enlazarPortada(id, estado) {
  const inp = document.getElementById(id); if (!inp) return;
  const pv = () => document.getElementById(id + 'prev');
  document.querySelector(`[data-foto="${id}"]`).onclick = () => inp.click();
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const b = await prepararPortada(f); estado.blob = b; estado.quitar = false; const u = URL.createObjectURL(b); estado.prev = u; pv().style.backgroundImage = `url('${u}')`; pv().innerHTML = ''; document.querySelector(`[data-foto="${id}"]`).textContent = 'Cambiar foto'; } catch (e) { toast(e.message); } inp.value = ''; };
  const del = document.getElementById(id + 'del'); if (del) del.onclick = () => { estado.blob = null; estado.quitar = true; estado.prev = null; pv().style.backgroundImage = ''; pv().innerHTML = ICO_IMG; del.remove(); };
}
async function guardarPortada(tabla, item, estado) { if (estado.blob) await subirPortada(tabla, item, estado.blob); else if (estado.quitar && item.foto) await quitarPortada(tabla, item); }
const fondoFoto = (url, fuerte) => url ? `;background:linear-gradient(180deg,rgba(26,63,43,${fuerte ? '.08' : '.05'}),rgba(26,63,43,${fuerte ? '.35' : '.45'})),url('${esc(url)}') center/cover` : '';
const KPI_K = { 'Cumplimiento en fecha': 'k1', 'Salud del portafolio': 'k2', 'Tasa de implementación': 'k3', 'Impacto validado': 'k4' };
function kpiActual(nombre) { const k = KPI_K[nombre]; if (!k) return ''; const mo = FD.mo; FD.mo = 0; const D = calcDash(); FD.mo = mo; const x = D[k], sin = k === 'k2' ? !x.activos : !x.b; return sin ? 'sin datos este mes' : `${x.v}% este mes · meta ${META[k]}%`; }
function elegirDestino() {
  const act = PROY.filter(p => p.est === 'Activo' && puedeAgregarAct(p));
  openSheet(`<div class="sh-h"><h2>Nueva actividad</h2>${X}</div><p class="sub">Elige dónde registrarla.</p>
    <div class="mas-l"><button data-dest="ind"><svg viewBox="0 0 24 24"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg><span>Actividad individual</span><em>›</em></button>
    ${act.map(p => `<button data-dest="${p.id}"><i style="width:12px;height:12px;border-radius:4px;background:${p.c};display:inline-block"></i><span>${esc(p.n)}</span><em>›</em></button>`).join('')}</div>
    ${act.length ? '' : '<p class="sub" style="margin-top:10px">No hay proyectos activos; puedes registrar una actividad individual o crear un proyecto.</p>'}`);
  document.querySelectorAll('[data-dest]').forEach(b => b.onclick = () => { const d = b.dataset.dest; if (d === 'ind') indForm(); else actividadForm(PROY.find(p => p.id === d)); });
}
function borrarProyecto(p) {
  const acts = A.filter(a => a.p === p.id), nAj = acts.reduce((n, a) => n + (a.aj || []).length, 0);
  openSheet(`<div class="sh-h"><h2>Eliminar proyecto</h2>${X}</div>
    <div class="delbox"><b>${esc(p.n)}</b><p>Se eliminará definitivamente el proyecto junto con <b>${acts.length} actividad(es)</b>, <b>${nAj} ajuste(s)</b> registrados, su historial de revisiones y su foto. Esta acción no se puede deshacer.</p></div>
    <label class="f full"><span>Para confirmar, escribe ELIMINAR</span><input class="in" id="delc" autocomplete="off" placeholder="ELIMINAR"></label>
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn" id="delok" disabled style="background:var(--bad);border-color:var(--bad);color:#fff">Eliminar definitivamente</button></div>`);
  const c = document.getElementById('delc'), b = document.getElementById('delok');
  c.oninput = () => { b.disabled = c.value.trim().toUpperCase() !== 'ELIMINAR'; };
  b.onclick = async () => {
    b.disabled = true; b.textContent = 'Eliminando…';
    const ok = await guardar(() => DB.borrarProyecto(p));
    if (!ok) { closeSheet(); return; }
    PROY.splice(PROY.indexOf(p), 1); for (let i = A.length - 1; i >= 0; i--) if (A[i].p === p.id) A.splice(i, 1);
    closeSheet(); render(); toast(`Se eliminó "${p.n}".`);
  };
}

/* ===== v1.8 · Programas, Gestión, Académico, solicitudes, programas como proyecto y plantilla de profesores ===== */
/* =====================================================================
   PROGRAMAS · catálogo, aperturas por generación, calendario general y
   checklist de plataforma (Schoology). Datos iniciales: estimador ideal
   UVM + calendarios de generaciones activas (UVM e IBERO).
   ===================================================================== */
const PINSTS = ['UVM B2C', 'UVM Carrusel', 'IBERO', 'IADA', 'Exponencial B2B', 'UVM B2B'];
const PICOL = { 'UVM B2C': '#C8102E', 'UVM Carrusel': '#A50F2D', 'IBERO': '#6B2C91', 'IADA': '#0E7C86', 'Exponencial B2B': '#1F5FBF', 'UVM B2B': '#D9414F' };
const MARCAS = [
  { k: 'UVM', n: 'UVM', d: 'Universidad del Valle de México · B2C, Carrusel y B2B', c: '#C8102E' },
  { k: 'IBERO', n: 'IBERO', d: 'IBERO Puebla · Educación Continua', c: '#6B2C91' },
  { k: 'Exponencial', n: 'Exponencial', d: 'Grupo Exponencial · programas B2B', c: '#1F5FBF' },
  { k: 'IADA', n: 'IADA', d: 'Instituto IADA', c: '#0E7C86' }];
const marcaDe = i => /^UVM/.test(i) ? 'UVM' : i === 'IBERO' ? 'IBERO' : /^Exponencial/.test(i) ? 'Exponencial' : i === 'IADA' ? 'IADA' : i;
const colorDe = i => PICOL[i] || (MARCAS.find(m => m.k === marcaDe(i)) || { c: '#2A6243' }).c;
const IMG = { cov: {}, logo: {} };
const logoDe = i => IMG.logo[marcaDe(i)] || null;
// Tipos de fecha en tonos verdes: versión oscura (fondos claros) y clara (calendario verde)
const PTCOL = { 'Apertura del programa': '#1F5337', 'Visualización en plataforma': '#5E9A22', 'Sesión plenaria': '#2E8B57', 'Sesión de seguimiento': '#4F7A1C', 'Sesión informativa': '#1F7F6A', 'Sesión de mentoría': '#6B7F1A', 'Sesión de benchmarking': '#857A1A' };
const PTCOL_L = { 'Apertura del programa': '#F1FADF', 'Visualización en plataforma': '#B9E07F', 'Sesión plenaria': '#7FD6A4', 'Sesión de seguimiento': '#A6D35A', 'Sesión informativa': '#6FD3BD', 'Sesión de mentoría': '#D4E38A', 'Sesión de benchmarking': '#E6D27A' };
const tcol = t => PTCOL[t] || '#557A62';
const tcolL = t => PTCOL_L[t] || '#B7CBB9';
const TCORTO = { 'Apertura del programa': 'Apertura', 'Visualización en plataforma': 'Visualización', 'Sesión plenaria': 'Plenaria', 'Sesión de seguimiento': 'Seguimiento', 'Sesión informativa': 'Informativa', 'Sesión de mentoría': 'Mentoría', 'Sesión de benchmarking': 'Benchmarking' };
const tcorto = t => TCORTO[t] || t.replace(/^Sesi[oó]n( de)? /i, '');
const ESTRUCT = ['Módulos', 'Bloques', 'Sesiones'];
const SES_TIPOS = ['Sesión plenaria', 'Sesión de seguimiento', 'Sesión informativa', 'Sesión de mentoría', 'Sesión de benchmarking'];
const esSesion = t => !['Apertura del programa', 'Visualización en plataforma'].includes(t);
const grupoInst = i => i === 'UVM B2C' || i === 'UVM Carrusel' ? 'UVM B2C y UVM Carrusel' : i;
const pgRO = () => { const u = PERS[S.yo]; if (!u || u.ext) return true; return !(u.admin || (typeof esGes === 'function' && esGes(S.yo)) || PG.coord === S.yo); };
const PG = { feed: [], ok: {}, pub: {}, view: 'home', mo: 0, ft: '', fi: '', fq: '', cq: '', ci: '', cmodo: 'gal', ag: null, coord: null, chk: {}, abiertas: {} };
const CATP = [], GENS = [];

// ---------- utilidades de fecha ----------
const dOf = s => new Date(s + 'T12:00:00');
const pDias = (a, b) => Math.round((dOf(b) - dOf(a)) / 864e5);
const mesDe = s => s.slice(0, 7);
const mesNombre = m => mesL(m + '-01');
const DSEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const flarga = s => `${DSEM[dOf(s).getDay()]} ${fs(s)}`;
const sumaMeses = (s, n) => { const d = dOf(s), dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const ult = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(dia, ult)); return iso(d); };
const mismoDiaSemana = (orig, nueva) => { const w0 = dOf(orig).getDay(), w1 = dOf(nueva).getDay(); let k = (w0 - w1 + 7) % 7; if (k > 3) k -= 7; return add(nueva, k); };

// ---------- plantilla de checklist (estándar configurable) ----------
const OPC_DEF = { banner: 1, video: 1, kick: 1, carta: 1, calendario: 1, req: 1, cvp: 1, admin: 1, acceso: 1, manual: 1, cv: 1, material: 1, bench: 0, eval: 1, lectura: 1, tarea: 1, foro: 1, grab: 1, adicional: 0, final: 0, cert: 0, cierre: 0 };
const OPC_TXT = {
  ini: [['banner', 'Banner de bienvenida'], ['video', 'Video de bienvenida'], ['kick', 'Grabación del Kick Off']],
  car: [['carta', 'Parámetros del programa · Carta compromiso'], ['calendario', 'Calendario global de la generación'], ['req', 'Requerimientos y créditos'], ['cvp', 'CV de la plantilla académica'], ['admin', 'Carpeta administrativa (guías de pago y directorio)']],
  mod: [['acceso', 'Acceso a clases'], ['manual', 'Manual del participante'], ['cv', 'CV del profesor'], ['material', 'Material del profesor'], ['bench', 'Benchmarking'], ['eval', 'Evaluación conceptual'], ['lectura', 'Reporte de lectura (lectura + evaluación)'], ['tarea', 'Tarea del profesor'], ['foro', 'Foro de discusión'], ['grab', 'Grabaciones de las sesiones sincrónicas'], ['adicional', 'Material adicional']],
  cie: [['final', 'Trabajo final'], ['cert', 'Proceso de certificación'], ['cierre', 'Grabación de la sesión de cierre']],
};
const nomProf = p => [p && p.n, p && p.a].filter(Boolean).join(' ').trim();
function genTpl(p) {
  const o = { ...OPC_DEF, ...(p.opc || {}) }, N = p.nom, inst = p.inst.startsWith('UVM') ? 'UVM' : p.inst;
  const profs = (p.mismo ? [p.profs[0]] : p.profs).map(x => typeof x === 'string' ? x : nomProf(x)).filter(Boolean);
  const sec = [];
  sec.push({ k: 'ini', s: 'Inicio', it: [o.banner && ['Banner', 'BIENVENIDOS'], o.video && ['Video', `Bienvenida ${inst}`], o.kick && ['Link', `Sesión Kick Off - ${N} (grabación)`]].filter(Boolean) });
  const car = [];
  if (o.carta) car.push(['PDF para subir', 'Parámetros del Programa › Carta Compromiso']);
  if (o.calendario) car.push(['PDF', `Calendario Global › Calendario - ${N} (generación en curso)`]);
  if (o.req) car.push(['PDF', `Requerimientos y Créditos › Requerimientos y Créditos - ${N}`]);
  if (o.cvp) [...new Set(profs)].forEach(x => car.push(['PDF', `CV de Plantilla › CV ${x}`]));
  if (o.cvp && p.coord && p.coord.si) car.push(['PDF', `CV de Plantilla › CV ${nomProf(p.coord)} (coordinación)`]);
  if (o.admin) car.push(['PDF', 'Carpeta Administrativa › Guía para transferencia bancaria'], ['PDF', 'Carpeta Administrativa › Guía para cargos con tarjeta'], ['PDF', `Carpeta Administrativa › Directorio ${inst}`]);
  sec.push({ k: 'car', s: 'Carpetas', it: car });
  const uni = p.est === 'Bloques' ? 'B' : p.est === 'Sesiones' ? 'S' : 'M';
  p.units.forEach((u, i) => {
    const k = `${uni}${i + 1}`, pr = p.mismo ? profs[0] : profs[i], it = [];
    if (o.acceso) it.push(['Link', 'Acceso a clases']);
    if (o.manual) it.push(['PDF', `Manual del participante ${N} - ${k}`]);
    if (o.cv && pr) it.push(['PDF', `CV ${pr}`]);
    if (o.material) it.push(['PDF', `Material del Profesor ${N} - ${k}`]);
    if (o.bench) it.push(['PDF', `Benchmarking - ${k}`]);
    if (o.eval) it.push(['Evaluación abierta', 'Evaluación Conceptual']);
    if (o.lectura) it.push(['PDF', 'Reporte de Lectura › Lectura'], ['Evaluación', 'Reporte de Lectura › Evaluación']);
    if (o.tarea) it.push(['PDF para subir', 'Tarea del Profesor']);
    if (o.foro) it.push(['Foro', 'Foro de Discusión']);
    if (o.grab) (p.ses || []).forEach(s => { for (let j = 1; j <= (+s.n || 0); j++) it.push(['Video', `${s.t} › Grabación · ${s.t} ${j} · ${k}`]); });
    if (o.adicional) it.push(['PDF', 'Material adicional']);
    sec.push({ k: 'mod', s: u.u || `${p.est.replace(/s$/, '')} ${i + 1}`, t: u.n, it });
  });
  if (o.final) sec.push({ k: 'cie', s: 'Trabajo final', t: 'Trabajo final', it: [['PDF para subir', 'Trabajo final'], ['PDF para subir', 'Evidencias del proceso final']] });
  if (o.cert) sec.push({ k: 'cie', s: 'Proceso de certificación', t: 'Proceso de certificación', it: [['PDF para subir', 'Cuestionario ICCN'], ['PDF para subir', 'Requerimientos de fotografía'], ['PDF para subir', 'Formato de registro']] });
  if (o.cierre) sec.push({ k: 'cie', s: 'Sesiones de cierre', t: 'Sesiones de cierre', it: [['Video', 'Grabación · Sesión de cierre']] });
  return sec;
}
const tplDe = p => p.tpl || genTpl(p);
const totalTpl = sec => sec.reduce((n, s) => n + s.it.length, 0);
const ckK = (s, it) => `${s.s}|${it[0]}|${it[1]}`;
const SEPF = ' › ';
// Agrupa los elementos de una sección: archivos sueltos y carpetas con su contenido
function agrupar(its) {
  const out = [], idx = {};
  its.forEach((x, i) => { const p = x[1].indexOf(SEPF); if (p < 0) { out.push({ i, it: x }); return; }
    const f = x[1].slice(0, p), n = x[1].slice(p + SEPF.length); if (idx[f] == null) { idx[f] = out.length; out.push({ f, files: [] }); } out[idx[f]].files.push({ i, it: x, n }); });
  return out;
}

// ---------- carga inicial ----------
function cargarProgramas() {
  if (CATP.length) return;
  PRG_DATA.cat.forEach(c => CATP.push({ ...c, profs: c.profs.map(x => x || ''), coord: c.coord || { si: false, n: '', a: '' } }));
  const unidad = (p, u) => { const n = u.slice(1); return (p && p.units[+n - 1]) || null; };
  PRG_DATA.gens.forEach(g => {
    const p = CATP.find(x => x.id === g.pid);
    GENS.push({ ...g, id: `${g.pid}-g${g.gen}${g.mod ? '-m' + g.mod : ''}`, n: p ? p.n : g.nom, mes: g.mesFijo || mesAp(g.ap) });
  });
  try { const s = JSON.parse(localStorage.getItem('id-programas-v3') || 'null'); if (s) { Object.assign(PG.chk, s.chk || {}); if (s.coord) PG.coord = s.coord; Object.assign(PG.ok, s.ok || {}); if (Array.isArray(s.feed)) PG.feed.push(...s.feed); Object.assign(PG.pub, s.pub || {}); (s.nuevosP || []).forEach(p => { if (!CATP.some(x => x.id === p.id)) CATP.push(p); }); (s.nuevasG || []).forEach(g => { if (!GENS.some(x => x.id === g.id)) GENS.push(g); }); Object.entries(s.tpls || {}).forEach(([id, t]) => { const p = CATP.find(x => x.id === id); if (p) { p.tpl = t; p.tplEd = true; } }); } } catch (e) { }
  try { const im = JSON.parse(localStorage.getItem('id-programas-img') || 'null'); if (im) { Object.assign(IMG.cov, im.cov || {}); Object.assign(IMG.logo, im.logo || {}); } } catch (e) { }
  // Avance de ejemplo: lo ya ocurrido está en plataforma; lo próximo, en preparación
  GENS.forEach(g => {
    if (PG.chk[g.id]) return;
    const sec = chkDe(g), st = {}, dias = pDias(g.ap, HOY);
    let semilla = [...g.id].reduce((a, c) => a + c.charCodeAt(0), 0);
    const azar = () => { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; };
    sec.forEach(s => s.it.forEach((it, i) => {
      const k = ckK(s, it), ses = grabEvento(g, it);
      if (ses) { if (ses.f < add(HOY, -2) || (ses.f < HOY && azar() > .45)) st[k] = 1; return; }
      const vis = s.k === 'mod' ? visDe(g, s) : g.ap;
      const lim = vis || g.ap;
      if (lim <= HOY) { if (azar() > .03) st[k] = 1; }
      else if (pDias(HOY, lim) <= 10) { if (azar() > .45) st[k] = 1; }
      else if (pDias(HOY, lim) <= 35 && s.k !== 'mod') { if (azar() > .6) st[k] = 1; }
    }));
    PG.chk[g.id] = st;
  });
  // Ejemplo: aperturas pasadas confirmadas; módulos ya visibles, publicados (casi todos)
  GENS.forEach(g => { if (PG.ok[g.id] == null && g.ap < add(HOY, -3)) PG.ok[g.id] = g.ap; });
  corriendo().forEach(r => { const k = `${r.g.id}|${r.u}`; if (PG.pub[k] == null && r.f < HOY && [...k].reduce((a, c) => a + c.charCodeAt(0), 0) % 9) PG.pub[k] = r.f; });
  if (!PG.coord) PG.coord = Object.keys(PERS).find(k => !PERS[k].admin && !PERS[k].ext) || S.yo;
}
function guardarPG() { try { localStorage.setItem('id-programas-v3', JSON.stringify({ feed: PG.feed.slice(0, 60), chk: PG.chk, ok: PG.ok, pub: PG.pub, coord: PG.coord, nuevosP: CATP.filter(p => p.nuevo), nuevasG: GENS.filter(g => g.nueva), tpls: Object.fromEntries(CATP.filter(p => p.tplEd && !p.nuevo).map(p => [p.id, p.tpl])) })); } catch (e) { } }
function guardarIMG() { try { localStorage.setItem('id-programas-img', JSON.stringify({ cov: Object.fromEntries(Object.entries(IMG.cov).filter(([k]) => k !== '__w')), logo: IMG.logo })); return true; } catch (e) { toast('La imagen es muy pesada para la vista previa; usa una más ligera.'); return false; } }
function leerImagen(file, max = 520) {
  return new Promise((ok, ko) => { const r = new FileReader(); r.onerror = ko; r.onload = () => { const im = new Image(); im.onerror = ko; im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/webp', .9)); }; im.src = r.result; }; r.readAsDataURL(file); });
}
const portada = (p, cls = '') => { const c = colorDe(p.inst), img = IMG.cov[p.id], lg = logoDe(p.inst);
  return img ? `<div class="pgcov has ${cls}" style="--c:${c}"><img src="${img}" alt="Portada de ${esc(p.nom)}"></div>`
    : `<div class="pgcov ${cls}" style="--c:${c}"><span class="pgcov-n">${esc(p.nom)}</span>${lg ? `<img class="pgcov-lg" src="${lg}" alt="">` : `<span class="pgcov-m">${esc(marcaDe(p.inst))}</span>`}</div>`; };
const esCoordSch = k => { try { cargarProgramas(); return PG.coord === k; } catch (e) { return false; } };
const progDe = g => CATP.find(p => p.id === g.pid) || { n: g.nom, nom: g.nom, inst: g.inst, units: [], profs: [], ses: [], est: 'Módulos' };
const etiquetaGen = g => `${g.nom} G${g.gen}${g.mod ? ` · M${g.mod}` : ''}`;

// Checklist de una generación: en carrusel solo Inicio, Carpetas y el módulo que abre
function chkDe(g) {
  const p = progDe(g), sec = tplDe(p);
  if (!g.mod) return sec;
  return sec.filter(s => s.k !== 'mod' || s.s.replace(/\D/g, '') === String(g.mod) && !/t[ée]cnico/i.test(s.s));
}
const visDe = (g, s) => { const n = (s.s.match(/\d+/) || [])[0]; const e = n && g.ev.find(x => x.t === 'Visualización en plataforma' && x.u === 'M' + n); return e ? e.f : null; };
// Une un elemento de grabación con su sesión del calendario
function grabEvento(g, it) {
  if (!/grabaci[oó]n/i.test(it[1]) || /kick off|cierre|demostraciones/i.test(it[1])) return null;
  const m = it[1].match(/Sesi[oó]n(?: de)? (plenaria|seguimiento|informativa|mentor[ií]a|benchmarking|sincr[oó]nica)\s*(\d+)?\s*·\s*[MBS](\d+)/i);
  if (!m) return null;
  const tipo = { plenaria: 'Sesión plenaria', seguimiento: 'Sesión de seguimiento', informativa: 'Sesión informativa', mentoria: 'Sesión de mentoría', 'mentoría': 'Sesión de mentoría', benchmarking: 'Sesión de benchmarking', 'sincrónica': 'Sesión sincrónica', sincronica: 'Sesión sincrónica' }[m[1].toLowerCase()];
  const n = +(m[2] || 1), u = 'M' + m[3];
  return g.ev.find(e => e.t === tipo && e.u === u && (e.n || 1) === n) || null;
}
// Plataforma = todo lo que se sube antes de abrir; las grabaciones de sesiones se siguen aparte
const esGrab = (g, it) => !!grabEvento(g, it);
const cuentaPlat = g => { const st = PG.chk[g.id] || {}; let ok = 0, t = 0; chkDe(g).forEach(s => s.it.forEach(it => { if (esGrab(g, it)) return; t++; if (st[ckK(s, it)]) ok++; })); return [ok, t]; };
const pctChk = g => { const [ok, t] = cuentaPlat(g); return t ? Math.round(ok * 100 / t) : 0; };
const grabsDe = (g, u) => { const out = []; chkDe(g).forEach(s => s.it.forEach(it => { const e = grabEvento(g, it); if (e && (!u || e.u === u)) out.push({ s, it, e }); })); return out.sort((a, b) => a.e.f.localeCompare(b.e.f)); };
const cuentaGrab = (g, u) => { const st = PG.chk[g.id] || {}, l = grabsDe(g, u).filter(x => x.e.f < HOY); return [l.filter(x => st[ckK(x.s, x.it)]).length, l.length]; };
const pctAvance = g => { const fs2 = g.ev.map(e => e.f).filter(Boolean).sort(); if (!fs2.length) return 0; const a = fs2[0], b = fs2[fs2.length - 1]; if (HOY <= a) return 0; if (HOY >= b) return 100; return Math.round(pDias(a, HOY) * 100 / Math.max(1, pDias(a, b))); };
const eventos = () => GENS.flatMap(g => g.ev.filter(e => e.f).map(e => ({ ...e, g })));

// ---------- avisos para Coordinación de Schoology ----------
function avisosHoy(f = HOY) {
  const out = [], man = add(f, 1), sem = add(f, 7), ayer = add(f, -1);
  GENS.forEach(g => {
    if (g.ap === sem) out.push({ c: 'info', t: 'Apertura en una semana', d: `${etiquetaGen(g)} abre el ${flarga(g.ap)}. Verifica que todo esté en orden.`, g });
    if (g.ap === man) {
      out.push({ c: 'warn', t: 'Mañana abre un programa', d: `${etiquetaGen(g)}: revisa Schoology antes de la apertura.`, g });
      const pc = pctChk(g); if (pc < 100) out.push({ c: 'bad', t: 'Recuerda llenar tus checklist de plataforma', d: `${etiquetaGen(g)} abre mañana y su checklist va en ${pc}%.`, g });
    }
  });
  GENS.forEach(g => { if (g.ap <= f && g.ap >= add(f, -7) && !PG.ok[g.id]) out.push({ c: 'bad', t: 'Confirma que todo está en plataforma', d: `${etiquetaGen(g)} abrió el ${flarga(g.ap)} y falta tu confirmación.`, g }); });
  corriendo().forEach(r => { const et = `${etiquetaGen(r.g)} · ${r.u.replace(/^M/, 'Módulo ')}`, k = `${r.g.id}|${r.u}`;
    if (r.f === man) out.push({ c: 'warn', t: 'Mañana se publica un módulo', d: `${et}: revisa que la publicación esté programada en Schoology para el ${flarga(r.f)}.`, g: r.g, u: r.u });
    if (r.f <= f && r.f >= add(f, -14) && !PG.pub[k]) out.push({ c: 'bad', t: 'Confirma que el módulo quedó publicado', d: `${et} se publicó el ${flarga(r.f)}. Revisa Schoology y marca "Módulo publicado".`, g: r.g, u: r.u }); });
  const hoy = eventos().filter(e => e.f === f && esSesion(e.t)).sort((a, b) => (a.h || '').localeCompare(b.h || ''));
  if (hoy.length) out.push({ c: 'ses', t: `Sesiones de hoy · ${hoy.length}`, lista: hoy });
  const ay = eventos().filter(e => e.f === ayer && esSesion(e.t)).sort((a, b) => (a.h || '').localeCompare(b.h || ''));
  if (ay.length) out.push({ c: 'mail', t: `Pide las grabaciones de ayer · ${ay.length}`, d: 'Envía el correo a la coordinación para que compartan las grabaciones de estas sesiones.', lista: ay, cerrado: true });
  const pend = [];
  GENS.forEach(g => { const st = PG.chk[g.id] || {}; chkDe(g).forEach(s => s.it.forEach((it, i) => { const e = grabEvento(g, it); if (e && e.f < f && !st[ckK(s, it)]) pend.push({ g, e, it }); })); });
  if (pend.length) out.push({ c: 'bad', t: `Grabaciones sin subir · ${pend.length}`, d: 'Recordatorio diario hasta que se marquen en el checklist.', pend });
  return out;
}

// ---------- vista principal ----------
function renderProg() {
  cargarProgramas();
  if (PG.view === 'cat') return renderCatalogo();
  if (PG.view === 'ape') return renderAperturas();
  if (PG.view === 'apeg') return renderGrupo();
  if (PG.view === 'apem') return renderMesAp();
  const base = new Date(HOY.slice(0, 8) + '01T12:00:00'); base.setMonth(base.getMonth() + PG.mo);
  const mes = iso(base).slice(0, 7), mesHoy = HOY.slice(0, 7);
  const aMes = GENS.filter(g => g.mes === mesHoy), semFin = add(HOY, 6);
  const sesSem = eventos().filter(e => esSesion(e.t) && e.f >= HOY && e.f <= semFin).length;
  const av = avisosHoy(), pendG = (av.find(a => a.pend) || { pend: [] }).pend.length;
  const promMes = aMes.length ? Math.round(aMes.reduce((n, g) => n + pctChk(g), 0) / aMes.length) : 0;
  const activos = GENS.filter(g => g.ev.some(e => e.f >= HOY)).length;
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Programas</h1><span class="date">${CATP.length} programas en catálogo · ${activos} generaciones activas</span>
      <div class="acts">${pgRO() ? '<span class="pgro">Vista de consulta</span>' : `<button class="btn" id="pgnew"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nuevo programa</button>
        <button class="btn dark" id="pgape"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Aperturas del mes</button>`}</div></div>
    <section class="band pgband"><div class="kp">
      <div class="kpi"><div class="l"><span><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18"/></svg></span>Aperturas de ${MES[+mesHoy.slice(5) - 1]}</div><b>${aMes.length}</b><em>${promMes}% de checklist en promedio</em></div>
      <div class="kpi"><div class="l"><span><svg viewBox="0 0 24 24"><path d="M15 10l4.5-2.5v9L15 14M4 7h11v10H4z"/></svg></span>Sesiones esta semana</div><b>${sesSem}</b><em>del ${fs(HOY)} al ${fs(semFin)}</em></div>
      <div class="kpi"><div class="l"><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>Grabaciones por subir</div><b>${pendG}</b><em>${pendG ? 'recordatorio diario activo' : 'todo al día'}</em></div>
      <div class="kpi"><div class="l"><span><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg></span>Programas en catálogo</div><b>${CATP.length}</b><em>${PINSTS.filter(i => CATP.some(p => p.inst === i)).length} instituciones</em></div>
    </div></section>
    ${mosaicos()}
    <section class="card pgcal"><div class="ch"><h3>Calendario general</h3><span class="sub">Programa, generación y tipo de fecha</span>
      <div class="r pgcal-nav"><button class="ibtn" id="pgprev" aria-label="Mes anterior">‹</button><b>${mesNombre(mes)}</b><button class="ibtn" id="pgnext" aria-label="Mes siguiente">›</button>${PG.mo ? '<button class="btn sm" id="pghoy">Hoy</button>' : ''}</div></div>
      <div class="pgfil"><input class="in" id="pgq" placeholder="Buscar programa o nomenclatura" value="${esc(PG.fq)}">
        <select class="fsel" id="pgfi"><option value="">Institución: todas</option>${PINSTS.map(i => `<option ${PG.fi === i ? 'selected' : ''}>${i}</option>`).join('')}</select>
        <div class="pgtipos">${['', ...Object.keys(TCORTO), 'Otra sesión'].map(t => `<button class="${PG.ft === t ? 'on' : ''}" data-ft="${esc(t)}">${t ? `<i style="--c:${tcolL(t)}"></i>${t === 'Otra sesión' ? t : tcorto(t)}` : 'Todo'}</button>`).join('')}</div></div>
      ${calMes(mes)}</section>
`;
  const g = id => document.getElementById(id);
  if (g('pgnew')) g('pgnew').onclick = () => pgProgramaForm();
  if (g('pgape')) g('pgape').onclick = () => aperturaForm();
  g('pgprev').onclick = () => { PG.mo--; render(); }; g('pgnext').onclick = () => { PG.mo++; render(); };
  if (g('pghoy')) g('pghoy').onclick = () => { PG.mo = 0; render(); };
  g('pgq').oninput = e => { PG.fq = e.target.value; const c = document.querySelector('.pgcal .cg-w'); if (c) c.outerHTML = calMes(mes); enlazarCal(); };
  g('pgfi').onchange = e => { PG.fi = e.target.value; render(); };
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { PG.ft = b.dataset.ft; render(); });
  g('pgcat').onclick = () => { PG.view = 'cat'; render(); };
  g('pgaps').onclick = () => { PG.view = 'ape'; render(); };
  enlazarCal();
}
// Mosaicos de acceso: Catálogo y Aperturas
function mosaicos() {
  const porM = MARCAS.map(m => ({ ...m, n2: CATP.filter(p => marcaDe(p.inst) === m.k).length })).filter(m => m.n2);
  const muestra = ['UVM Carrusel', 'IBERO', 'UVM B2C'].map(i => CATP.find(p => p.inst === i)).filter(Boolean);
  const mesHoy = HOY.slice(0, 7), aMes = GENS.filter(g => g.mes === mesHoy), prox = gruposAp().filter(x => x.mes > mesHoy).sort((a, b) => a.mes.localeCompare(b.mes))[0];
  const pc = aMes.length ? Math.round(aMes.reduce((n, g) => n + pctChk(g), 0) / aMes.length) : 0;
  const listos = aMes.filter(g => PG.ok[g.id]).length, runMes = corriendo().filter(r => r.mes === mesHoy);
  return `<div class="pgtiles">
    <button class="pgtile cat" id="pgcat">
      <div class="pgt-txt"><span class="pgt-k">Catálogo</span><b>Catálogo de programas</b><small>Galería o tabla, búsqueda por nombre o nomenclatura, portadas y edición del checklist de plataforma.</small>
        <div class="pgt-st"><span><b>${CATP.length}</b>programas</span><span><b>${porM.length}</b>instituciones</span><span><b>${CATP.reduce((n, p) => n + totalTpl(tplDe(p)), 0).toLocaleString('es-MX')}</b>elementos de checklist</span></div>
        <div class="pgt-ins">${porM.map(m => `<span style="--c:${m.c}"><i></i>${m.n} · ${m.n2}</span>`).join('')}</div></div>
      <div class="pgt-art" aria-hidden="true">${muestra.map((p, k) => `<span class="pgt-card k${k}" style="--c:${colorDe(p.inst)}">${IMG.cov[p.id] ? `<img src="${IMG.cov[p.id]}" alt="">` : `<em>${esc(p.nom)}</em>`}<small>${esc(p.inst)}</small><i></i><i></i></span>`).join('')}</div>
      <span class="pgt-go">Abrir catálogo <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button>
    <button class="pgtile ape" id="pgaps">
      <div class="pgt-txt"><span class="pgt-k">Aperturas</span><b>Aperturas y checklist</b><small>Programas nuevos y programas corriendo por mes e institución, con su gestión en plataforma.</small>
        <div class="pgt-st"><span><b>${aMes.length}</b>abren en ${MES[+mesHoy.slice(5) - 1]}</span><span><b>${listos}</b>confirmadas en plataforma</span><span><b>${runMes.filter(pubDe).length}/${runMes.length}</b>módulos corriendo publicados</span></div>
        <div class="pgt-ins">${gruposAp().filter(x => x.mes === mesHoy).map(x => `<span style="--c:${colorDe(x.inst.split(' y ')[0])}"><i></i>${esc(x.inst)} · ${x.gens.length}</span>`).join('') || '<span>Sin aperturas este mes</span>'}</div></div>
      <div class="pgt-art ring" aria-hidden="true"><span class="pgt-ring" style="--v:${pc}"><b>${pc}%</b><small>checklist del mes</small></span></div>
      <span class="pgt-go">Ver aperturas <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button>
  </div>`;
}
function avisosCard(av, compacto) {
  const P = PERS[PG.coord] || PERS[S.yo];
  const ic = { info: '◷', warn: '!', bad: '!', ses: '●', mail: '✉' };
  return `<section class="card pgav"><div class="ch"><h3>Avisos de Coordinación de Schoology</h3><span class="sub">${flarga(HOY).replace(/^./, c => c.toUpperCase())} · plataforma y grabaciones</span></div>
    ${av.length ? `<div class="pgav-l">${av.map((a, i) => a.lista ? `<details class="pgav-i ${a.c}" data-avt="${i}" ${(a.cerrado || compacto ? PG.abiertas['av' + i] : PG.abiertas['av' + i] !== false) ? 'open' : ''}><summary><i>${ic[a.c]}</i><b>${a.t}</b><small>${a.d || 'Lista con programa, generación, tipo y número de sesión'}</small></summary>
        <div class="pgses">${a.lista.map(e => `<button class="pgses-r" data-avg="${e.g.id}"><span class="h">${e.h || '—'}</span><span class="dot" style="--c:${tcol(e.t)}"></span><span><b>${esc(e.g.nom)} G${e.g.gen}</b> · ${esc(e.t)}${e.n ? ` ${e.n}` : ''} · ${e.u}<small>${esc(e.g.n)}</small></span></button>`).join('')}</div></details>`
      : a.pend ? `<details class="pgav-i bad" data-avt="${i}" ${PG.abiertas['av' + i] ? 'open' : ''}><summary><i>${ic.bad}</i><b>${a.t}</b><small>${a.d}</small></summary>
        <div class="pgses">${a.pend.slice(0, 40).map(x => `<button class="pgses-r" data-avg="${x.g.id}"><span class="h">${fs(x.e.f)}</span><span class="dot" style="--c:${tcol(x.e.t)}"></span><span><b>${esc(x.g.nom)} G${x.g.gen}</b> · ${esc(x.e.t)}${x.e.n ? ` ${x.e.n}` : ''} · ${x.e.u}<small>Falta marcar la grabación en el checklist</small></span></button>`).join('')}${a.pend.length > 40 ? `<p class="sub">y ${a.pend.length - 40} más</p>` : ''}</div></details>`
      : `<div class="pgav-i ${a.c}" ${a.g ? `data-avg="${a.g.id}${a.u ? '¦' + a.u : ''}" role="button" tabindex="0"` : ''}><i>${ic[a.c]}</i><b>${a.t}</b><small>${esc(a.d)}</small></div>`).join('')}</div>`
      : '<p class="sub">Sin avisos para hoy.</p>'}
    <p class="note pgnote">También llegan por notificación y correo a ${esc(P.n)}: 7 días antes de cada apertura, 1 día antes (en rojo si el checklist no está completo), el día de las sesiones, al día siguiente para pedir grabaciones y a diario mientras falte marcar una grabación.</p></section>`;
}
function filtroEv(e) {
  if (PG.fi && e.g.inst !== PG.fi) return false;
  if (PG.ft) { if (PG.ft === 'Otra sesión') { if (TCORTO[e.t]) return false; } else if (e.t !== PG.ft) return false; }
  const q = PG.fq.trim().toLowerCase();
  if (q && !(`${e.g.nom} ${e.g.n} G${e.g.gen}`.toLowerCase().includes(q))) return false;
  return true;
}
function calMes(mes) {
  const evs = eventos().filter(e => mesDe(e.f) === mes && filtroEv(e));
  const porDia = {}; evs.forEach(e => (porDia[e.f] = porDia[e.f] || []).push(e));
  Object.values(porDia).forEach(l => l.sort((a, b) => (a.t === 'Apertura del programa' ? -1 : 0) - (b.t === 'Apertura del programa' ? -1 : 0) || (a.h || '99').localeCompare(b.h || '99')));
  const d1 = dOf(mes + '-01'), off = (d1.getDay() + 6) % 7, ult = new Date(d1.getFullYear(), d1.getMonth() + 1, 0).getDate();
  const celdas = [];
  for (let i = 0; i < off; i++) celdas.push('<div class="cg-d out"></div>');
  for (let d = 1; d <= ult; d++) {
    const f = `${mes}-${String(d).padStart(2, '0')}`, l = porDia[f] || [];
        let dentro;
    if (l.length <= 3) dentro = l.map(e => `<span class="cg-e" style="--c:${tcolL(e.t)}"><b>${esc(e.g.nom)} G${e.g.gen}</b> ${tcorto(e.t)}${e.n ? ' ' + e.n : ''}</span>`).join('');
    else { const por = {}; l.forEach(e => { const k = TCORTO[e.t] ? e.t : 'Otra sesión'; por[k] = (por[k] || 0) + 1; }); const tipos = Object.entries(por).sort((a, b) => b[1] - a[1]);
      dentro = tipos.slice(0, 3).map(([t, n]) => `<span class="cg-e sum" style="--c:${tcolL(t)}"><b>${n}</b> ${n === 1 ? (t === 'Otra sesión' ? t.toLowerCase() : tcorto(t).toLowerCase()) : (t === 'Otra sesión' ? 'otras sesiones' : ({ Apertura: 'aperturas', Visualización: 'visualizaciones' }[tcorto(t)] || tcorto(t).toLowerCase() + 's'))}</span>`).join('') + `<span class="cg-m">Ver ${l.length} fechas</span>`; }
    celdas.push(`<div class="cg-d ${f === HOY ? 'hoy' : ''} ${l.length ? 'has' : ''}" ${l.length ? `data-cgd="${f}" role="button" tabindex="0"` : ''}><span class="n">${d}</span>${dentro}</div>`);
  }
  const agenda = Object.keys(porDia).sort().map(f => `<div class="cg-ag" data-cgd="${f}" role="button" tabindex="0"><div class="cg-agf ${f === HOY ? 'hoy' : ''}"><b>${+f.slice(8)}</b><small>${DSEM[dOf(f).getDay()].slice(0, 3)}</small></div><div class="cg-agl">${porDia[f].slice(0, 4).map(e => `<span class="cg-e" style="--c:${tcolL(e.t)}"><b>${esc(e.g.nom)} G${e.g.gen}</b> ${tcorto(e.t)}${e.n ? ' ' + e.n : ''}${e.h ? ` · ${e.h}` : ''}</span>`).join('')}${porDia[f].length > 4 ? `<span class="cg-m">+${porDia[f].length - 4} más</span>` : ''}</div></div>`).join('');
  return `<div class="cg-w"><div class="cg"><div class="cg-h">${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(x => `<span>${x}</span>`).join('')}</div><div class="cg-g">${celdas.join('')}</div></div>
    <div class="cg-agenda">${agenda || '<p class="sub">Sin fechas este mes con los filtros elegidos.</p>'}</div>
    <p class="cg-tot sub">${evs.length} fechas en ${mesNombre(mes)} · ${new Set(evs.map(e => e.g.id)).size} generaciones</p></div>`;
}
function enlazarCal() { document.querySelectorAll('[data-cgd]').forEach(c => { c.onclick = () => diaDetalle(c.dataset.cgd); c.onkeydown = e => { if (e.key === 'Enter') diaDetalle(c.dataset.cgd); }; }); }
function diaDetalle(f) {
  const l = eventos().filter(e => e.f === f && filtroEv(e)).sort((a, b) => (a.h || '99').localeCompare(b.h || '99'));
  openSheet(`<div class="sh-h"><h2>${flarga(f).replace(/^./, c => c.toUpperCase())}</h2><span class="sub">${l.length} fecha(s) en el calendario general</span>${X}</div>
    <div class="pgdl">${l.map(e => `<button class="pgdl-r" data-gd="${e.g.id}"><span class="h">${e.h || 'Todo el día'}</span><span class="tag" style="--c:${tcol(e.t)}">${esc(e.t)}${e.n ? ' ' + e.n : ''}</span><span class="t"><b>${esc(e.g.n)}</b><small>${esc(etiquetaGen(e.g))} · ${esc(e.g.inst)}${e.u ? ` · ${e.u}${e.mn ? ' · ' + esc(e.mn) : ''}` : ''}</small></span><em>›</em></button>`).join('')}</div>`, true);
  document.querySelectorAll('[data-gd]').forEach(b => b.onclick = () => genDetalle(b.dataset.gd));
}

// ---------- catálogo ----------
function renderCatalogo() {
  const q = PG.cq.trim().toLowerCase();
  const l = CATP.filter(p => (!PG.ci || p.inst === PG.ci) && (!q || `${p.nom} ${p.n}`.toLowerCase().includes(q))).sort((a, b) => a.inst.localeCompare(b.inst) || a.nom.localeCompare(b.nom));
  const gensDe = p => GENS.filter(g => g.pid === p.id);
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Catálogo de programas</h1><span class="date"><button class="pgback" id="pgbk">‹ Programas</button> · ${l.length} de ${CATP.length} programas</span>
      <div class="acts">${pgRO() ? '' : '<button class="btn dark" id="pgnew2"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nuevo programa</button>'}</div></div>
    <div class="tools pgtools"><input class="in" id="pgcq" placeholder="Buscar por nombre o nomenclatura" value="${esc(PG.cq)}">
      <select class="fsel" id="pgci"><option value="">Institución: todas</option>${PINSTS.map(i => `<option ${PG.ci === i ? 'selected' : ''}>${i}</option>`).join('')}</select>
      <div class="seg" id="pgmodo"><button data-m="gal" class="${PG.cmodo === 'gal' ? 'on' : ''}">Galería</button><button data-m="tab" class="${PG.cmodo === 'tab' ? 'on' : ''}">Tabla</button></div></div>
    ${!l.length ? '<section class="card"><p class="sub">No hay programas con esa búsqueda.</p></section>' : PG.cmodo === 'tab'
      ? `<section class="card"><div class="tw"><table class="atab pgtab"><thead><tr><th>Nomenclatura</th><th>Programa</th><th>Institución</th><th class="c">Estructura</th><th>Sesiones por ${'unidad'}</th><th class="c">Checklist</th><th class="c">Generaciones</th></tr></thead><tbody>${l.map(p => `<tr data-pv="${p.id}" role="button" tabindex="0"><td><span class="pgtn">${portada(p, 'mini')}<b>${esc(p.nom)}</b></span></td><td>${esc(p.n)}</td><td><span class="ichip" style="--c:${colorDe(p.inst)}">${p.inst}</span></td><td class="c">${p.units.length} ${p.est.toLowerCase()}</td><td>${p.ses.map(s => `${s.n} ${tcorto(s.t).toLowerCase()}`).join(' · ') || '—'}</td><td class="c">${totalTpl(tplDe(p))}</td><td class="c">${gensDe(p).length}</td></tr>`).join('')}</tbody></table></div></section>`
      : `<div class="pggal">${l.map(p => { const gs = gensDe(p).sort((a, b) => b.gen - a.gen); return `<button class="pgcard wcov" data-pv="${p.id}" style="--c:${colorDe(p.inst)}">${portada(p)}<div class="pgc-top"><span class="pgnom">${esc(p.nom)}</span><span class="ichip" style="--c:${colorDe(p.inst)}">${p.inst}</span></div><b class="pgc-n">${esc(p.n)}</b>
          <div class="pgc-dl"><span><small>Estructura</small>${p.units.length} ${p.est.toLowerCase()}</span><span><small>Checklist</small>${totalTpl(tplDe(p))} elementos</span><span><small>Última generación</small>${gs[0] ? 'G' + gs[0].gen : '—'}</span></div>
          <div class="pgc-ses">${p.ses.map(s => `<span style="--c:${tcol(s.t)}">${s.n} ${tcorto(s.t).toLowerCase()}</span>`).join('')}</div></button>`; }).join('')}</div>`}`;
  const g = id => document.getElementById(id);
  g('pgbk').onclick = () => { PG.view = 'home'; render(); };
  if (g('pgnew2')) g('pgnew2').onclick = () => pgProgramaForm();
  g('pgcq').oninput = e => { PG.cq = e.target.value; const pos = e.target.selectionStart; render(); const n = document.getElementById('pgcq'); n.focus(); n.setSelectionRange(pos, pos); };
  g('pgci').onchange = e => { PG.ci = e.target.value; render(); };
  document.querySelectorAll('#pgmodo button').forEach(b => b.onclick = () => { PG.cmodo = b.dataset.m; render(); });
  document.querySelectorAll('[data-pv]').forEach(b => { b.onclick = () => programaDetalle(b.dataset.pv); b.onkeydown = e => { if (e.key === 'Enter') programaDetalle(b.dataset.pv); }; });
}
const IC_FOLD = '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
function acordeon(sec, st, editable, gid) {
  const grupos = [['Inicio', sec.filter(s => s.k === 'ini')], ['Carpetas', sec.filter(s => s.k === 'car')], ['Módulos', sec.filter(s => s.k === 'mod')], ['Cierre', sec.filter(s => s.k === 'cie')]].filter(x => x[1].length && x[1].some(s => s.it.length));
  const cuentaIt = (s, its) => { const ok = its.filter(it => st && st[ckK(s, it)]).length; return [ok, its.length]; };
  const cuenta = l => l.reduce((a, s) => { const [o, t] = cuentaIt(s, s.it); return [a[0] + o, a[1] + t]; }, [0, 0]);
  const item = (s, it, nombre) => { const k = ckK(s, it), on = st && st[k]; return `<label class="pgck ${on ? 'on' : ''}">${editable ? `<input type="checkbox" data-ck="${esc(k)}" ${on ? 'checked' : ''}>` : `<i class="pgb"></i>`}<span class="ty">${esc(it[0] || 'Elemento')}</span><span class="nm">${esc(nombre || it[1])}</span></label>`; };
  const cnt = (o, t) => `<span class="pgacc-c">${st ? `${o}/${t}` : `${t} ${t === 1 ? 'archivo' : 'archivos'}`}</span>`;
  const abierto = k => PG.abiertas[`${gid}|${k}`];
  // Contenido de una sección: archivos sueltos y, debajo, cada carpeta con su contenido
  const cuerpo = (s, carpetasComoBloque) => agrupar(s.it).map(e => {
    if (e.f == null) return item(s, e.it);
    const its = e.files.map(x => x.it), [o, t] = cuentaIt(s, its);
    if (carpetasComoBloque) return `<details class="pgacc sub fold" data-acc="${esc('Carpetas›' + s.s + '›' + e.f)}" ${abierto('Carpetas›' + s.s + '›' + e.f) ? 'open' : ''}><summary><span class="pgfi">${IC_FOLD}</span><b>${esc(e.f)}</b>${cnt(o, t)}${editable ? `<button type="button" class="pgall" data-allf="${esc(s.s + '¦' + e.f)}">Marcar todo</button>` : ''}</summary><div class="pgcks">${e.files.map(x => item(s, x.it, x.n)).join('')}</div></details>`;
    return `<div class="pgfold"><div class="pgfold-h"><span class="pgfi">${IC_FOLD}</span><b>${esc(e.f)}</b>${cnt(o, t)}</div>${e.files.map(x => item(s, x.it, x.n)).join('')}</div>`;
  }).join('');
  return grupos.map(([n, l]) => { const [ok, t] = cuenta(l); return `<details class="pgacc" data-acc="${esc(n)}" ${abierto(n) ? 'open' : ''}><summary><b>${n}</b>${st ? `<span class="pgacc-c">${ok}/${t}</span><span class="pgmini"><i style="width:${t ? ok * 100 / t : 0}%"></i></span>` : `<span class="pgacc-c">${t} ${t === 1 ? 'elemento' : 'elementos'}</span>`}</summary>
    ${n === 'Módulos' || n === 'Cierre' ? l.map(s => { const [o2, t2] = cuentaIt(s, s.it); return `<details class="pgacc sub" data-acc="${esc(n + '›' + s.s)}" ${abierto(n + '›' + s.s) ? 'open' : ''}><summary><b>${esc(s.s)}</b>${s.t ? `<small>${esc(s.t)}</small>` : ''}${cnt(o2, t2)}${editable ? `<button type="button" class="pgall" data-all="${esc(s.s)}">Marcar todo</button>` : ''}</summary><div class="pgcks">${cuerpo(s, false)}</div></details>`; }).join('')
      : n === 'Carpetas' ? `<div class="pgcks pgcarps">${l.map(s => cuerpo(s, true)).join('')}</div>`
      : `<div class="pgcks">${editable ? `<button type="button" class="pgall" data-all="${esc(l.map(s => s.s).join('¦'))}">Marcar todo</button>` : ''}${l.map(s => cuerpo(s, false)).join('')}</div>`}</details>`; }).join('');
}
function programaDetalle(id) {
  const p = CATP.find(x => x.id === id); if (!p) return;
  const sec = tplDe(p), gs = GENS.filter(g => g.pid === id).sort((a, b) => b.ap.localeCompare(a.ap));
  const profs = p.mismo ? [nomProf(p.profs[0]) || p.profs[0]] : p.profs.map(x => typeof x === 'string' ? x : nomProf(x));
  openSheet(`<div class="sh-h"><span class="ichip" style="--c:${colorDe(p.inst)}">${p.inst}</span>${p.inst === 'UVM Carrusel' ? '<span class="chip">Abre por módulo</span>' : ''}${X}</div>
    <div class="pghero">${portada(p, 'big')}<div class="pghero-a"><b>Portada del programa</b><small>Sube el logo o imagen del programa. Se muestra en el catálogo y en las aperturas.</small>
      ${pgRO() ? '' : `<div class="pghero-b"><label class="btn sm"><input type="file" accept="image/*" id="pgcovf" hidden>${IMG.cov[p.id] ? 'Cambiar portada' : 'Subir portada'}</label>${IMG.cov[p.id] ? '<button class="btn sm" id="pgcovx">Quitar</button>' : ''}</div>`}</div></div>
    <h2 class="ptitle">${esc(p.n)}</h2><p class="sub">Nomenclatura <b>${esc(p.nom)}</b> · ${p.units.length} ${p.est.toLowerCase()} · fuente: ${esc(p.src || 'Alta en plataforma')}</p>
    <div class="dl pgdl4"><div><small>Coordinación académica</small><b>${p.coord && p.coord.si ? esc(nomProf(p.coord)) : 'Sin coordinador'}</b></div><div><small>Profesores</small><b>${p.mismo ? 'Mismo profesor en todo el programa' : `${new Set(profs.filter(Boolean)).size} profesores`}</b></div><div><small>Sesiones sincrónicas por ${p.est === 'Bloques' ? 'bloque' : 'módulo'}</small><b>${p.ses.map(s => `${s.n} ${tcorto(s.t).toLowerCase()}`).join(' · ') || '—'}</b></div><div><small>Checklist de plataforma</small><b>${totalTpl(sec)} ${totalTpl(sec) === 1 ? 'elemento' : 'elementos'}</b></div></div>
    <h3 class="sh3">Estructura y plantilla académica</h3>
    <div class="tw"><table class="atab"><thead><tr><th>${p.est === 'Bloques' ? 'Bloque' : p.est === 'Sesiones' ? 'Sesión' : 'Módulo'}</th><th>Nombre</th><th>Profesor</th></tr></thead><tbody>${p.units.map((u, i) => `<tr><td>${esc(u.u)}</td><td>${esc(u.n)}</td><td>${esc((p.mismo ? profs[0] : profs[i]) || '—')}</td></tr>`).join('')}</tbody></table></div>
    <div class="sh3row"><h3 class="sh3">Contenido en plataforma</h3>${pgRO() ? '' : '<button class="btn sm" id="pgedck"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>Editar checklist</button>'}</div><p class="sub">${p.nuevo && p.tplEd ? 'Contenido capturado al dar de alta el programa.' : p.tplEd ? 'Checklist ajustado manualmente.' : p.tpl ? 'Basado en el programa ideal del estimador.' : 'Plantilla estándar generada con la estructura del programa.'} Cada bloque muestra el nombre del archivo con su tipo; las carpetas aparecen con su contenido.</p><div class="pgchk">${acordeon(sec, null, false, 'cat' + id)}</div>
    <h3 class="sh3">Generaciones registradas</h3>${gs.length ? `<div class="pgglist">${gs.map(g => `<button class="pgdl-r" data-gd="${g.id}"><span class="h">G${g.gen}${g.mod ? ` · M${g.mod}` : ''}</span><span class="t"><b>Apertura ${fs(g.ap)} ${g.ap.slice(0, 4)}</b><small>${g.ev.filter(e => esSesion(e.t)).length} sesiones · checklist ${pctChk(g)}%</small></span><em>›</em></button>`).join('')}</div>` : '<p class="sub">Aún no tiene aperturas registradas.</p>'}
    <div class="sh-f"><button class="btn" data-close>Cerrar</button>${pgRO() ? '' : '<button class="btn dark" id="pged">Editar programa</button>'}</div>`, true);
  if (pgRO()) { document.querySelectorAll('[data-gd]').forEach(b => b.onclick = () => genDetalle(b.dataset.gd)); return; }
  document.getElementById('pged').onclick = () => pgProgramaForm(p);
  document.getElementById('pgedck').onclick = () => checklistEditor(p.id);
  document.getElementById('pgcovf').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { IMG.cov[p.id] = await leerImagen(f, 1100); if (guardarIMG()) toast('Portada actualizada'); else delete IMG.cov[p.id]; } catch (er) { toast('No se pudo leer la imagen.'); } programaDetalle(id); render(); };
  if (document.getElementById('pgcovx')) document.getElementById('pgcovx').onclick = () => { delete IMG.cov[p.id]; guardarIMG(); toast('Portada eliminada'); programaDetalle(id); render(); };
  document.querySelectorAll('[data-gd]').forEach(b => b.onclick = () => genDetalle(b.dataset.gd));
  document.querySelectorAll('#sheet .pgacc').forEach(d => d.ontoggle = () => { PG.abiertas[`cat${id}|${d.dataset.acc}`] = d.open; });
}

// ---------- aperturas ----------
// Programas corriendo: módulos de programas que abrieron en meses anteriores y se publican en el mes
// Mes de apertura: las fechas del 1 al 15 pertenecen a las aperturas del mes anterior
const mesAp = f => { if (!f) return ''; if (+f.slice(8) > 15) return f.slice(0, 7); const d = dOf(f.slice(0, 8) + '01'); d.setMonth(d.getMonth() - 1); return iso(d).slice(0, 7); };
const numU = u => (String(u || '').match(/\d+/) || [])[0];
function corriendo() {
  const out = [];
  GENS.forEach(g => { if (g.mod) return;
    g.ev.forEach(e => { if (e.t !== 'Visualización en plataforma' || !e.f || !e.u || mesAp(e.f) <= g.mes) return;
      out.push({ g, u: e.u, f: e.f, mes: mesAp(e.f), mn: e.mn || ((progDe(g).units[+numU(e.u) - 1] || {}).n) || '' }); }); });
  return out;
}
const secMod = (g, u) => chkDe(g).filter(s => s.k === 'mod' && numU(s.s) === numU(u));
const pctMod = (g, u) => { const st = PG.chk[g.id] || {}; let o = 0, t = 0; secMod(g, u).forEach(s => s.it.forEach(it => { if (esGrab(g, it)) return; t++; if (st[ckK(s, it)]) o++; })); return t ? Math.round(o * 100 / t) : 0; };
const pubDe = r => PG.pub[`${r.g.id}|${r.u}`];
// Avance de gestión de un módulo corriendo: publicado + grabaciones de sesiones ya realizadas
const pctRun = r => { const [o, t] = cuentaGrab(r.g, r.u); return Math.round(((pubDe(r) ? 1 : 0) + o) * 100 / (1 + t)); };
function gruposMes() {
  const m = {}, k0 = (mes, inst) => { const k = `${mes}|${grupoInst(inst)}`; return m[k] = m[k] || { k, mes, inst: grupoInst(inst), gens: [], run: [] }; };
  GENS.forEach(g => k0(g.mes, g.inst).gens.push(g));
  corriendo().forEach(r => k0(r.mes, r.g.inst).run.push(r));
  return Object.values(m).sort((a, b) => b.mes.localeCompare(a.mes) || a.inst.localeCompare(b.inst));
}
const gruposAp = () => gruposMes().filter(x => x.gens.length);
const barra = (v, c) => `<span class="pgbar"><i style="width:${v}%;${c ? `background:${c}` : ''}"></i></span>`;
const anillo = (v, s = 64) => `<span class="pgring" style="--v:${v};width:${s}px;height:${s}px"><b>${v}%</b></span>`;
const logoCaja = (inst0, cls = '') => { const lg = logoDe(inst0); return `<span class="pgap2-lg ${cls}">${lg ? `<img src="${lg}" alt="${esc(marcaDe(inst0))}">` : `<em>${esc(marcaDe(inst0))}</em>`}</span>`; };
const GRUPOS_INST = ['UVM B2C y UVM Carrusel', 'UVM B2B', 'IBERO', 'IADA', 'Exponencial B2B'];
const tarjetaInst = x => { const inst0 = x.inst.split(' y ')[0], c = colorDe(inst0);
  const pc = x.gens.length ? Math.round(x.gens.reduce((n, g) => n + pctChk(g), 0) / x.gens.length) : 0, okN = x.gens.filter(g => PG.ok[g.id]).length;
  const pubN = x.run.filter(pubDe).length;
  return `<button class="pgap2" data-ag="${esc(x.k)}" style="--c:${c}">
    <div class="pgap2-h">${logoCaja(inst0)}<div class="pgap2-t"><small>Aperturas</small><b>${mesNombre(x.mes).replace(/^./, m => m.toUpperCase())}</b><span>${esc(x.inst)}</span></div>
      <span class="pgap2-n"><b>${x.gens.length + x.run.length}</b>en gestión</span></div>
    <div class="pgap3">
      <div class="pgap3-r ${x.gens.length ? '' : 'vac'}"><span class="pgap3-i n">N</span><div><b>Programas nuevos · ${x.gens.length}</b><small>${x.gens.length ? `Checklist ${pc}% · ${okN} de ${x.gens.length} confirmados` : 'Sin aperturas nuevas'}</small>${x.gens.length ? barra(pc) : ''}</div></div>
      <div class="pgap3-r ${x.run.length ? '' : 'vac'}"><span class="pgap3-i r">C</span><div><b>Programas corriendo · ${x.run.length}</b><small>${x.run.length ? `${pubN} de ${x.run.length} módulos publicados` : 'Sin módulos por publicar'}</small>${x.run.length ? barra(Math.round(pubN * 100 / x.run.length)) : ''}</div></div>
    </div></button>`; };
const filtroInst = x => !PG.fInst || x.inst === PG.fInst;
function mesesAp() {
  const m = {};
  gruposMes().filter(filtroInst).forEach(x => { (m[x.mes] = m[x.mes] || { mes: x.mes, grupos: [] }).grupos.push(x); });
  return Object.values(m).sort((a, b) => b.mes.localeCompare(a.mes));
}
function barraFiltros() {
  const meses = [...new Set(gruposMes().map(x => x.mes))].sort().reverse();
  const insts = [...new Set(gruposMes().map(x => x.inst))].sort((a, b) => GRUPOS_INST.indexOf(a) - GRUPOS_INST.indexOf(b));
  return `<div class="pgfap"><label><span>Mes</span><select class="in" id="pgfm"><option value="">Todos los meses</option>${meses.map(m => `<option value="${m}" ${PG.fMes === m ? 'selected' : ''}>${mesNombre(m).replace(/^./, c => c.toUpperCase())}</option>`).join('')}</select></label>
    <label><span>Institución</span><select class="in" id="pgfi"><option value="">Todas las instituciones</option>${insts.map(i => `<option ${PG.fInst === i ? 'selected' : ''}>${esc(i)}</option>`).join('')}</select></label>
    ${PG.fMes || PG.fInst ? '<button class="btn sm" id="pgfx">Quitar filtros</button>' : ''}</div>`;
}
function bindFiltros() {
  const g = id => document.getElementById(id);
  g('pgfm').onchange = e => { PG.fMes = e.target.value; PG.view = PG.fMes ? 'apem' : 'ape'; PG.apMes = PG.fMes; render(); };
  g('pgfi').onchange = e => { PG.fInst = e.target.value; render(); };
  if (g('pgfx')) g('pgfx').onclick = () => { PG.fMes = ''; PG.fInst = ''; PG.view = 'ape'; render(); };
}
function renderAperturas() {
  if (PG.fMes) { PG.view = 'apem'; PG.apMes = PG.fMes; return renderMesAp(); }
  const ms = mesesAp(), mesHoy = HOY.slice(0, 7);
  const sig = (() => { const d = dOf(mesHoy + '-01'); d.setMonth(d.getMonth() + 1); return iso(d).slice(0, 7); })();
  const prox = ms.filter(m => m.mes >= mesHoy && (m.mes <= sig || m.grupos.some(x => x.gens.length))).sort((a, b) => a.mes.localeCompare(b.mes)), pas = ms.filter(m => m.mes < mesHoy);
  const tarjetaMes = m => { const nuevos = m.grupos.reduce((n, x) => n + x.gens.length, 0), run = m.grupos.reduce((n, x) => n + x.run.length, 0);
    const gs = m.grupos.slice().sort((a, b) => GRUPOS_INST.indexOf(a.inst) - GRUPOS_INST.indexOf(b.inst));
    return `<button class="pgmes ${m.mes === mesHoy ? 'hoy' : ''}" data-am="${m.mes}">
      <div class="pgmes-h"><div><small>${m.mes === mesHoy ? 'Este mes' : m.mes > mesHoy ? 'Próximo' : 'Aperturas'}</small><b>${mesNombre(m.mes).replace(/^./, c => c.toUpperCase())}</b></div><span class="pgmes-n"><b>${nuevos + run}</b>en gestión</span></div>
      <div class="pgmes-k"><span><b>${nuevos}</b>programas nuevos</span><span><b>${run}</b>módulos corriendo</span></div>
      <div class="pgmes-l">${gs.map(x => `<div class="pgmes-r" style="--c:${colorDe(x.inst.split(' y ')[0])}"><i></i><span>${esc(x.inst)}</span><em>${x.gens.length ? `${x.gens.length} nuevo${x.gens.length > 1 ? 's' : ''}` : ''}${x.gens.length && x.run.length ? ' · ' : ''}${x.run.length ? `${x.run.length} corriendo` : ''}</em><b>${x.gens.length + x.run.length}</b></div>`).join('')}</div>
      <span class="pgmes-go">Ver instituciones <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button>`; };
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Aperturas</h1><span class="date"><button class="pgback" id="pgbk">‹ Programas</button> · Programas nuevos y programas corriendo por mes</span>
      <div class="acts">${pgRO() ? '' : '<button class="btn dark" id="pgape2"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Aperturas del mes</button>'}</div></div>
    ${barraFiltros()}
    <p class="sub pgregla">Cada mes reúne las aperturas de finales de ese mes y principios del siguiente: las fechas del 1 al 15 se cuentan en el mes anterior.</p>
    <h3 class="pgsec">Este mes y el siguiente</h3>${prox.length ? `<div class="pgmesg">${prox.map(tarjetaMes).join('')}</div>` : '<section class="card"><p class="sub">No hay aperturas para este filtro.</p></section>'}
    ${pas.length ? `<h3 class="pgsec">Meses anteriores</h3><div class="pgmesg">${pas.map(tarjetaMes).join('')}</div>` : ''}`;
  document.getElementById('pgbk').onclick = () => { PG.view = 'home'; render(); };
  if (document.getElementById('pgape2')) document.getElementById('pgape2').onclick = () => aperturaForm();
  bindFiltros();
  document.querySelectorAll('[data-am]').forEach(b => b.onclick = () => { PG.apMes = b.dataset.am; PG.view = 'apem'; render(); });
}
// Filtros, orden alfabético y vista de lista dentro de un mes de aperturas
const alfaG = (a, b) => a.nom.localeCompare(b.nom, 'es') || a.gen - b.gen;
const alfaR = (a, b) => a.g.nom.localeCompare(b.g.nom, 'es') || a.g.gen - b.g.gen || a.u.localeCompare(b.u);
function filtrosMes(mes) { if (PG.apFk !== mes) { PG.apFk = mes; PG.apP = ''; PG.apG = ''; } }
const pasaAp = g => (!PG.apP || g.nom === PG.apP) && (!PG.apG || String(g.gen) === PG.apG);
function barraAp(gens, runs, modos, soloVista) {
  const cur = modos.some(m => m[0] === PG.apv) ? PG.apv : modos[0][0];
  const vista = `<div class="pgvista">${modos.map(([k, t]) => `<button class="${cur === k ? 'on' : ''}" data-apv="${k}">${t}</button>`).join('')}</div>`;
  if (soloVista) return `<div class="pgfap pgfap2">${vista}</div>`;
  const todos = [...gens, ...runs.map(r => r.g)], noms = [...new Set(todos.map(g => g.nom))].sort((a, b) => a.localeCompare(b, 'es'));
  const gs = [...new Set(todos.filter(g => !PG.apP || g.nom === PG.apP).map(g => String(g.gen)))].sort((a, b) => a - b);
  return `<div class="pgfap pgfap2"><label><span>Programa</span><select class="in" id="pgfp"><option value="">Todos los programas</option>${noms.map(n => { const g = todos.find(x => x.nom === n); return `<option value="${esc(n)}" ${PG.apP === n ? 'selected' : ''}>${esc(n)} · ${esc(g.n)}</option>`; }).join('')}</select></label>
    <label><span>Generación</span><select class="in" id="pgfg"><option value="">Todas</option>${gs.map(x => `<option value="${x}" ${PG.apG === x ? 'selected' : ''}>G${x}</option>`).join('')}</select></label>
    ${PG.apP || PG.apG ? '<button class="btn sm" id="pgfx2">Quitar filtros</button>' : ''}
    ${vista}</div>`;
}
function bindBarraAp(modos) {
  const g = id => document.getElementById(id);
  g('pgfp').onchange = e => { PG.apP = e.target.value; PG.apG = ''; render(); };
  g('pgfg').onchange = e => { PG.apG = e.target.value; render(); };
  if (g('pgfx2')) g('pgfx2').onclick = () => { PG.apP = ''; PG.apG = ''; render(); };
  document.querySelectorAll('[data-apv]').forEach(b => b.onclick = () => { PG.apv = b.dataset.apv; render(); });
}
function listaAp(gens, runs) {
  const filas = [...gens.map(g => ({ g, u: null, tipo: 'Nuevo', f: g.ap, pc: pctChk(g), est: PG.ok[g.id] ? ['ok', `Todo en plataforma · ${fs(PG.ok[g.id])}`] : ['', 'Pendiente confirmar'] })),
    ...runs.map(r => { const p = pubDe(r); return { g: r.g, u: r.u, mn: r.mn, tipo: 'Corriendo', f: r.f, pc: pctRun(r), est: p ? ['ok', `Publicado · ${fs(p)}`] : r.f <= HOY ? ['bad', 'Confirmar publicación'] : ['', `Se publica el ${fs(r.f)}`] }; })]
    .sort((a, b) => a.g.nom.localeCompare(b.g.nom, 'es') || a.g.gen - b.g.gen || (a.u || '').localeCompare(b.u || ''));
  if (!filas.length) return '<section class="card"><p class="sub">No hay programas para este filtro.</p></section>';
  return `<section class="card pftw"><div class="tw"><table class="atab pgltab"><thead><tr><th>Programa</th><th>Generación</th><th>Institución</th><th>Tipo</th><th>Fecha</th><th>Avance</th><th>Estatus</th></tr></thead><tbody>
    ${filas.map(x => `<tr ${x.u ? `data-gdm="${x.g.id}¦${x.u}"` : `data-gd="${x.g.id}"`}><td><div class="pfprog">${portada(progDe(x.g), 'mini')}<div><span class="pgnom">${esc(x.g.nom)}</span><b>${esc(x.g.n)}</b></div></div></td>
      <td><b>G${x.g.gen}${x.g.mod ? ` · M${x.g.mod}` : ''}</b>${x.u ? `<small class="pfsm">${esc(x.u.replace(/^M/, 'Módulo '))}${x.mn ? ' · ' + esc(x.mn) : ''}</small>` : ''}</td>
      <td><span class="ichip" style="--c:${colorDe(x.g.inst)}">${esc(x.g.inst)}</span></td><td><span class="pgltipo ${x.u ? 'r' : 'n'}">${x.tipo}</span></td>
      <td><b>${fs(x.f)}</b><small class="pfsm">${x.u ? 'Visualización' : 'Apertura'}</small></td><td><div class="pglav">${barra(x.pc, colorDe(x.g.inst))}<b>${x.pc}%</b></div></td><td><span class="pgst ${x.est[0]}">${x.est[1]}</span></td></tr>`).join('')}
  </tbody></table></div></section>`;
}
function renderMesAp() {
  const mes = PG.apMes || HOY.slice(0, 7);
  const gs = gruposMes().filter(x => x.mes === mes && filtroInst(x)).sort((a, b) => GRUPOS_INST.indexOf(a.inst) - GRUPOS_INST.indexOf(b.inst));
  const nuevos = gs.reduce((n, x) => n + x.gens.length, 0), run = gs.reduce((n, x) => n + x.run.length, 0);
  filtrosMes(mes);
  const modos = [['inst', 'Por institución'], ['lista', 'Lista de programas']], lista = PG.apv === 'lista';
  const tg = gs.flatMap(x => x.gens), tr = gs.flatMap(x => x.run);
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Aperturas ${mesNombre(mes)}</h1><span class="date"><button class="pgback" id="pgbk">‹ Aperturas</button> · ${nuevos} programa(s) nuevo(s) · ${run} módulo(s) corriendo</span>
      <div class="acts">${pgRO() ? '' : `<button class="btn dark" id="pgape2"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Agregar programa a ${mesNombre(mes).split(' ')[0]}</button>`}</div></div>
    ${barraFiltros()}
    ${barraAp(tg, tr, modos, !lista)}
    ${lista ? listaAp(tg.filter(pasaAp), tr.filter(r => pasaAp(r.g))) : gs.length ? `<div class="pgapg2">${gs.map(tarjetaInst).join('')}</div>` : '<section class="card"><p class="sub">No hay aperturas de esta institución en el mes.</p></section>'}`;
  document.getElementById('pgbk').onclick = () => { PG.fMes = ''; PG.view = 'ape'; render(); };
  if (document.getElementById('pgape2')) document.getElementById('pgape2').onclick = () => aperturaForm({ mes });
  bindFiltros();
  if (lista) bindBarraAp(modos); else document.querySelectorAll('[data-apv]').forEach(b => b.onclick = () => { PG.apv = b.dataset.apv; render(); });
  document.querySelectorAll('.pgltab [data-gd]').forEach(b => b.onclick = () => genDetalle(b.dataset.gd));
  document.querySelectorAll('.pgltab [data-gdm]').forEach(b => b.onclick = () => { const [id, u] = b.dataset.gdm.split('¦'); modDetalle(id, u); });
  document.querySelectorAll('[data-ag]').forEach(b => b.onclick = () => { PG.ag = b.dataset.ag; PG.view = 'apeg'; render(); });
}
function renderGrupo() {
  const x = gruposMes().find(y => y.k === PG.ag); if (!x) { PG.view = 'ape'; return renderAperturas(); }
  const inst0 = x.inst.split(' y ')[0], c0 = colorDe(inst0);
  const pc = x.gens.length ? Math.round(x.gens.reduce((n, g) => n + pctChk(g), 0) / x.gens.length) : 0, pubN = x.run.filter(pubDe).length;
  filtrosMes(x.mes);
  const modosG = [['tar', 'Tarjetas'], ['lista', 'Lista']], listaG = PG.apv === 'lista';
  const nuevos = x.gens.filter(pasaAp).sort(alfaG);
  const run = x.run.filter(r => pasaAp(r.g)).sort(alfaR);
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Aperturas ${mesNombre(x.mes)}</h1><span class="date"><button class="pgback" id="pgbk">‹ ${mesNombre(x.mes).replace(/^./, c => c.toUpperCase())}</button> · ${esc(x.inst)}</span>
      <div class="acts">${pgRO() ? '' : `<button class="btn" id="pgaddg"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Agregar programa</button>`}${pgRO() || !x.gens.length ? '' : `<button class="btn ${PG.edAp ? 'dark' : ''}" id="pgedap"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>${PG.edAp ? 'Terminar edición' : 'Editar apertura'}</button>`}</div></div>
    <section class="card pgsum" style="--c:${c0}">${logoCaja(inst0, 'big')}<div><small>Programas nuevos · checklist de plataforma</small><b>${x.gens.length ? pc + '%' : '—'}</b>${barra(pc, c0)}</div><div><small>Aperturas confirmadas</small><b>${x.gens.filter(g => PG.ok[g.id]).length} de ${x.gens.length}</b></div><div><small>Módulos publicados</small><b>${pubN} de ${x.run.length}</b></div></section>
    ${barraAp(x.gens, x.run, modosG)}
    ${listaG ? listaAp(nuevos, run) : `<section class="pgdiv nuevos"><div class="pgdiv-h"><span class="pgap3-i n">N</span><div><h3>Programas nuevos <span>${nuevos.length}</span></h3><p>Abren este mes. Se sube todo el programa a Schoology: los módulos que aún no inician quedan cargados sin publicar. Al terminar, confirma que todo está en plataforma.</p></div></div>
      ${PG.edAp && nuevos.length ? '<p class="pghint">Modo edición: corrige las fechas de un programa o quítalo si no corresponde a esta apertura.</p>' : ''}
      ${nuevos.length ? `<div class="pggal">${nuevos.map(g => { const c = pctChk(g), ok = PG.ok[g.id]; return `<div class="pgcardw">${PG.edAp ? `<div class="pged"><button class="btn sm" data-edf="${g.id}">Editar fechas</button><button class="btn sm pgdel" data-edx="${g.id}">Quitar</button></div>` : ''}<button class="pgcard pgg wcov" data-gd="${g.id}" style="--c:${colorDe(g.inst)}">${portada(progDe(g))}<div class="pgc-top"><span class="pgnom">${esc(g.nom)} G${g.gen}${g.mod ? ` · M${g.mod}` : ''}</span><span class="ichip" style="--c:${colorDe(g.inst)}">${g.inst}</span></div>
        <div class="pgg-b"><div><b class="pgc-n">${esc(g.n)}</b><small>Apertura ${flarga(g.ap)}</small></div>${anillo(c, 58)}</div>
        <span class="pgst ${ok ? 'ok' : ''}">${ok ? `✓ Todo en plataforma · confirmado ${fs(ok)}` : 'Pendiente confirmar que todo está en plataforma'}</span></button></div>`; }).join('')}</div>` : '<p class="sub">No hay programas nuevos este mes.</p>'}</section>
    <section class="pgdiv corr"><div class="pgdiv-h"><span class="pgap3-i r">C</span><div><h3>Programas corriendo <span>${run.length}</span></h3><p>Abrieron en meses anteriores y este mes se publica uno de sus módulos. Programa la publicación en Schoology, confirma que quedó publicado y sube las grabaciones de sus sesiones.</p></div></div>
      ${run.length ? `<div class="pggal">${run.map(r => { const g = r.g, p = pubDe(r), [go, gt] = cuentaGrab(g, r.u), ses = g.ev.filter(e => e.u === r.u && esSesion(e.t) && e.f >= HOY).sort((a, b) => a.f.localeCompare(b.f))[0]; return `<button class="pgcard pgg wcov" data-gdm="${g.id}¦${r.u}" style="--c:${colorDe(g.inst)}">${portada(progDe(g))}<div class="pgc-top"><span class="pgnom">${esc(g.nom)} G${g.gen} · ${esc(r.u)}</span><span class="ichip" style="--c:${colorDe(g.inst)}">${g.inst}</span></div>
        <div class="pgg-b"><div><b class="pgc-n">${esc(r.u.replace(/^M/, 'Módulo '))}${r.mn ? ' · ' + esc(r.mn) : ''}</b><small>${esc(g.n)} · abrió el ${fs(g.ap)}</small></div>${anillo(pctRun(r), 58)}</div>
        <span class="pgst ${p ? 'ok' : r.f <= HOY ? 'bad' : ''}">${p ? `✓ Módulo publicado · ${fs(p)}` : r.f <= HOY ? `Confirmar publicación · era el ${fs(r.f)}` : `Se publica el ${flarga(r.f)}`}</span>
        <div class="pgmeta"><span>Grabaciones <b>${go}/${gt}</b></span><span>${ses ? `Próxima: ${esc(tcorto(ses.t))}${ses.n ? ' ' + ses.n : ''} · ${fs(ses.f)}` : 'Sin sesiones pendientes'}</span></div></button>`; }).join('')}</div>` : '<p class="sub">No hay módulos por publicar este mes.</p>'}</section>`}`;
  document.getElementById('pgbk').onclick = () => { PG.view = 'apem'; PG.apMes = x.mes; PG.edAp = false; if (PG.apv === 'tar') PG.apv = 'inst'; render(); };
  bindBarraAp(modosG);
  if (document.getElementById('pgaddg')) document.getElementById('pgaddg').onclick = () => aperturaForm({ mes: x.mes, inst: x.inst });
  if (document.getElementById('pgedap')) document.getElementById('pgedap').onclick = () => { PG.edAp = !PG.edAp; render(); };
  document.querySelectorAll('[data-edf]').forEach(b => b.onclick = () => editarFechas(b.dataset.edf));
  document.querySelectorAll('[data-edx]').forEach(b => b.onclick = () => quitarGen(b.dataset.edx));
  document.querySelectorAll('[data-gd]').forEach(b => b.onclick = () => genDetalle(b.dataset.gd));
  document.querySelectorAll('[data-gdm]').forEach(b => b.onclick = () => { const [id, u] = b.dataset.gdm.split('¦'); modDetalle(id, u); });
}
// Avisos informativos para administradoras y áreas solicitantes (el mismo día)
function notificar(tipo, t, d, gid, u, extra) {
  const ahora = new Date(), h = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
  PG.feed.unshift({ id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), tipo, t, d, gid, u, f: HOY, h, por: S.yo, leido: {}, ...(extra || {}) });
  guardarPG();
}
const grabDeKey = (g, key) => grabsDe(g).find(x => ckK(x.s, x.it) === key);
function avisoGrab(g, key) { const x = grabDeKey(g, key); if (!x) return;
  notificar('grab', `Grabación disponible · ${etiquetaGen(g)}`, `${x.e.t}${x.e.n ? ' ' + x.e.n : ''} · ${x.e.u} (${fs(x.e.f)}) ya está en Schoology.`, g.id, x.e.u); }
function abrirAviso(v) { const [id, u] = v.split('¦'); if (u) modDetalle(id, u); else genDetalle(id); }
// Gestión de un módulo de un programa corriendo: publicado, calendario y grabaciones
function modDetalle(id, u) {
  const g = GENS.find(x => x.id === id); if (!g) return;
  const r = corriendo().find(x => x.g.id === id && x.u === u) || { g, u, f: (g.ev.find(e => e.u === u && e.t === 'Visualización en plataforma') || {}).f || g.ap, mn: '' };
  const p = progDe(g), st = PG.chk[g.id] = PG.chk[g.id] || {}, k = `${id}|${u}`, nomU = u.replace(/^M/, p.est === 'Bloques' ? 'Bloque ' : 'Módulo ');
  const pinta = () => {
    const pub = PG.pub[k], evs = g.ev.filter(e => e.u === u && e.f).sort((a, b) => a.f.localeCompare(b.f) || (a.h || '').localeCompare(b.h || ''));
    const gr = grabsDe(g, u), [go, gt] = cuentaGrab(g, u);
    openSheet(`<div class="sh-h"><span class="ichip" style="--c:${colorDe(g.inst)}">${g.inst}</span><span class="chip">Programa corriendo</span><span class="chip">${esc(etiquetaGen(g))}</span>${X}</div>
      <h2 class="ptitle">${esc(nomU)}${r.mn ? ' · ' + esc(r.mn) : ''}</h2><p class="sub">${esc(g.n)} · el programa abrió el ${flarga(g.ap)}</p>
      <div class="pgpub ${pub ? 'ok' : r.f <= HOY ? 'bad' : ''}"><label class="pgpub-c"><input type="checkbox" id="mpub" ${pub ? 'checked' : ''} ${pgRO() ? 'disabled' : ''}><span></span></label>
        <div><b>${pub ? 'Módulo publicado' : r.f <= HOY ? 'Confirma que el módulo quedó publicado' : 'Módulo por publicar'}</b>
        <small>${pub ? `Confirmado el ${flarga(pub)}. El contenido ya se cargó con la apertura del programa.` : `El contenido ya se cargó con la apertura del programa. Programa en Schoology la publicación para el ${flarga(r.f)} y marca esta casilla cuando revises que todo esté en orden.`}</small></div></div>
      <div class="pgov"><div class="pgov-r">${anillo(pctRun(r), 80)}<div><b>Gestión del módulo</b><small>Publicación y grabaciones de las sesiones realizadas</small></div></div>
        <div class="pgov-b"><div class="pgap-b"><span>Grabaciones subidas <b>${go} de ${gt}</b></span>${barra(gt ? Math.round(go * 100 / gt) : 0, '#2E8B57')}</div><small>Se cuentan las sesiones que ya ocurrieron.</small></div></div>
      <h3 class="sh3">Calendario del módulo</h3>
      <div class="pgdl">${evs.map(e => `<div class="pgdl-r ${e.f < HOY ? 'past' : ''}"><span class="h">${DSEM[dOf(e.f).getDay()].slice(0, 3)} ${fs(e.f)}${e.h ? `<small>${e.h} h</small>` : ''}</span><span class="tag" style="--c:${tcol(e.t)}">${esc(e.t === 'Visualización en plataforma' ? 'Publicación' : tcorto(e.t))}${e.n ? ' ' + e.n : ''}</span><span class="t"><b>${esc(e.t)}${e.n ? ' ' + e.n : ''}</b></span></div>`).join('')}</div>
      <h3 class="sh3">Grabaciones de las sesiones</h3><p class="sub">Marca cada grabación cuando esté en Schoology. Mientras falte alguna de una sesión ya realizada, llega un recordatorio diario.</p>
      <div class="pgcks pggr">${gr.length ? gr.map(x => { const kk = ckK(x.s, x.it), on = st[kk], fut = x.e.f >= HOY; return `<label class="pgck ${on ? 'on' : ''} ${fut ? 'fut' : ''}"><input type="checkbox" data-ck="${esc(kk)}" ${on ? 'checked' : ''} ${fut || pgRO() ? 'disabled' : ''}><span class="ty">${esc(tcorto(x.e.t))}${x.e.n ? ' ' + x.e.n : ''}</span><span class="nm">Grabación · sesión del ${flarga(x.e.f)}${fut ? ' · aún no ocurre' : ''}</span></label>`; }).join('') : '<p class="sub">Este módulo no tiene sesiones con grabación.</p>'}</div>
      <div class="sh-f"><button class="btn" id="mprog">Ver programa completo</button><button class="btn dark" data-close>Listo</button></div>`, true);
    const sh = document.getElementById('sheet');
    if (pgRO()) { sh.querySelector('#mprog').onclick = () => genDetalle(id); return; }
    sh.querySelector('#mpub').onchange = e => { if (e.target.checked) { PG.pub[k] = HOY; notificar('ok', `Módulo publicado · ${etiquetaGen(g)} · ${u}`, `${PERS[S.yo].n} confirmó que ${nomU} quedó publicado en Schoology.`, g.id, u); } else delete PG.pub[k]; guardarPG(); toast(e.target.checked ? `${nomU} marcado como publicado` : 'Publicación desmarcada'); pinta(); render(); };
    sh.querySelectorAll('[data-ck]').forEach(c => c.onchange = () => { if (c.checked) { st[c.dataset.ck] = 1; avisoGrab(g, c.dataset.ck); } else delete st[c.dataset.ck]; guardarPG(); const y = sh.scrollTop; pinta(); document.getElementById('sheet').scrollTop = y; render(); });
    sh.querySelector('#mprog').onclick = () => genDetalle(id);
  };
  pinta();
}
function calColumnas(g, p, foco) {
  const evs = g.ev.filter(e => e.f).sort((x, y) => x.f.localeCompare(y.f) || (x.h || '').localeCompare(y.h || ''));
  const cols = {}; evs.forEach(e => { const k = e.u || '·'; (cols[k] = cols[k] || []).push(e); });
  const orden = Object.keys(cols).sort((a, b) => (a === '·' ? -1 : b === '·' ? 1 : 0) || (+numU(a) || 99) - (+numU(b) || 99) || a.localeCompare(b));
  const pre = p.est === 'Bloques' ? 'Bloque' : p.est === 'Sesiones' ? 'Sesión' : 'Módulo';
  const actual = orden.filter(k => k !== '·').find(k => { const l = cols[k]; return l[0].f <= HOY && l[l.length - 1].f >= HOY; });
  return `<div class="pgcols">${orden.map(k => { const l = cols[k], nU = numU(k), un = nU ? p.units[+nU - 1] : null, nombre = k === '·' ? 'Programa' : `${pre} ${nU || k.replace(/^M/, '')}`;
    const tit = k === '·' ? 'Fechas generales' : (l.find(e => e.mn) || {}).mn || (un && un.n) || '';
    const estado = l[l.length - 1].f < HOY ? 'fin' : k === actual ? 'cur' : '';
    return `<div class="pgcol ${estado} ${k === foco ? 'foco' : ''}" ${k === foco ? 'id="pgcolfoco"' : ''}><div class="pgcol-h"><b>${esc(nombre)}</b>${tit ? `<small>${esc(tit)}</small>` : ''}${estado === 'cur' ? '<em>En curso</em>' : estado === 'fin' ? '<em class="ok">Concluido</em>' : k === foco ? '<em>Abre este mes</em>' : ''}${k !== '·' ? `<span class="pgcol-p">Checklist ${pctMod(g, k)}%</span>` : ''}</div>
      ${l.map(e => `<div class="pgcol-e ${e.f < HOY ? 'past' : ''} ${e.f === HOY ? 'hoy' : ''}" style="--c:${tcol(e.t)}"><span class="tag">${esc(tcorto(e.t))}${e.n ? ' ' + e.n : ''}</span><b>${DSEM[dOf(e.f).getDay()].slice(0, 3)} ${fs(e.f)} ${e.f.slice(2, 4)}</b>${e.h ? `<small>${e.h} h</small>` : ''}</div>`).join('')}</div>`; }).join('')}</div>`;
}
function genDetalle(id, foco) {
  const g = GENS.find(x => x.id === id); if (!g) return;
  const p = progDe(g), sec = chkDe(g), st = PG.chk[g.id] = PG.chk[g.id] || {};
  let confirmar = false;
  const pinta = () => {
    const c = pctChk(g), a = pctAvance(g), evs = g.ev.filter(e => e.f).sort((x, y) => x.f.localeCompare(y.f) || (x.h || '').localeCompare(y.h || ''));
    const prox = evs.find(e => e.f >= HOY);
    openSheet(`<div class="sh-h"><span class="ichip" style="--c:${colorDe(g.inst)}">${g.inst}</span><span class="chip">${esc(etiquetaGen(g))}</span>${X}</div>
      <h2 class="ptitle">${esc(g.n)}</h2><p class="sub">Generación ${g.gen}${g.mod ? ` · apertura del módulo ${g.mod} (carrusel)` : ''} · apertura ${flarga(g.ap)}</p>
      ${(() => { const ok = PG.ok[g.id], [po, pt] = cuentaPlat(g), falta = pt - po;
        return `<div class="pgpub ${ok ? 'ok' : g.ap <= HOY ? 'bad' : ''}"><span class="pgpub-i">${ok ? '✓' : '!'}</span><div><b>${ok ? 'Todo está en plataforma' : 'Confirmación de plataforma pendiente'}</b>
          <small>${ok ? `Confirmado el ${flarga(ok)}. Los módulos que aún no inician quedan cargados sin publicar; se gestionan en "Programas corriendo" el mes que se publican.` : `Sube todo el programa a Schoology. Los módulos que aún no inician se dejan cargados sin publicar. ${falta ? `Faltan ${falta} elemento(s) del checklist.` : 'El checklist está completo.'}`}</small></div>
          ${pgRO() ? '' : ok ? '<button class="btn sm" id="gok0">Deshacer</button>' : confirmar && falta ? `<div class="pgpub-b"><span>Faltan ${falta} elemento(s). ¿Confirmar de todos modos?</span><button class="btn sm" id="gokn">Cancelar</button><button class="btn sm dark" id="gok1">Sí, confirmar</button></div>` : '<button class="btn sm dark" id="gok">Todo está en plataforma</button>'}</div>`; })()}
      <div class="pgov"><div class="pgov-r">${anillo(c, 92)}<div><b>Checklist de plataforma</b><small>${cuentaPlat(g)[0]} de ${cuentaPlat(g)[1]} elementos en Schoology · grabaciones ${cuentaGrab(g)[0]} de ${cuentaGrab(g)[1]}</small></div></div>
        <div class="pgov-b"><div class="pgap-b"><span>Avance del programa <b>${a}%</b></span>${barra(a, '#2E8B57')}</div><small>${prox ? `Siguiente fecha: ${esc(prox.t)}${prox.n ? ' ' + prox.n : ''}${prox.u ? ' · ' + prox.u : ''} · ${flarga(prox.f)}` : 'El programa ya concluyó sus fechas.'}</small></div></div>
      <h3 class="sh3">Checklist de plataforma</h3><p class="sub">Marca lo que ya está en Schoology. Las grabaciones se marcan después de cada sesión.</p>
      <div class="pgchk">${acordeon(sec, st, !pgRO(), g.id)}</div>
      <h3 class="sh3">Calendario de la generación</h3><p class="sub">Una columna por ${p.est === 'Bloques' ? 'bloque' : 'módulo'}, con sus fechas de visualización y sesiones.</p>
      ${calColumnas(g, p, foco)}
      ${pgRO() ? '' : `<div class="sh-f"><button class="btn pgdelb" id="gqx">Quitar de la apertura</button><button class="btn" id="gedf">Editar fechas</button><button class="btn dark" data-close>Listo</button></div>`}`, true);
    const sh = document.getElementById('sheet');
    if (sh.querySelector('#gedf')) { sh.querySelector('#gedf').onclick = () => editarFechas(g.id); sh.querySelector('#gqx').onclick = () => quitarGen(g.id); }
    const okSet = v => { if (v) { PG.ok[g.id] = HOY; notificar('ok', `Todo en orden en plataforma · ${etiquetaGen(g)}`, `${PERS[S.yo].n} confirmó que el programa está completo en Schoology (apertura ${fs(g.ap)}).`, g.id); } else delete PG.ok[g.id]; confirmar = false; guardarPG(); const y = sh.scrollTop; pinta(); document.getElementById('sheet').scrollTop = y; render(); if (v) toast(`${etiquetaGen(g)}: todo está en plataforma`); };
    const b = id2 => sh.querySelector('#' + id2);
    if (b('gok')) b('gok').onclick = () => { if (cuentaPlat(g)[1] - cuentaPlat(g)[0]) { confirmar = true; const y = sh.scrollTop; pinta(); document.getElementById('sheet').scrollTop = y; } else okSet(true); };
    if (b('gok1')) b('gok1').onclick = () => okSet(true);
    if (b('gokn')) b('gokn').onclick = () => { confirmar = false; const y = sh.scrollTop; pinta(); document.getElementById('sheet').scrollTop = y; };
    if (b('gok0')) b('gok0').onclick = () => okSet(false);
    sh.querySelectorAll('[data-ck]').forEach(c => c.onchange = () => { if (c.checked) { st[c.dataset.ck] = 1; avisoGrab(g, c.dataset.ck); } else delete st[c.dataset.ck]; guardarPG(); const y = sh.scrollTop; pinta(); sh.scrollTop = y; render(); });
    sh.querySelectorAll('[data-allf]').forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); const [sn, f] = b.dataset.allf.split('¦'); const s = sec.find(x => x.s === sn); if (s) s.it.forEach(it => { if (it[1].startsWith(f + SEPF)) st[ckK(s, it)] = 1; }); guardarPG(); const y = sh.scrollTop; pinta(); sh.scrollTop = y; render(); toast('Carpeta marcada como completa'); });
    sh.querySelectorAll('[data-all]').forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); const nombres = b.dataset.all.split('¦'); sec.filter(s => nombres.includes(s.s)).forEach(s => s.it.forEach(it => { st[ckK(s, it)] = 1; })); guardarPG(); const y = sh.scrollTop; pinta(); sh.scrollTop = y; render(); toast('Sección marcada como completa'); });
    sh.querySelectorAll('.pgacc').forEach(d => d.ontoggle = () => { PG.abiertas[`${g.id}|${d.dataset.acc}`] = d.open; });
  };
  pinta();
  const fc = document.getElementById('pgcolfoco'); if (fc) { const w = fc.parentElement; w.scrollLeft = Math.max(0, fc.offsetLeft - w.offsetLeft - 12); }
}

// ---------- asistente: Nuevo programa ----------
function pgProgramaForm(base) {
  const P = base ? JSON.parse(JSON.stringify(base)) : { id: null, inst: '', n: '', nom: '', est: 'Módulos', units: [], coord: { si: false, n: '', a: '' }, mismo: false, profs: [], ses: [{ t: 'Sesión plenaria', n: 2 }, { t: 'Sesión de seguimiento', n: 2 }], opc: { ...OPC_DEF }, tpl: null };
  P.profs = (P.profs || []).map(x => typeof x === 'string' ? (() => { const w = x.trim().split(/\s+/); return { n: w[0] || '', a: w.slice(1).join(' ') }; })() : x);
  P.opc = { ...OPC_DEF, ...(P.opc || {}) };
  let paso = 1, usarEst = !!P.tpl, cov = (P.id && IMG.cov[P.id]) || null;
  // Contenido en plataforma: en blanco para programas nuevos; el actual al editar
  let M = base ? modeloDe(tplDe(base)) : [{ k: 'ini', s: 'Inicio', ent: [] }, { k: 'car', s: 'Carpetas', ent: [] }];
  const abiertos = { 0: true, 1: true };
  const sincModelo = () => {
    const fijo = M.filter(s => s.k === 'ini' || s.k === 'car'), mods = M.filter(s => s.k === 'mod'), cie = M.filter(s => s.k === 'cie');
    if (!fijo.some(s => s.k === 'ini')) fijo.unshift({ k: 'ini', s: 'Inicio', ent: [] });
    if (!fijo.some(s => s.k === 'car')) fijo.push({ k: 'car', s: 'Carpetas', ent: [] });
    const nm = P.units.map((u, i) => { const prev = mods[i] || { ent: [] }; return { k: 'mod', s: u.u, t: u.n, ent: prev.ent }; });
    M = [...fijo, ...nm, ...cie];
  };
  const pintaCov = () => { if (cov) IMG.cov.__w = cov; else delete IMG.cov.__w; };
  const N = ['Institución', 'Nombre', 'Estructura', 'Plantilla académica', 'Sesiones sincrónicas', 'Contenido en plataforma'];
  const ajUnits = n => { n = Math.max(1, Math.min(30, +n || 1)); const pre = P.est === 'Bloques' ? 'Bloque' : P.est === 'Sesiones' ? 'Sesión' : 'Módulo'; while (P.units.length < n) P.units.push({ u: '', n: '' }); P.units.length = n; P.units.forEach((u, i) => { u.u = `${pre} ${i + 1}`; }); while (P.profs.length < n) P.profs.push({ n: '', a: '' }); P.profs.length = n; };
  if (!P.units.length) ajUnits(6);
  const cuerpo = () => {
    if (paso === 1) return `<p class="sub">¿De qué institución es el programa?</p><div class="pgopts">${PINSTS.map(i => `<button type="button" class="pgopt ${P.inst === i ? 'on' : ''}" data-inst="${i}" style="--c:${PICOL[i]}"><b>${i}</b><small>${i === 'UVM Carrusel' ? 'En Schoology se abre un curso por módulo' : i.startsWith('UVM') ? 'Universidad del Valle de México' : i === 'IBERO' ? 'IBERO Puebla · Educación Continua' : i === 'IADA' ? 'Instituto IADA' : 'Programa corporativo'}</small></button>`).join('')}</div>
      ${P.inst === 'UVM Carrusel' ? '<p class="pghint">Este programa se divide por módulos: cada módulo se abre como un curso independiente en Schoology. Al programar aperturas se elige el módulo y la generación.</p>' : ''}`;
    if (paso === 2) return `<div class="fg"><label class="f full"><span>Nombre del programa</span><input class="in" id="wn" value="${esc(P.n)}" placeholder="Ej. Diplomado en Dirección Comercial y Ventas"></label><label class="f"><span>Nomenclatura</span><input class="in" id="wnom" value="${esc(P.nom)}" placeholder="Ej. DECV" style="text-transform:uppercase"></label></div>
      <div class="pghero">${portada({ ...P, id: '__w', nom: P.nom || 'NOM', inst: P.inst }, 'big')}<div class="pghero-a"><b>Portada del programa (opcional)</b><small>Sube el logo del programa. Si no la agregas, se muestra la nomenclatura con el color de la institución.</small>
        <div class="pghero-b"><label class="btn sm"><input type="file" accept="image/*" id="wcov" hidden>${cov ? 'Cambiar portada' : 'Subir portada'}</label>${cov ? '<button type="button" class="btn sm" id="wcovx">Quitar</button>' : ''}</div></div></div>`;
    if (paso === 3) return `<p class="sub">¿Cómo se divide el programa?</p><div class="seg pgseg">${ESTRUCT.map(e => `<button type="button" data-est="${e}" class="${P.est === e ? 'on' : ''}">${e}</button>`).join('')}</div>
      <div class="fg"><label class="f"><span>Número de ${P.est.toLowerCase()}</span><input class="in" id="wnum" type="number" min="1" max="30" value="${P.units.length}"></label></div>
      <div class="pgunits">${P.units.map((u, i) => `<label class="f"><span>${esc(u.u)}</span><input class="in" data-un="${i}" value="${esc(u.n)}" placeholder="Nombre del ${P.est === 'Bloques' ? 'bloque' : P.est === 'Sesiones' ? 'tema de la sesión' : 'módulo'}"></label>`).join('')}</div>`;
    if (paso === 4) return `<div class="pgq"><span>¿El programa tiene coordinador académico?</span><div class="seg"><button type="button" data-co="1" class="${P.coord.si ? 'on' : ''}">Sí</button><button type="button" data-co="0" class="${P.coord.si ? '' : 'on'}">No</button></div></div>
      ${P.coord.si ? `<div class="fg"><label class="f"><span>Nombre del coordinador</span><input class="in" id="wcn" value="${esc(P.coord.n)}"></label><label class="f"><span>Apellidos</span><input class="in" id="wca" value="${esc(P.coord.a)}"></label></div>` : ''}
      <div class="pgq"><span>¿Mismo profesor para todos los ${P.est.toLowerCase()}?</span><div class="seg"><button type="button" data-mi="1" class="${P.mismo ? 'on' : ''}">Sí</button><button type="button" data-mi="0" class="${P.mismo ? '' : 'on'}">No</button></div></div>
      <div class="pgprofs">${(P.mismo ? [0] : P.units.map((_, i) => i)).map(i => `<div class="pgprof"><span>${P.mismo ? 'Profesor del programa' : esc(P.units[i].u + (P.units[i].n ? ' · ' + P.units[i].n : ''))}</span><input class="in" data-pn="${i}" value="${esc(P.profs[i].n)}" placeholder="Nombre"><input class="in" data-pa="${i}" value="${esc(P.profs[i].a)}" placeholder="Apellidos"></div>`).join('')}</div>`;
    if (paso === 5) return `<p class="sub">Sesiones en vivo por ${P.est === 'Bloques' ? 'bloque' : P.est === 'Sesiones' ? 'sesión' : 'módulo'}. Puedes agregar otro tipo con el nombre que necesites.</p>
      <div class="pgses-w">${P.ses.map((s, i) => `<div class="pgses-f"><input class="in" data-st="${i}" list="pgsl" value="${esc(s.t)}" placeholder="Tipo de sesión"><label><span>Número</span><input class="in" type="number" min="0" max="12" data-sn="${i}" value="${s.n}"></label><button type="button" class="btn sm" data-sx="${i}" aria-label="Quitar">Quitar</button></div>`).join('')}</div>
      <datalist id="pgsl">${SES_TIPOS.map(t => `<option value="${t}">`).join('')}</datalist><button type="button" class="btn sm" id="wsadd"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Agregar tipo de sesión</button>`;
    sincModelo();
    const tot = M.reduce((n, s) => n + s.ent.reduce((k, e) => k + (e.a ? 1 : e.fs.length), 0), 0);
    return `<p class="sub">${base ? 'Ajusta el contenido en plataforma del programa.' : 'El contenido en plataforma empieza en blanco. Agrega en cada bloque las carpetas que necesites y, dentro de cada una, el título del documento y su tipo.'}</p>
      ${editorHTML(M, abiertos)}
      <div class="pgtot"><b>${tot}</b> documento(s) capturado(s) · ${M.filter(s => s.k === 'mod').length} ${P.est.toLowerCase()}</div>`;
  };
  const leer = () => {
    const v = id => (document.getElementById(id) || {}).value;
    if (paso === 2) { P.n = (v('wn') || '').trim(); P.nom = (v('wnom') || '').trim().toUpperCase(); }
    if (paso === 3) document.querySelectorAll('[data-un]').forEach(i => { P.units[+i.dataset.un].n = i.value.trim(); });
    if (paso === 4) { if (P.coord.si) { P.coord.n = (v('wcn') || '').trim(); P.coord.a = (v('wca') || '').trim(); } document.querySelectorAll('[data-pn]').forEach(i => { P.profs[+i.dataset.pn].n = i.value.trim(); }); document.querySelectorAll('[data-pa]').forEach(i => { P.profs[+i.dataset.pa].a = i.value.trim(); }); }
    if (paso === 5) { document.querySelectorAll('[data-st]').forEach(i => { P.ses[+i.dataset.st].t = i.value.trim(); }); document.querySelectorAll('[data-sn]').forEach(i => { P.ses[+i.dataset.sn].n = Math.max(0, +i.value || 0); }); P.ses = P.ses.filter(s => s.t); }

  };
  const valida = () => {
    if (paso === 1 && !P.inst) return 'Elige la institución.';
    if (paso === 2 && (!P.n || !P.nom)) return 'Escribe el nombre del programa y su nomenclatura.';
    if (paso === 2 && CATP.some(x => x.nom === P.nom && x.inst === P.inst && x.id !== P.id)) return `Ya existe un programa ${P.nom} en ${P.inst}.`;
    if (paso === 3 && P.units.some(u => !u.n)) return `Escribe el nombre de cada ${P.est === 'Bloques' ? 'bloque' : P.est === 'Sesiones' ? 'sesión' : 'módulo'}.`;
    if (paso === 4 && P.coord.si && !P.coord.n) return 'Escribe el nombre del coordinador.';
    if (paso === 6 && faltaCarpeta(M)) return 'Escribe el nombre de cada carpeta.';
    // Profesores opcionales: pueden quedar por definir al dar de alta el programa.
    return '';
  };
  const pinta = () => { pintaCov();
    openSheet(`<div class="sh-h"><h2>${base ? 'Editar programa' : 'Nuevo programa'}</h2><span class="sub">Paso ${paso} de 6 · ${N[paso - 1]}</span>${X}</div>
      <div class="pgstep">${N.map((n, i) => `<span class="${i + 1 === paso ? 'on' : i + 1 < paso ? 'ok' : ''}"><i>${i + 1 < paso ? '✓' : i + 1}</i><em>${n}</em></span>`).join('')}</div>
      <div class="pgwz">${cuerpo()}</div>
      <div class="sh-f">${paso > 1 ? '<button class="btn" id="wback">Anterior</button>' : '<button class="btn" data-close>Cancelar</button>'}<button class="btn dark" id="wnext">${paso === 6 ? 'Completado' : 'Siguiente'}</button></div>`, true);
    const sh = document.getElementById('sheet'), on = (sel, fn) => sh.querySelectorAll(sel).forEach(b => b.onclick = () => { leer(); fn(b); pinta(); });
    on('[data-inst]', b => { P.inst = b.dataset.inst; });
    on('[data-est]', b => { P.est = b.dataset.est; ajUnits(P.units.length); });
    on('[data-co]', b => { P.coord.si = b.dataset.co === '1'; });
    on('[data-mi]', b => { P.mismo = b.dataset.mi === '1'; });
    on('[data-sx]', b => { P.ses.splice(+b.dataset.sx, 1); });
    on('#wsadd', () => { P.ses.push({ t: '', n: 1 }); });
    on('[data-ue]', b => { usarEst = b.dataset.ue === '1'; });
    const wc = sh.querySelector('#wcov'); if (wc) wc.onchange = async e => { leer(); const f = e.target.files[0]; if (f) { try { cov = await leerImagen(f, 1100); } catch (er) { toast('No se pudo leer la imagen.'); } } pinta(); };
    on('#wcovx', () => { cov = null; });
    const wnum = sh.querySelector('#wnum'); if (wnum) wnum.onchange = () => { leer(); ajUnits(wnum.value); pinta(); };
    if (paso === 6) enlazarEditor(sh, M, abiertos, () => { const y = document.getElementById('sheet').scrollTop; pinta(); document.getElementById('sheet').scrollTop = y; });
    if (sh.querySelector('#wback')) sh.querySelector('#wback').onclick = () => { leer(); paso--; pinta(); };
    sh.querySelector('#wnext').onclick = () => {
      leer(); const e = valida(); if (e) { toast(e); return; }
      if (paso < 6) { paso++; pinta(); return; }
      const prof = (P.mismo ? [P.profs[0]] : P.profs).map(x => x);
      sincModelo(); const { tpl } = aplanarModelo(M);
      const final = { ...P, id: P.id || 'p' + P.nom.toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + Date.now().toString(36), profs: prof, tpl, tplEd: true, src: P.src || 'Alta en plataforma', nuevo: true };
      const i = CATP.findIndex(x => x.id === P.id); if (i >= 0) CATP[i] = final; else CATP.push(final);
      delete IMG.cov.__w; if (cov) IMG.cov[final.id] = cov; else delete IMG.cov[final.id]; guardarIMG();
      guardarPG(); toast(base ? 'Programa actualizado' : `${final.nom} agregado al catálogo con ${totalTpl(tpl)} documento(s) en su checklist.`);
      PG.view = 'cat'; PG.cq = ''; render(); programaDetalle(final.id);
    };
  };
  pinta();
}

// ---------- asistente: Aperturas del mes ----------
function aperturaForm(pre = {}) {
  const meses = Array.from({ length: 24 }, (_, i) => `${2026 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`);
  const sigMes = mesDe(sumaMeses(HOY.slice(0, 8) + '01', 1));
  const instPre = pre.inst ? (pre.inst === 'UVM B2C y UVM Carrusel' ? ['UVM B2C', 'UVM Carrusel'] : [pre.inst]) : [];
  const W = { mes: pre.mes || (meses.includes(sigMes) ? sigMes : meses[0]), inst: instPre, sel: [], carr: {}, norm: {}, q: '' };
  let paso = 1;
  const esCarr = id => (CATP.find(p => p.id === id) || {}).inst === 'UVM Carrusel';
  const pasos = () => ['Mes de apertura', 'Institución', 'Catálogo de programas', ...(W.sel.some(esCarr) ? ['Aperturas carrusel'] : []), ...(W.sel.some(id => !esCarr(id)) ? ['Aperturas normales'] : [])];
  const ultimaGen = id => GENS.filter(g => g.pid === id).sort((a, b) => b.gen - a.gen || b.ap.localeCompare(a.ap))[0];
  // Propuesta de fechas a partir del último calendario del programa
  const propuesta = (id, modN) => {
    const p = CATP.find(x => x.id === id), ult = ultimaGen(id), first = W.mes + '-01';
    const ap0 = ult ? ult.ap : first, ap = ult ? (() => { const d = +ult.ap.slice(8); const s = `${W.mes}-${String(Math.min(d, 28)).padStart(2, '0')}`; return d >= 28 ? iso(new Date(+W.mes.slice(0, 4), +W.mes.slice(5), 0)) : s; })() : first;
    const meses2 = (+W.mes.slice(0, 4) - +ap0.slice(0, 4)) * 12 + (+W.mes.slice(5) - +ap0.slice(5, 7)), dd = pDias(ap0, ap);
    const evs = ult ? ult.ev.filter(e => e.f && e.t !== 'Apertura del programa' && (!modN || e.u === 'M' + (ult.mod || modN))) : [];
    const filas = (modN ? [modN] : p.units.map((_, i) => i + 1)).map(n => {
      const src = evs.filter(e => e.u === 'M' + (modN ? (ult && ult.mod) || n : n));
      const vis = src.find(e => e.t === 'Visualización en plataforma');
      const ses = [];
      p.ses.forEach(s => { for (let j = 1; j <= s.n; j++) { const e = src.find(x => x.t === s.t && (x.n || 1) === j); ses.push({ t: s.t, n: j, f: e ? mismoDiaSemana(e.f, add(e.f, dd)) : '', h: e ? e.h : '' }); } });
      src.filter(e => esSesion(e.t) && !p.ses.some(s => s.t === e.t)).forEach(e => ses.push({ t: e.t, n: e.n || 1, f: mismoDiaSemana(e.f, add(e.f, dd)), h: e.h }));
      return { u: 'M' + n, nom: (p.units[n - 1] || {}).n || '', p: typeof profVig === 'function' ? profVig(id, 'M' + n) : '', vis: vis ? sumaMeses(vis.f, meses2) : (n === (modN || 1) ? ap : ''), ses };
    });
    return { gen: ult ? ult.gen + 1 : 1, ap, filas, ref: ult ? etiquetaGen(ult) : null };
  };
  const asegura = () => { W.sel.forEach(id => { if (esCarr(id)) { if (!W.carr[id]) { const u = ultimaGen(id); W.carr[id] = { mod: u && u.mod ? (u.mod % (CATP.find(p => p.id === id).units.length || 6)) + 1 : 1, gen: u ? u.gen : 1, prop: null }; } if (!W.carr[id].prop || W.carr[id].prop.mod !== W.carr[id].mod) W.carr[id].prop = { ...propuesta(id, W.carr[id].mod), mod: W.carr[id].mod }; } else if (!W.norm[id]) W.norm[id] = propuesta(id); }); };
  const tablaFechas = (id, pr, key) => `<div class="tw"><table class="atab pgft"><thead><tr><th>${pr.filas.length > 1 ? 'Módulo' : 'Módulo'}</th><th>Profesor</th><th>Visualización en plataforma</th><th>Sesiones</th></tr></thead><tbody>${pr.filas.map((f, fi) => `<tr><td><b>${f.u}</b><small>${esc(f.nom)}</small></td><td><input class="in pfin" list="pfdl" data-fp="${key}|${fi}" value="${esc(f.p || '')}" placeholder="Nombre del profesor"></td><td><input class="in" type="date" data-fv="${key}|${fi}" value="${f.vis}"></td><td><div class="pgsesd">${f.ses.map((s, si) => `<label style="--c:${tcol(s.t)}"><span>${esc(tcorto(s.t))} ${s.n}</span><input class="in" type="date" data-fs="${key}|${fi}|${si}" value="${s.f}"><input class="in hh" type="time" data-fh="${key}|${fi}|${si}" value="${s.h || ''}"></label>`).join('')}</div></td></tr>`).join('')}</tbody></table></div>${typeof listaProfes === 'function' ? listaProfes() : ''}`;
  const cuerpo = () => {
    const ps = pasos(), n = ps[paso - 1];
    if (n === 'Mes de apertura') return `<p class="sub">¿En qué mes abren los programas? Puedes elegir meses pasados para registrar aperturas que faltaron.</p>${['2026', '2027'].map(a => `<h4 class="pgyr">${a}</h4><div class="pgopts mes">${meses.filter(m => m.startsWith(a)).map(m => { const c = GENS.filter(g => g.mes === m).length; return `<button type="button" class="pgopt ${W.mes === m ? 'on' : ''} ${m < HOY.slice(0, 7) ? 'pas' : ''}" data-wm="${m}"><b>${MES[+m.slice(5) - 1]}</b><small>${c ? `${c} apertura${c > 1 ? 's' : ''}` : 'Sin aperturas'}</small></button>`; }).join('')}</div>`).join('')}`;
    if (n === 'Institución') return `<p class="sub">Elige la institución. UVM B2C y UVM Carrusel se pueden seleccionar juntas.</p><div class="pgopts">${PINSTS.map(i => `<button type="button" class="pgopt ${W.inst.includes(i) ? 'on' : ''}" data-wi="${i}" style="--c:${PICOL[i]}"><b>${i}</b><small>${CATP.filter(p => p.inst === i).length} programas en catálogo</small></button>`).join('')}</div>`;
    if (n === 'Catálogo de programas') { const q = W.q.toLowerCase(), l = CATP.filter(p => W.inst.includes(p.inst) && (!q || `${p.nom} ${p.n}`.toLowerCase().includes(q))).sort((a, b) => a.inst.localeCompare(b.inst) || a.nom.localeCompare(b.nom));
      return `<div class="pgcatw"><input class="in" id="wq" placeholder="Buscar programa" value="${esc(W.q)}"><span class="sub">${W.sel.length} seleccionado(s)</span></div>${l.length ? `<div class="pgcl">${l.map(p => { const u = ultimaGen(p.id); return `<label class="pgcl-r ${W.sel.includes(p.id) ? 'on' : ''}"><input type="checkbox" data-wp="${p.id}" ${W.sel.includes(p.id) ? 'checked' : ''}><span class="pgnom">${esc(p.nom)}</span><span class="t"><b>${esc(p.n)}</b><small>${p.inst} · ${p.units.length} ${p.est.toLowerCase()}${u ? ` · última: G${u.gen}${u.mod ? ' M' + u.mod : ''}, ${fs(u.ap)} ${u.ap.slice(0, 4)}` : ''}</small></span></label>`; }).join('')}</div>` : '<p class="sub">No hay programas de esa institución en el catálogo. Agrégalos con "Nuevo programa".</p>'}`; }
    if (n === 'Aperturas carrusel') return `<p class="sub">Programas carrusel: elige el módulo que abre y la generación. Las fechas se proponen con el último calendario del programa; ajústalas si cambian.</p>${W.sel.filter(esCarr).map(id => { const p = CATP.find(x => x.id === id), c = W.carr[id]; return `<section class="pgwk"><div class="pgwk-h"><span class="pgnom">${esc(p.nom)}</span><b>${esc(p.n)}</b></div>
      <div class="fg"><label class="f"><span>Número de módulo</span><select class="in" data-cm="${id}">${p.units.map((u, i) => `<option value="${i + 1}" ${c.mod === i + 1 ? 'selected' : ''}>Módulo ${i + 1} · ${esc(u.n)}</option>`).join('')}</select></label><label class="f"><span>Generación</span><input class="in" type="number" min="1" data-cg="${id}" value="${c.gen}"></label><label class="f"><span>Apertura del módulo</span><input class="in" type="date" data-ca="${id}" value="${c.prop.ap}"></label></div>
      ${tablaFechas(id, c.prop, 'c' + id)}${c.prop.ref ? `<p class="pghint">Fechas propuestas a partir de ${esc(c.prop.ref)}.</p>` : ''}</section>`; }).join('')}`;
    return `<p class="sub">Captura la generación y las fechas de cada programa. Se proponen con el último calendario registrado, respetando el día de la semana de las sesiones.</p>${W.sel.filter(id => !esCarr(id)).map(id => { const p = CATP.find(x => x.id === id), pr = W.norm[id]; return `<section class="pgwk"><div class="pgwk-h"><span class="pgnom">${esc(p.nom)}</span><b>${esc(p.n)}</b><span class="ichip" style="--c:${colorDe(p.inst)}">${p.inst}</span></div>
      <div class="fg"><label class="f"><span>Generación</span><input class="in" type="number" min="1" data-ng="${id}" value="${pr.gen}"></label><label class="f"><span>Apertura del programa</span><input class="in" type="date" data-na="${id}" value="${pr.ap}"></label></div>
      ${tablaFechas(id, pr, 'n' + id)}${pr.ref ? `<p class="pghint">Fechas propuestas a partir de ${esc(pr.ref)}.</p>` : '<p class="pghint">Programa sin calendario previo: captura las fechas.</p>'}</section>`; }).join('')}`;
  };
  const prDe = key => key[0] === 'c' ? W.carr[key.slice(1)].prop : W.norm[key.slice(1)];
  const leer = () => {
    const sh = document.getElementById('sheet');
    sh.querySelectorAll('[data-fv]').forEach(i => { const [k, fi] = i.dataset.fv.split('|'); prDe(k).filas[+fi].vis = i.value; });
    sh.querySelectorAll('[data-fs]').forEach(i => { const [k, fi, si] = i.dataset.fs.split('|'); prDe(k).filas[+fi].ses[+si].f = i.value; });
    sh.querySelectorAll('[data-fh]').forEach(i => { const [k, fi, si] = i.dataset.fh.split('|'); prDe(k).filas[+fi].ses[+si].h = i.value; });
    sh.querySelectorAll('[data-fp]').forEach(i => { const [k, fi] = i.dataset.fp.split('|'); prDe(k).filas[+fi].p = i.value.trim(); });
    sh.querySelectorAll('[data-ng]').forEach(i => { W.norm[i.dataset.ng].gen = +i.value || 1; });
    sh.querySelectorAll('[data-na]').forEach(i => { W.norm[i.dataset.na].ap = i.value; });
    sh.querySelectorAll('[data-cg]').forEach(i => { W.carr[i.dataset.cg].gen = +i.value || 1; });
    sh.querySelectorAll('[data-ca]').forEach(i => { W.carr[i.dataset.ca].prop.ap = i.value; });
  };
  const valida = () => {
    const n = pasos()[paso - 1];
    if (n === 'Institución' && !W.inst.length) return 'Elige la institución.';
    if (n === 'Catálogo de programas' && !W.sel.length) return 'Selecciona al menos un programa.';
    if (n === 'Aperturas carrusel' && W.sel.filter(esCarr).some(id => !W.carr[id].prop.ap)) return 'Captura la fecha de apertura de cada módulo.';
    if (n === 'Aperturas normales' && W.sel.filter(id => !esCarr(id)).some(id => !W.norm[id].ap)) return 'Captura la fecha de apertura de cada programa.';
    return '';
  };
  const crear = () => {
    const nuevas = [];
    const armar = (id, pr, gen, mod) => { const p = CATP.find(x => x.id === id); const ev = [{ t: 'Apertura del programa', f: pr.ap, h: null, u: mod ? 'M' + mod : null, n: null }];
      pr.filas.forEach(f => { if (f.vis) ev.push({ t: 'Visualización en plataforma', f: f.vis, h: null, u: f.u, n: null, mn: f.nom }); f.ses.forEach(s => { if (s.f) ev.push({ t: s.t, f: s.f, h: s.h || null, u: f.u, n: s.n, mn: f.nom }); }); });
      const g = { pid: id, nom: p.nom, gen, mod: mod || null, inst: p.inst, ap: pr.ap, ev, mods: pr.filas.map(f => ({ u: f.u, n: f.nom, p: f.p || '' })), id: `${id}-g${gen}${mod ? '-m' + mod : ''}`, n: p.n, mes: W.mes, nueva: true };
      const i = GENS.findIndex(x => x.id === g.id); if (i >= 0) GENS[i] = g; else GENS.push(g); PG.chk[g.id] = PG.chk[g.id] || {}; nuevas.push(g); };
    W.sel.forEach(id => { if (esCarr(id)) { const c = W.carr[id]; armar(id, c.prop, c.gen, c.mod); } else armar(id, W.norm[id], W.norm[id].gen); });
    notificar('ap', `Aperturas de ${mesNombre(W.mes)} registradas`, `${PERS[S.yo].n} dio de alta ${nuevas.length} apertura(s): ${nuevas.map(etiquetaGen).join(', ')}.`, nuevas[0].id, null, { gens: nuevas.map(g => g.id), mes: W.mes });
    guardarPG(); closeSheet();
    const k = `${nuevas[0].mes}|${grupoInst(nuevas[0].inst)}`; PG.ag = k; PG.view = 'apeg'; render();
    correoAperturas(PG.feed[0]);
  };
  const pinta = () => {
    asegura(); const ps = pasos(); if (paso > ps.length) paso = ps.length;
    openSheet(`<div class="sh-h"><h2>Aperturas del mes</h2><span class="sub">Paso ${paso} de ${ps.length} · ${ps[paso - 1]}${paso > 1 ? ` · ${mesNombre(W.mes)}` : ''}</span>${X}</div>
      <div class="pgstep">${ps.map((n, i) => `<span class="${i + 1 === paso ? 'on' : i + 1 < paso ? 'ok' : ''}"><i>${i + 1 < paso ? '✓' : i + 1}</i><em>${n}</em></span>`).join('')}</div>
      <div class="pgwz">${cuerpo()}</div>
      <div class="sh-f">${paso > 1 ? '<button class="btn" id="aback">Anterior</button>' : '<button class="btn" data-close>Cancelar</button>'}<button class="btn dark" id="anext">${paso === ps.length && paso > 3 ? 'Completado' : 'Siguiente'}</button></div>`, true);
    const sh = document.getElementById('sheet'), on = (sel, fn) => sh.querySelectorAll(sel).forEach(b => b.onclick = () => { leer(); fn(b); pinta(); });
    on('[data-wm]', b => { W.mes = b.dataset.wm; W.norm = {}; W.carr = {}; });
    on('[data-wi]', b => { const i = b.dataset.wi, uvm = ['UVM B2C', 'UVM Carrusel']; if (W.inst.includes(i)) W.inst = W.inst.filter(x => x !== i); else W.inst = uvm.includes(i) && W.inst.every(x => uvm.includes(x)) ? [...W.inst, i] : [i]; W.sel = W.sel.filter(id => W.inst.includes((CATP.find(p => p.id === id) || {}).inst)); });
    sh.querySelectorAll('[data-wp]').forEach(c => c.onchange = () => { if (c.checked) W.sel.push(c.dataset.wp); else W.sel = W.sel.filter(x => x !== c.dataset.wp); c.closest('.pgcl-r').classList.toggle('on', c.checked); sh.querySelector('.pgcatw .sub').textContent = `${W.sel.length} seleccionado(s)`; });
    const wq = sh.querySelector('#wq'); if (wq) wq.oninput = () => { W.q = wq.value; const pos = wq.selectionStart; pinta(); const n = document.getElementById('wq'); n.focus(); n.setSelectionRange(pos, pos); };
    sh.querySelectorAll('[data-cm]').forEach(s => s.onchange = () => { leer(); W.carr[s.dataset.cm].mod = +s.value; pinta(); });
    sh.querySelectorAll('[data-na],[data-ca]').forEach(i => i.onchange = () => { leer(); toast('Apertura actualizada. Revisa las demás fechas.'); });
    if (sh.querySelector('#aback')) sh.querySelector('#aback').onclick = () => { leer(); paso--; pinta(); };
    sh.querySelector('#anext').onclick = () => { leer(); const e = valida(); if (e) { toast(e); return; } if (paso < ps.length || paso <= 3) { paso++; pinta(); return; } crear(); };
  };
  pinta();
}


// ---------- editor del checklist de un programa ----------
const TIPOS_ARCH = ['PDF', 'PDF para subir', 'Word', 'Excel', 'PowerPoint', 'Video', 'Link', 'Banner', 'Imagen', 'Evaluación', 'Evaluación abierta', 'Foro', 'Página', 'Audio'];
// Componente reutilizable: modelo editable por bloques (archivos sueltos y carpetas)
const modeloDe = tpl => tpl.map(s => ({ k: s.k, s: s.s, t: s.t, ent: agrupar(s.it).map(e => e.f == null ? { a: [e.it[0], e.it[1]] } : { f: e.f, fs: e.files.map(x => [x.it[0], x.n]) }) }));
const faltaCarpeta = M => M.some(s => s.ent.some(e => e.f != null && !e.f.trim() && e.fs.some(a => a[1].trim())));
function aplanarModelo(M) {
  let vacios = 0;
  const tpl = M.map(s => ({ k: s.k, s: s.s, ...(s.t ? { t: s.t } : {}), it: s.ent.flatMap(e => {
    if (e.a) { if (!e.a[1].trim()) { vacios++; return []; } return [[e.a[0], e.a[1].trim().replace(/ › /g, ' - ')]]; }
    const f = e.f.trim(); if (!f) { vacios += e.fs.length; return []; }
    return e.fs.filter(a => a[1].trim() || (vacios++, false)).map(a => [a[0], `${f.replace(/ › /g, ' - ')}${SEPF}${a[1].trim()}`]);
  }) }));
  return { tpl, vacios };
}
function editorHTML(M, abiertos) {
  const selT = (v, attr) => `<select class="in pge-t" ${attr}>${[...new Set([...TIPOS_ARCH, v])].filter(Boolean).map(t => `<option ${t === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const fila = (a, ref, dentro) => `<div class="pge-r ${dentro ? 'dentro' : ''}">${selT(a[0], `data-et="${ref}"`)}<input class="in" data-en="${ref}" value="${esc(a[1])}" placeholder="Título del documento"><span class="pge-mv"><button type="button" data-up="${ref}" aria-label="Subir">↑</button><button type="button" data-dn="${ref}" aria-label="Bajar">↓</button></span><button type="button" class="pge-x" data-del="${ref}" aria-label="Borrar">✕</button></div>`;
  const cuenta = s => s.ent.reduce((n, e) => n + (e.a ? 1 : e.fs.length), 0);
  const nombreSec = s => s.k === 'ini' ? 'Bloque Inicio' : s.k === 'car' ? 'Bloque Carpetas' : s.s + (s.t ? ` · ${s.t}` : '');
  return `<div class="pge">${M.map((s, si) => `<details class="pgacc pge-s" data-si="${si}" ${abiertos[si] ? 'open' : ''}><summary><b>${esc(nombreSec(s))}</b><span class="pgacc-c">${cuenta(s)} archivos · ${s.ent.filter(e => e.f != null).length} carpetas</span></summary>
    <div class="pge-b">${s.ent.map((e, ei) => e.a ? fila(e.a, `${si}.${ei}`) : `<div class="pge-f"><div class="pge-fh"><span class="pgfi">${IC_FOLD}</span><input class="in" data-fn="${si}.${ei}" value="${esc(e.f)}" placeholder="Nombre de la carpeta"><span class="pge-mv"><button type="button" data-up="${si}.${ei}" aria-label="Subir">↑</button><button type="button" data-dn="${si}.${ei}" aria-label="Bajar">↓</button></span><button type="button" class="pge-x" data-del="${si}.${ei}" aria-label="Borrar carpeta">✕</button></div>
        ${e.fs.map((a, fi) => fila(a, `${si}.${ei}.${fi}`, true)).join('')}<button type="button" class="pge-add dentro" data-addf="${si}.${ei}">+ Documento en esta carpeta</button></div>`).join('') || '<p class="sub pge-vacio">Bloque vacío. Agrega una carpeta o un documento.</p>'}
      <div class="pge-acts"><button type="button" class="btn sm" data-addc="${si}">+ Agregar carpeta</button><button type="button" class="btn sm" data-addf="${si}">+ Agregar documento suelto</button></div></div></details>`).join('')}</div>`;
}
function enlazarEditor(sh, M, abiertos, repinta) {
  const ref = r => r.split('.').map(Number);
  const lista = r => { const [si, ei, fi] = ref(r); return fi == null ? [M[si].ent, ei] : [M[si].ent[ei].fs, fi]; };
  const arr = r => { const [si, ei, fi] = ref(r); return fi == null ? M[si].ent[ei].a : M[si].ent[ei].fs[fi]; };
  sh.querySelectorAll('[data-et]').forEach(x => x.onchange = () => { arr(x.dataset.et)[0] = x.value; });
  sh.querySelectorAll('[data-en]').forEach(x => x.oninput = () => { arr(x.dataset.en)[1] = x.value; });
  sh.querySelectorAll('[data-fn]').forEach(x => x.oninput = () => { const [si, ei] = ref(x.dataset.fn); M[si].ent[ei].f = x.value; });
  sh.querySelectorAll('.pge-s').forEach(d => d.ontoggle = () => { abiertos[d.dataset.si] = d.open; });
  const foco = sel => setTimeout(() => { const l = document.querySelectorAll(sel); if (l.length) l[l.length - 1].focus(); }, 80);
  const act = (sel, fn) => sh.querySelectorAll(sel).forEach(b => b.onclick = e => { e.preventDefault(); fn(b); repinta(); });
  act('[data-del]', b => { const [l, i] = lista(b.dataset.del); l.splice(i, 1); });
  act('[data-up]', b => { const [l, i] = lista(b.dataset.up); if (i > 0) [l[i - 1], l[i]] = [l[i], l[i - 1]]; });
  act('[data-dn]', b => { const [l, i] = lista(b.dataset.dn); if (i < l.length - 1) [l[i + 1], l[i]] = [l[i], l[i + 1]]; });
  act('[data-addf]', b => { const [si, ei] = ref(b.dataset.addf); abiertos[si] = true;
    if (ei == null) { M[si].ent.push({ a: ['PDF', ''] }); foco(`#sheet [data-si="${si}"] .pge-b > .pge-r [data-en]`); }
    else { M[si].ent[ei].fs.push(['PDF', '']); foco(`#sheet [data-en^="${si}.${ei}."]`); } });
  act('[data-addc]', b => { const si = +b.dataset.addc; abiertos[si] = true; M[si].ent.push({ f: '', fs: [['PDF', '']] }); foco(`#sheet [data-si="${si}"] [data-fn]`); });
}
function checklistEditor(id) {
  const p = CATP.find(x => x.id === id); if (!p) return;
  const M = modeloDe(tplDe(p)), abiertos = { 0: true };
  const pinta = () => {
    const sh0 = document.getElementById('sheet'), y = sh0 ? sh0.scrollTop : 0;
    openSheet(`<div class="sh-h"><h2>Editar checklist</h2><span class="sub">${esc(p.nom)} · ${esc(p.n)}</span>${X}</div>
      <p class="pghint">Cada bloque lista el título del documento con su tipo. Las carpetas se muestran como bloque con su contenido. Puedes borrar, modificar, reordenar o agregar documentos y carpetas.</p>
      ${editorHTML(M, abiertos)}
      <div class="sh-f"><button class="btn" id="pgeback">Cancelar</button><button class="btn dark" id="pgesave">Guardar checklist</button></div>`, true);
    const sh = document.getElementById('sheet'); sh.scrollTop = y;
    enlazarEditor(sh, M, abiertos, pinta);
    sh.querySelector('#pgeback').onclick = () => programaDetalle(id);
    sh.querySelector('#pgesave').onclick = () => {
      if (faltaCarpeta(M)) { toast('Escribe el nombre de cada carpeta.'); return; }
      const { tpl, vacios } = aplanarModelo(M);
      p.tpl = tpl; p.tplEd = true; guardarPG();
      toast(`Checklist guardado · ${totalTpl(tpl)} elementos${vacios ? ` (${vacios} sin título o sin carpeta se omitieron)` : ''}`);
      programaDetalle(id); render();
    };
  };
  pinta();
}

// ---------- Inicio de Coordinación de Schoology: resumen de aperturas, avisos y calendario de sesiones ----------
function resumenAperturas() {
  const mes = HOY.slice(0, 7), nuevos = GENS.filter(g => g.mes === mes), run = corriendo().filter(r => r.mes === mes);
  const pc = nuevos.length ? Math.round(nuevos.reduce((n, g) => n + pctChk(g), 0) / nuevos.length) : 0, okN = nuevos.filter(g => PG.ok[g.id]).length, pubN = run.filter(pubDe).length;
  const pend = [...nuevos.filter(g => !PG.ok[g.id]).map(g => ({ f: g.ap, t: `${etiquetaGen(g)}`, d: `Apertura · checklist ${pctChk(g)}%`, k: 'n', v: g.id, inst: g.inst })),
    ...run.filter(r => !pubDe(r)).map(r => ({ f: r.f, t: `${etiquetaGen(r.g)} · ${r.u}`, d: 'Publicación del módulo', k: 'r', v: `${r.g.id}¦${r.u}`, inst: r.g.inst }))].sort((a, b) => a.f.localeCompare(b.f));
  return `<section class="card pgres"><div class="ch"><h3>Aperturas de ${MES[+mes.slice(5) - 1]}</h3><button class="btn sm r" id="pgresgo">Ir a Aperturas</button></div>
    <div class="pgres-k"><div class="pgres-c n"><span class="pgap3-i n">N</span><div><small>Programas nuevos</small><b>${nuevos.length}</b><em>${okN} de ${nuevos.length} confirmados · checklist ${pc}%</em>${barra(pc)}</div></div>
      <div class="pgres-c r"><span class="pgap3-i r">C</span><div><small>Programas corriendo</small><b>${run.length}</b><em>${pubN} de ${run.length} módulos publicados</em>${barra(run.length ? Math.round(pubN * 100 / run.length) : 0)}</div></div></div>
    <h4 class="pgres-t">Pendientes del mes <span>${pend.length}</span></h4>
    ${pend.length ? `<div class="pgres-l">${pend.slice(0, 7).map(x => `<button class="pgres-r ${x.f < HOY ? 'tarde' : x.f === HOY ? 'hoy' : ''}" data-res="${x.k}¦${x.v}" style="--c:${colorDe(x.inst)}"><span class="f"><b>${+x.f.slice(8)}</b><small>${MES[+x.f.slice(5, 7) - 1].slice(0, 3)}</small></span><span class="t"><b>${esc(x.t)}</b><small>${x.d}${x.f < HOY ? ' · vencido' : x.f === HOY ? ' · hoy' : ''}</small></span><span class="pgap3-i ${x.k}">${x.k === 'n' ? 'N' : 'C'}</span></button>`).join('')}${pend.length > 7 ? `<p class="sub">y ${pend.length - 7} más en Aperturas</p>` : ''}</div>` : '<p class="sub">Todo confirmado y publicado este mes.</p>'}</section>`;
}
function calSesiones() {
  const ws = add(lunes(HOY), (PG.sw || 0) * 7), dias = Array.from({ length: 7 }, (_, i) => add(ws, i));
  const evs = eventos().filter(e => esSesion(e.t) && e.f >= dias[0] && e.f <= dias[6]);
  const horas = [...new Set(evs.map(e => e.h || '—'))].sort((a, b) => a === '—' ? 1 : b === '—' ? -1 : a.localeCompare(b));
  const tipos = [...new Set(evs.map(e => e.t))];
  const chip = e => `<button class="pgsc-e" style="--c:${tcolL(e.t)}" data-sc="${e.g.id}¦${e.u || ''}" title="${esc(e.g.n)}"><b>${esc(e.g.nom)} G${e.g.gen}</b><span>${esc(tcorto(e.t))}${e.n ? ' ' + e.n : ''} · ${esc(e.u || '')}</span></button>`;
  const grid = `<div class="pgsc-g" style="--n:${horas.length}"><span class="pgsc-c"></span>${dias.map(f => `<span class="pgsc-d ${f === HOY ? 'hoy' : ''}"><small>${DSEM[dOf(f).getDay()].slice(0, 3)}</small><b>${+f.slice(8)}</b><em>${evs.filter(e => e.f === f).length || ''}</em></span>`).join('')}
    ${horas.map(h => `<span class="pgsc-h">${h === '—' ? 'Sin hora' : h}</span>${dias.map(f => `<div class="pgsc-cell ${f === HOY ? 'hoy' : ''}">${evs.filter(e => e.f === f && (e.h || '—') === h).map(chip).join('')}</div>`).join('')}`).join('')}</div>`;
  const lista = dias.filter(f => evs.some(e => e.f === f)).map(f => `<div class="pgsc-ld ${f === HOY ? 'hoy' : ''}"><div class="pgsc-lf"><b>${+f.slice(8)}</b><small>${DSEM[dOf(f).getDay()].slice(0, 3)}</small></div><div class="pgsc-ll">${evs.filter(e => e.f === f).sort((a, b) => (a.h || '99').localeCompare(b.h || '99')).map(e => `<div class="pgsc-li"><span class="h">${e.h || '—'}</span>${chip(e)}</div>`).join('')}</div></div>`).join('');
  return `<section class="card pgsescal"><div class="ch"><h3>Calendario de sesiones</h3><span class="sub">${fs(dias[0])} – ${fs(dias[6])} · ${evs.length} sesiones de ${new Set(evs.map(e => e.g.id)).size} generaciones</span>
      <div class="r pgcal-nav"><button class="ibtn" id="pgswp" aria-label="Semana anterior">‹</button>${PG.sw ? '<button class="btn sm" id="pgswt">Esta semana</button>' : ''}<button class="ibtn" id="pgswn" aria-label="Semana siguiente">›</button></div></div>
    <div class="pgsc-ley">${tipos.map(t => `<span style="--c:${tcolL(t)}"><i></i>${esc(tcorto(t))}</span>`).join('')}</div>
    ${evs.length ? `<div class="pgsc-w">${grid}</div><div class="pgsc-lista">${lista}</div>` : '<p class="sub">Sin sesiones esta semana.</p>'}</section>`;
}
const _renderInicio0 = renderInicio;
renderInicio = function () {
  _renderInicio0();
  if (!esCoordSch(S.yo)) return;
  const band = document.querySelector('#main > .band'); if (!band) return;
  band.insertAdjacentHTML('afterend', `<div class="pgini">${resumenAperturas()}${avisosCard(avisosHoy(), true)}</div>`);
  const sem = document.querySelector('#main .week'); const secSem = sem && sem.closest('section');
  (secSem || document.querySelector('#main > .pgini')).insertAdjacentHTML('afterend', calSesiones());
  const ir = (fn) => { cargarProgramas(); fn(); };
  document.getElementById('pgresgo').onclick = () => { S.view = 'prog'; PG.view = 'ape'; render(); };
  document.querySelectorAll('[data-res]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.res.split(/¦(.*)/s); ir(() => k === 'n' ? genDetalle(v) : abrirAviso(v)); });
  document.querySelectorAll('.pgav [data-avg]').forEach(b => b.onclick = () => abrirAviso(b.dataset.avg));
  document.querySelectorAll('.pgav [data-avt]').forEach(d => d.ontoggle = () => { PG.abiertas['av' + d.dataset.avt] = d.open; });
  document.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { const [id, u] = b.dataset.sc.split('¦'); const g = GENS.find(x => x.id === id); if (u && g && corriendo().some(r => r.g.id === id && r.u === u)) modDetalle(id, u); else genDetalle(id); });
  const nav = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = () => { fn(); render(); }; };
  nav('pgswp', () => { PG.sw = (PG.sw || 0) - 1; }); nav('pgswn', () => { PG.sw = (PG.sw || 0) + 1; }); nav('pgswt', () => { PG.sw = 0; });
};

// ---------- Ajustes: pestaña Programas (Coordinación de Schoology y logos) ----------
const _renderAjustes0 = renderAjustes;
renderAjustes = function () {
  const quiere = FA.tab === 'prog';
  if (quiere) FA.tab = 'perfil';
  _renderAjustes0();
  const tabs = document.getElementById('atabs'); if (!tabs || !PERS[S.yo].maestra) { if (quiere) FA.tab = 'perfil'; return; }
  tabs.insertAdjacentHTML('beforeend', '<button data-at="prog">Programas</button>');
  tabs.querySelector('[data-at="prog"]').onclick = () => { FA.tab = 'prog'; render(); };
  if (!quiere) return;
  FA.tab = 'prog'; cargarProgramas();
  tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.at === 'prog'));
  while (tabs.nextElementSibling) tabs.nextElementSibling.remove();
  const C = PERS[PG.coord] || {};
  tabs.insertAdjacentHTML('afterend', `
    <section class="card"><div class="ch"><h3>Coordinación de Schoology</h3><span class="sub r">Recibe los avisos de plataforma y grabaciones</span></div>
      <div class="fg"><label class="f"><span>Usuario Gestión designado</span><select class="in" id="ajcoord">${Object.entries(PERS).filter(([, p]) => p.gestion && !p.off).map(([k, p]) => `<option value="${k}" ${PG.coord === k ? 'selected' : ''}>${esc(p.n)} · ${esc(p.rol)}</option>`).join('') || '<option>Sin usuarios tipo Gestión</option>'}</select></label>
        <div class="f"><span>Dónde los ve</span><div class="ro">Página de Inicio, notificación en la app y correo</div></div></div>
      <table class="ntab" style="margin-top:12px"><thead><tr><th>Aviso</th><th>Cuándo</th></tr></thead><tbody>
        <tr><td>Verificar que todo esté en orden</td><td>7 días antes de cada apertura</td></tr>
        <tr><td>Revisar Schoology</td><td>1 día antes de la apertura</td></tr>
        <tr><td><b style="color:var(--bad)">Recuerda llenar tus checklist de plataforma</b></td><td>1 día antes, si el checklist no está completo</td></tr>
        <tr><td>Sesiones del día (programa, generación, tipo y número)</td><td>El día de las sesiones</td></tr>
        <tr><td>Pedir a la coordinación las grabaciones</td><td>1 día después de cada sesión</td></tr>
        <tr><td>Subir grabaciones pendientes</td><td>Diario, hasta marcarlas en el checklist</td></tr></tbody></table>
      <p class="sub" style="margin-top:10px">${esc(C.n || '')} también tiene acceso a la página Programas para llenar los checklist.</p></section>
    <section class="card"><div class="ch"><h3>Logos de instituciones</h3><span class="sub r">Se usan en las tarjetas de Aperturas y en los programas sin portada</span></div>
      <div class="pglogos">${MARCAS.map(m => `<div class="pglogo" style="--c:${m.c}"><div class="pglogo-v">${IMG.logo[m.k] ? `<img src="${IMG.logo[m.k]}" alt="Logo ${m.n}">` : `<em>${m.n}</em>`}</div>
        <div class="pglogo-t"><b>${m.n}</b><small>${m.d}</small><span class="pglogo-c"><i></i>Color de etiquetas ${m.c}</span>
          <div class="pghero-b"><label class="btn sm"><input type="file" accept="image/*" data-lg="${m.k}" hidden>${IMG.logo[m.k] ? 'Cambiar logo' : 'Subir logo'}</label>${IMG.logo[m.k] ? `<button class="btn sm" data-lgx="${m.k}">Quitar</button>` : ''}</div></div></div>`).join('')}</div>
      <p class="sub" style="margin-top:10px">Usa PNG con fondo transparente para que el logo se vea limpio sobre el color de la institución.</p></section>`);
  document.getElementById('ajcoord').onchange = e => { PG.coord = e.target.value; guardarPG(); toast(`${PERS[PG.coord].n} recibirá los avisos de Coordinación de Schoology`); render(); };
  document.querySelectorAll('[data-lg]').forEach(x => x.onchange = async e => { const f = e.target.files[0]; if (!f) return; try { IMG.logo[x.dataset.lg] = await leerImagen(f, 360); if (guardarIMG()) toast(`Logo de ${x.dataset.lg} actualizado`); else delete IMG.logo[x.dataset.lg]; } catch (er) { toast('No se pudo leer la imagen.'); } render(); });
  document.querySelectorAll('[data-lgx]').forEach(b => b.onclick = () => { delete IMG.logo[b.dataset.lgx]; guardarIMG(); toast('Logo eliminado'); render(); });
};

// ---------- correo informativo: aperturas registradas ----------
function correoAperturas(n) {
  const gens = (n.gens || []).map(id => GENS.find(g => g.id === id)).filter(Boolean);
  const dest = Object.values(PERS).filter(p => (p.admin || (p.ext && p.tipo === 'Académico')) && !p.off).map(p => p.n);
  openSheet(`<div class="sh-h"><h2>Correo informativo enviado</h2><span class="sub">${n.h} · ${flarga(n.f)}</span>${X}</div>
    <div class="pgmail"><div class="pgmail-h"><div><small>De</small><b>Innovación &amp; Disrupción · notificaciones</b></div><div><small>Para</small><b>${esc(dest.join(', '))}</b></div><div><small>Asunto</small><b>Aperturas de ${mesNombre(n.mes)} registradas en plataforma</b></div></div>
      <div class="pgmail-b"><p>Hola:</p><p><b>${esc((PERS[n.por] || {}).n || 'Gestión')}</b> registró las aperturas de <b>${mesNombre(n.mes)}</b>. Este es el desglose de lo que se dio de alta:</p>
        <table class="pgmail-t"><thead><tr><th>Programa</th><th>Generación</th><th>Institución</th><th>Apertura</th><th>Módulos</th><th>Sesiones</th></tr></thead><tbody>${gens.map(g => `<tr><td><b>${esc(g.nom)}</b><small>${esc(g.n)}</small></td><td>G${g.gen}${g.mod ? ` · M${g.mod}` : ''}</td><td>${esc(g.inst)}</td><td>${fs(g.ap)}</td><td>${new Set(g.ev.filter(e => e.u).map(e => e.u)).size}</td><td>${g.ev.filter(e => esSesion(e.t)).length}</td></tr>`).join('')}</tbody></table>
        <p>El calendario de cada generación ya está en el calendario general. Recibirás otro aviso cuando se confirme que todo está en orden en Schoology y cada vez que se suba una grabación.</p>
        <p class="pgmail-f">Correo informativo, no requiere respuesta.</p></div></div>
    <div class="sh-f"><button class="btn dark" data-close>Entendido</button></div>`, true);
}

// ---------- Editar una apertura: fechas o quitar un programa ----------
function pgBorrarGen(g) { } // en producción también se borra de la base
function quitarGen(id) {
  const g = GENS.find(x => x.id === id); if (!g) return;
  openSheet(`<div class="sh-h"><h2>Quitar de la apertura</h2>${X}</div>
    <p>Vas a quitar <b>${esc(etiquetaGen(g))}</b> · ${esc(g.n)} (apertura ${flarga(g.ap)}) de las aperturas de ${mesNombre(g.mes)}.</p>
    <p class="sub">Se borran también su calendario y su checklist de plataforma. Esta acción no se puede deshacer.</p>
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn pgdelb" id="qgok">Sí, quitar programa</button></div>`);
  document.getElementById('qgok').onclick = () => {
    const i = GENS.findIndex(x => x.id === id); if (i >= 0) GENS.splice(i, 1);
    delete PG.chk[id]; delete PG.ok[id]; Object.keys(PG.pub).filter(k => k.startsWith(id + '|')).forEach(k => delete PG.pub[k]);
    pgBorrarGen(g); guardarPG(); closeSheet(); toast(`${etiquetaGen(g)} se quitó de la apertura`); render();
  };
}
function editarFechas(id) {
  const g = GENS.find(x => x.id === id); if (!g) return;
  const evs = g.ev.map((e, i) => ({ ...e, i })).sort((a, b) => (a.u || '').localeCompare(b.u || '', 'es', { numeric: true }) || (a.f || '').localeCompare(b.f || ''));
  const porU = {}; evs.forEach(e => { (porU[e.u || '·'] = porU[e.u || '·'] || []).push(e); });
  openSheet(`<div class="sh-h"><h2>Editar fechas</h2><span class="sub">${esc(etiquetaGen(g))} · ${esc(g.n)}</span>${X}</div>
    <div class="fg"><label class="f"><span>Fecha de apertura</span><input class="in" type="date" id="efap" value="${g.ap}"></label>
      <div class="f"><span>Mes de apertura</span><div class="ro" id="efmes">${mesNombre(mesAp(g.ap)).replace(/^./, c => c.toUpperCase())}</div></div></div>
    ${Object.entries(porU).map(([u, l]) => `<h3 class="sh3">${u === '·' ? 'Fechas generales' : esc(u.replace(/^M/, 'Módulo '))}</h3>
      <div class="pgefl">${l.map(e => `<label class="pgef" style="--c:${tcol(e.t)}"><span>${esc(e.t)}${e.n ? ' ' + e.n : ''}</span><input class="in" type="date" data-ef="${e.i}" value="${e.f || ''}"><input class="in" type="time" data-eh="${e.i}" value="${e.h || ''}"></label>`).join('')}</div>`).join('')}
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="efok">Guardar fechas</button></div>`, true);
  const ap = document.getElementById('efap');
  ap.oninput = () => { document.getElementById('efmes').textContent = mesNombre(mesAp(ap.value) || g.mes).replace(/^./, c => c.toUpperCase()); };
  document.getElementById('efok').onclick = () => {
    if (!ap.value) { toast('Escribe la fecha de apertura.'); return; }
    const antes = g.ap; g.ap = ap.value; g.mes = g.mesFijo || mesAp(g.ap);
    document.querySelectorAll('[data-ef]').forEach(x => { const e = g.ev[+x.dataset.ef]; e.f = x.value || e.f; });
    document.querySelectorAll('[data-eh]').forEach(x => { const e = g.ev[+x.dataset.eh]; e.h = x.value || ''; });
    const evAp = g.ev.find(e => e.t === 'Apertura del programa'); if (evAp && evAp.f === antes) evAp.f = g.ap;
    guardarPG(); closeSheet(); toast('Fechas actualizadas. El calendario general ya muestra los cambios.');
    if (PG.view === 'apeg') { const k = `${g.mes}|${grupoInst(g.inst)}`; PG.ag = k; } render();
  };
}

/* =====================================================================
   TIPOS DE USUARIO: Gestión (Schoology) y Área solicitante
   Solicitudes al área de Innovación & Disrupción y avisos de plataforma
   ===================================================================== */
const esGes = k => !!(PERS[k] && PERS[k].gestion);
const esAcad = k => !!(PERS[k] && PERS[k].ext && PERS[k].tipo === 'Académico');

// ---------- solicitudes al área ----------
const SOL = [];
const SOLST = { 'Recibida': '#3C74D6', 'En análisis': '#D99A12', 'Información solicitada': '#E86A17', 'Aceptada': '#2E9E62', 'No procede': '#8FA192' };
const solChip = st => `<span class="ichip" style="--c:${SOLST[st] || '#8FA192'}">${st}</span>`;
function solicitudForm() {
  const yo = PERS[S.yo], areaDef = yo.area || (yo.gestion ? 'Académico' : AREAS[0]);
  openSheet(`<div class="sh-h"><h2>Solicitud al área de Innovación &amp; Disrupción</h2>${X}</div>
    <p class="sub">Cuéntanos qué necesitas. La solicitud llega a Fernanda y a Ximena; te avisaremos cuando la revisen.</p>
    <div class="fg"><label class="f full"><span>¿Qué necesitas?</span><input class="in" id="sot" placeholder="Ej. Curso de inducción a Schoology para profesores"></label>
      <label class="f"><span>Tipo de proyecto</span><select class="in" id="sotp">${TIPOS.map(x => `<option>${x}</option>`).join('')}</select></label>
      <label class="f"><span>Institución</span><select class="in" id="soi">${INSTS.map(x => `<option>${x}</option>`).join('')}</select></label>
      <label class="f"><span>Área solicitante</span><select class="in" id="soa">${AREAS.map(x => `<option ${x === areaDef ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="f"><span>Fecha deseada</span><input class="in" type="date" id="sof" value="${add(HOY, 21)}" min="${HOY}"></label>
      <label class="f full"><span>Objetivo o necesidad</span><textarea class="in" id="soo" rows="3" placeholder="Qué problema resuelve y para quién"></textarea></label>
      <label class="f full"><span>Entregables esperados</span><textarea class="in" id="soe" rows="2" placeholder="Qué esperas recibir al final"></textarea></label>
      <div class="f"><span>Prioridad</span><div class="opts" id="sop">${['Alta', 'Media', 'Baja'].map(x => `<button type="button" class="opt ${x === 'Media' ? 'on' : ''}" data-x="${x}">${x}</button>`).join('')}</div></div>
      <label class="f"><span>Material de apoyo (opcional)</span><input class="in" id="sol" placeholder="Enlace a Drive o documento"></label></div>
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="sook">Enviar solicitud</button></div>`);
  document.querySelectorAll('#sop .opt').forEach(b => b.onclick = () => document.querySelectorAll('#sop .opt').forEach(x => x.classList.toggle('on', x === b)));
  document.getElementById('sook').onclick = () => {
    const v = id => document.getElementById(id).value.trim();
    if (!v('sot') || !v('soo')) { toast('Escribe qué necesitas y el objetivo.'); return; }
    SOL.unshift({ id: 's' + Date.now().toString(36), t: v('sot'), tipo: v('sotp'), inst: v('soi'), area: v('soa'), obj: v('soo'), ent: v('soe'), fdes: v('sof'), pri: (document.querySelector('#sop .on') || {}).dataset?.x || 'Media', link: v('sol'), por: S.yo, f: HOY, st: 'Recibida', hist: [{ f: HOY, st: 'Recibida', por: S.yo }] });
    const s0 = SOL[0]; guardar(() => q(SB.from('solicitudes').insert({ id: s0.id, titulo: s0.t, tipo: s0.tipo, institucion: s0.inst, area: s0.area, objetivo: s0.obj, entregables: s0.ent, fecha_deseada: s0.fdes, prioridad: s0.pri, link: s0.link, por: S.yo, fecha: HOY, estado: s0.st, hist: s0.hist })), 'Solicitud enviada. Fernanda y Ximena recibieron el aviso.'); closeSheet(); render();
  };
}
function solDetalle(id) {
  const s = SOL.find(x => x.id === id); if (!s) return; const adm = PERS[S.yo].admin;
  openSheet(`<div class="sh-h">${solChip(s.st)}<span class="chip">${esc(s.tipo)}</span><span class="chip">${esc(s.inst)}</span>${X}</div>
    <h2 class="ptitle">${esc(s.t)}</h2><p class="sub">Solicitada por ${esc(PERS[s.por].n)} · ${esc(s.area)} · ${flarga(s.f)}</p>
    <div class="dl"><div><small>Fecha deseada</small><b>${fs(s.fdes)}</b></div><div><small>Prioridad</small><b>${esc(s.pri)}</b></div><div><small>Área</small><b>${esc(s.area)}</b></div>${s.link ? `<div><small>Material de apoyo</small><b>${esc(s.link)}</b></div>` : ''}</div>
    <h3 class="sh3">Objetivo o necesidad</h3><p class="iobj">${esc(s.obj)}</p>
    ${s.ent ? `<h3 class="sh3">Entregables esperados</h3><p class="iobj">${esc(s.ent)}</p>` : ''}
    <h3 class="sh3">Seguimiento</h3><div class="soltl">${s.hist.map(h => `<div class="solti"><span style="background:${SOLST[h.st] || '#8FA192'}"></span><div><b>${h.st}</b><small>${esc(PERS[h.por].n)} · ${fs(h.f)}${h.com ? ` · ${esc(h.com)}` : ''}</small></div></div>`).join('')}</div>
    ${adm && !['Aceptada', 'No procede'].includes(s.st) ? `<div class="fg" style="margin-top:12px"><label class="f full"><span>Comentario para quien solicita</span><textarea class="in" id="soc" rows="2" placeholder="Opcional al aceptar; necesario si pides información o no procede"></textarea></label></div>
    <div class="sh-f"><button class="btn" id="sono">No procede</button><button class="btn" id="soinf">Pedir información</button>${s.st === 'Recibida' ? '<button class="btn" id="soan">En análisis</button>' : ''}<button class="btn dark" id="soac">Aceptar y crear proyecto</button></div>`
      : '<div class="sh-f"><button class="btn dark" data-close>Cerrar</button></div>'}`, true);
  const paso = (st, req) => { const com = (document.getElementById('soc') || {}).value?.trim() || ''; if (req && !com) { toast('Escribe un comentario para quien solicita.'); return false; } s.st = st; s.hist.push({ f: HOY, st, por: S.yo, com }); guardar(() => q(SB.from('solicitudes').update({ estado: s.st, hist: s.hist }).eq('id', s.id))); return true; };
  const b = x => document.getElementById(x);
  if (b('soan')) b('soan').onclick = () => { if (paso('En análisis')) { toast(`${PERS[s.por].n} verá que su solicitud está en análisis.`); solDetalle(id); render(); } };
  if (b('soinf')) b('soinf').onclick = () => { if (paso('Información solicitada', true)) { toast(`Se pidió información a ${PERS[s.por].n}.`); solDetalle(id); render(); } };
  if (b('sono')) b('sono').onclick = () => { if (paso('No procede', true)) { toast('Solicitud cerrada.'); closeSheet(); render(); } };
  if (b('soac')) b('soac').onclick = () => { if (!paso('Aceptada')) return; render(); proyectoForm();
    const set = (k, val) => { const el = document.getElementById(k); if (el) el.value = val; };
    set('fn', s.t); set('ft', s.tipo); set('fi', s.inst); set('fa', s.area); set('fs', s.f); set('fc', s.fdes);
    toast('Solicitud aceptada. Revisa los datos y crea el proyecto.'); };
}
const solCard = () => { const mias = SOL.filter(s => s.por === S.yo);
  return `<section class="card solc"><div class="solc-h"><span class="solc-i"><svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2-6z"/></svg></span><div><h3>Solicitud al área de Innovación &amp; Disrupción</h3><p>Pide un proyecto, recurso o mejora. Te avisamos cuando lo revisemos.</p></div><button class="btn dark" id="solnew"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nueva solicitud</button></div>
    ${mias.length ? `<div class="soll">${mias.slice(0, 4).map(s => `<button class="solr" data-sol="${s.id}"><span class="t"><b>${esc(s.t)}</b><small>Enviada el ${fs(s.f)} · fecha deseada ${fs(s.fdes)}</small></span>${solChip(s.st)}</button>`).join('')}</div>` : ''}</section>`; };
const bindSol = () => { const n = document.getElementById('solnew'); if (n) n.onclick = solicitudForm; document.querySelectorAll('[data-sol]').forEach(b => b.onclick = () => solDetalle(b.dataset.sol)); };

// ---------- Inicio del área solicitante ----------
const _renderAcInicio0 = renderAcInicio;
renderAcInicio = function () {
  _renderAcInicio0();
  const band = document.querySelector('#main > .band'); if (!band) return;
  band.insertAdjacentHTML('afterend', solCard());
  const sol = document.querySelector('#main > .solc');
  if (!document.querySelector('#main .acrev')) sol.insertAdjacentHTML('afterend', '<section class="card acrev"><div class="ch"><h3>Entregables por revisar</h3><span class="badge r">0</span></div><div class="empty">No tienes entregables pendientes de revisar.</div></section>');
  const mias = A.filter(a => a.r === S.yo && a.st !== 'Terminado').sort((a, b) => (a.f + a.h).localeCompare(b.f + b.h));
  const row = document.querySelector('#main > .row2');
  (row || document.querySelector('#main > .acrev')).insertAdjacentHTML('afterend', `<section class="card"><div class="ch"><h3>Mis actividades pendientes</h3><span class="badge r">${mias.length}</span></div><span class="hint" style="text-align:left">Actividades de proyectos donde participa tu área. Al marcarlas, se envían a revisión.</span>
    ${mias.length ? `<div class="rows">${mias.map(a => { const p = PROY.find(x => x.id === a.p) || { n: '', c: '#8FA192' }, venc = a.f < HOY; return `<div class="rw"><span class="okc ${a.st === 'Necesita revisión' ? 'yes' : 'pen'}">${a.st === 'Necesita revisión' ? '⟳' : '–'}</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m">${venc ? `<b style="color:var(--bad)">Venció el ${fs(a.f)}</b>` : `<b>${fs(a.f)} · ${a.h}</b>`} · ${esc(p.n)}${a.st === 'Necesita revisión' ? ' · enviada a revisión' : ''}</div></div>${a.st === 'Necesita revisión' ? '' : `<button class="btn sm" data-acdone="${a.id}">Marcar como hecha</button>`}</div>`; }).join('')}</div>` : '<div class="empty">No tienes actividades pendientes.</div>'}</section>`);
  bindSol();
  document.querySelectorAll('[data-acdone]').forEach(b => b.onclick = () => { const a = A.find(x => x.id === b.dataset.acdone); a.st = 'Necesita revisión'; guardar(() => q(SB.rpc('area_entregar', { p_actividad: a.id }))); toast(`Actividad enviada a revisión con ${PERS[a.sup] ? PERS[a.sup].n : 'la supervisión'}.`); render(); });
};

// ---------- Inicio del usuario Gestión ----------
const _renderInicio1 = renderInicio;
renderInicio = function () {
  _renderInicio1();
  if (!esGes(S.yo)) return;
  // Gestión no participa en Innovación semanal
  const inn = document.querySelector('#main .inn-card'); if (inn) inn.remove();
  document.querySelector('#main > .band').insertAdjacentHTML('afterend', solCard());
  bindSol();
};

// ---------- Por revisar del usuario Gestión ----------
const _renderAcRev0 = renderAcRev;
renderAcRev = function () {
  if (!esGes(S.yo)) return _renderAcRev0();
  const rev = A.filter(a => a.sup === S.yo && a.st === 'Necesita revisión'), hechas = A.filter(a => a.sup === S.yo && a.st === 'Terminado');
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Por revisar</h1><span class="date">Actividades que te enviaron a revisión</span><div class="acts">${verComo()}</div></div>
    <section class="card"><div class="ch"><h3>Esperan tu revisión</h3><span class="badge r">${rev.length}</span></div>${rev.length ? `<div class="rows">${rev.map(a => `<div class="rw"><span class="okc" style="background:#3C74D6;color:#fff">!</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m">${esc(PERS[a.r].n)} · ${esc((PROY.find(p => p.id === a.p) || {}).n || '')} · entrega ${fs(a.f)}</div></div><button class="btn sm" data-gerev="${a.id}">Revisar</button></div>`).join('')}</div>` : '<div class="empty">No tienes actividades por revisar.</div>'}</section>
    <section class="card"><div class="ch"><h3>Revisadas</h3><span class="badge r">${hechas.length}</span></div>${hechas.length ? `<div class="rows">${hechas.map(a => `<div class="rw"><span class="okc yes">✓</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m">${esc(PERS[a.r].n)}</div></div></div>`).join('')}</div>` : '<div class="empty">Aún no hay actividades revisadas.</div>'}</section>`;
  bindVerComo();
  document.querySelectorAll('[data-gerev]').forEach(b => b.onclick = () => actividad(b.dataset.gerev));
};

// ---------- Proyectos (administradoras): solicitudes recibidas ----------
const _renderProy0 = renderProy;
renderProy = function () {
  _renderProy0();
  if (!PERS[S.yo].admin) return;
  const abiertas = SOL.filter(s => !['Aceptada', 'No procede'].includes(s.st)); if (!abiertas.length) return;
  const top = document.querySelector('#main > .top'); if (!top) return;
  top.insertAdjacentHTML('afterend', `<section class="card solin"><div class="ch"><h3>Solicitudes recibidas</h3><span class="badge r">${abiertas.length}</span><span class="sub r">De áreas solicitantes y del equipo</span></div>
    <div class="soll">${abiertas.map(s => `<button class="solr" data-sol="${s.id}"><span class="t"><b>${esc(s.t)}</b><small>${esc(PERS[s.por].n)} · ${esc(s.area)} · prioridad ${esc(s.pri).toLowerCase()} · para el ${fs(s.fdes)}</small></span>${solChip(s.st)}</button>`).join('')}</div></section>`);
  document.querySelectorAll('.solin [data-sol]').forEach(b => b.onclick = () => solDetalle(b.dataset.sol));
};

// ---------- campana: solicitudes y avisos de plataforma ----------
SECN.prog = 'Programas';
NICO.sol = ['✉', '#3C74D6']; NICO.pap = ['▦', '#1F5337']; NICO.pok = ['✓', '#2E9E62']; NICO.pgrab = ['▶', '#5E9A22'];
const _pendientesDe0 = pendientesDe;
pendientesDe = function (k) {
  const out = _pendientesDe0(k).filter(x => !(x.view === 'prog' && x.tipo === 'ses') && !(esGes(k) && ['inn', 'iniv', 'ind'].includes(x.view))), yo = PERS[k];
  if (yo.admin) SOL.filter(s => s.st === 'Recibida').forEach(s => out.push({ view: 'proy', tipo: 'sol', txt: `Nueva solicitud: ${s.t}`, det: `${PERS[s.por].n} · ${s.area}`, go: () => { S.view = 'proy'; render(); solDetalle(s.id); }, urg: false }));
  if (!yo.admin) SOL.filter(s => s.por === k && s.st === 'Información solicitada').forEach(s => out.push({ view: 'ini', tipo: 'aj', txt: `Completa tu solicitud: ${s.t}`, det: (s.hist[s.hist.length - 1] || {}).com || '', go: () => solDetalle(s.id), urg: true }));
  if (yo.admin || esAcad(k)) PG.feed.filter(n => n.f === HOY && !n.leido[k]).forEach(n => out.push({ view: 'prog', tipo: n.tipo === 'ap' ? 'pap' : n.tipo === 'grab' ? 'pgrab' : 'pok', txt: n.t, det: `${n.d} · ${n.h}`, go: () => { n.leido[k] = 1; guardarPG(); if (n.tipo === 'ap') correoAperturas(n); else if (n.u && corriendo().some(r => r.g.id === n.gid && r.u === n.u)) modDetalle(n.gid, n.u); else genDetalle(n.gid); render(); }, urg: false }));
  return out;
};

// ---------- Ajustes: notificaciones nuevas, permisos y tipo de usuario ----------
NTIP.push(['apReg', 'Aperturas del mes registradas: desglose de lo que dio de alta Gestión (informativo, el mismo día)', 'Administradoras y Académico'],
  ['apOk', 'Todo está en orden en plataforma: apertura confirmada o módulo publicado (el mismo día)', 'Administradoras y Académico'],
  ['apGrab', 'Grabación de sesión disponible en plataforma, al marcarla Gestión (el mismo día)', 'Administradoras y Académico'],
  ['sol', 'Nueva solicitud al área de Innovación & Disrupción', 'Administradoras']);
Object.assign(CFG.notif, { apReg: [true, true], apOk: [true, true], apGrab: [true, true], sol: [true, true] });
PERMS.forEach(r => { const n = r[0];
  const area = /^Ver Inicio/.test(n) ? 'Inicio y Mis proyectos' : /^Revisar/.test(n) ? 'Entregables de su área' : 0;
  const ges = /^Ver Inicio/.test(n) ? 'Inicio y Mis proyectos' : /^Ver Dashboard/.test(n) ? 'Solo Programas' : /^Crear proyectos/.test(n) ? 0 : /^Agregar actividades/.test(n) ? 1 : /^Editar actividades/.test(n) ? 'Las suyas' : /^Revisar/.test(n) ? 'Si es supervisor asignado' : /^Enviar reporte/.test(n) ? 1 : 0;
  const ext = /^Ver Inicio/.test(n) ? 'Inicio y Mis proyectos' : /^Ver Dashboard/.test(n) ? 'Solo Programas (consulta)' : /^Revisar/.test(n) ? 'Entregables de su área' : 0;
  r.push(ges, ext, area); });
PERMS.push(['Enviar solicitudes al área de Innovación & Disrupción', 1, 1, 0, 0, 1, 1, 1],
  ['Programas: dar de alta aperturas, llenar checklist, confirmar plataforma y publicar módulos', 1, 1, 0, 0, 1, 0, 0],
  ['Avisos de plataforma: aperturas registradas, todo en orden y grabaciones', 1, 1, 0, 0, 0, 1, 0],
  ['Por revisar', 0, 0, 0, 0, 'Actividades que le asignan', 'Entregables de su área', 'Entregables de su área']);

// Coordinación de Schoology = usuario Gestión
const _cargarProgramas0 = cargarProgramas;
cargarProgramas = function () { const ya = CATP.length; _cargarProgramas0(); if (!ya || !PG.coord || !esGes(PG.coord)) { const g = Object.keys(PERS).find(esGes); if (g && !esGes(PG.coord)) PG.coord = g; } };

// ---------- barra inferior en teléfono ----------
TABS.ext = [['navIni', 'Inicio', 'ini'], ['navProy', 'Proyectos', 'proy'], ['navRev', 'Por revisar', 'rev'], ['navProg', 'Programas', 'prog']];
TABS.acad = TABS.ext; TABS.ges = TABS.ext;
TABS.ext = [['navIni', 'Inicio', 'ini'], ['navProy', 'Proyectos', 'proy'], ['navRev', 'Por revisar', 'rev'], ['navAdmin', 'Perfil', 'aj']];

// Programas siempre abre en su página principal desde el menú
(() => { const b = document.getElementById('navProg'), o = b.onclick; b.onclick = () => { PG.view = 'home'; o && o(); }; })();


// ---------- Áreas solicitantes y Académico: revisión de actividades y proyecto entregado ----------
// Proyectos entregados a tu área (últimos 7 días); el correo lo envía la base al terminar el proyecto
const ENT_LEI = (() => { try { return new Set(JSON.parse(localStorage.getItem('id-entregas-leido') || '[]')); } catch (e) { return new Set(); } })();
const entregasDe = k => PROY.filter(p => p.est === 'Terminado' && p.fter && p.fter >= add(HOY, -7) && PERS[k] && p.area === PERS[k].area && !ENT_LEI.has(p.id)).map(p => ({ p: p.id, f: p.fter, dest: [k], leido: {} }));
const actRevArea = k => A.filter(a => a.sup === k && a.st === 'Necesita revisión');
NICO.ent = ['✓', '#1F5337'];
const _pendientesDe1 = pendientesDe;
pendientesDe = function (k) {
  const out = _pendientesDe1(k), yo = PERS[k];
  if (!yo.ext) return out;
  actRevArea(k).forEach(a => out.push({ view: 'rev', tipo: 'rev', txt: `Revisar actividad: ${a.t}`, det: `${PERS[a.r].n} · ${(PROY.find(p => p.id === a.p) || {}).n || ''}`, go: () => actividad(a.id), urg: true }));
  entregasDe(k).forEach(e => { const p = PROY.find(x => x.id === e.p); if (!p) return;
    out.push({ view: 'proy', tipo: 'ent', txt: `Proyecto entregado: ${p.n}`, det: `Entregado el ${fs(e.f)} · revisa los entregables y cuéntanos si sirvió`, go: () => { ENT_LEI.add(p.id); try { localStorage.setItem('id-entregas-leido', JSON.stringify([...ENT_LEI].slice(-200))); } catch (er) { } proyecto(p.id); render(); }, urg: false }); });
  // el aviso de "proyecto terminado" se sustituye por "proyecto entregado" cuando existe
  return out.filter(x => !(x.tipo === 'val' && x.view === 'proy' && entregasDe(k).some(e => x.txt.endsWith((PROY.find(p => p.id === e.p) || {}).n))));
};
// Por revisar del área: entregables + actividades asignadas para su revisión
const _renderAcRev1 = renderAcRev;
renderAcRev = function () {
  _renderAcRev1();
  if (!esExt(S.yo)) return;
  const l = actRevArea(S.yo), first = document.querySelector('#main > section'); if (!first) return;
  first.insertAdjacentHTML('afterend', `<section class="card"><div class="ch"><h3>Actividades por revisar</h3><span class="badge r">${l.length}</span></div><span class="hint" style="text-align:left">Actividades de los proyectos de tu área donde eres responsable de la revisión.</span>
    ${l.length ? `<div class="rows">${l.map(a => `<div class="rw"><span class="okc" style="background:#3C74D6;color:#fff">!</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m">${esc(PERS[a.r].n)} · ${esc((PROY.find(p => p.id === a.p) || {}).n || '')} · enviada para el ${fs(a.f)}</div></div><button class="btn sm" data-arv="${a.id}">Revisar</button></div>`).join('')}</div>` : '<div class="empty">No tienes actividades por revisar.</div>'}</section>`);
  document.querySelectorAll('[data-arv]').forEach(b => b.onclick = () => actividad(b.dataset.arv));
};
// Inicio del área: las actividades por revisar se suman al bloque de entregables
const _renderAcInicio1 = renderAcInicio;
renderAcInicio = function () {
  _renderAcInicio1();
  const l = actRevArea(S.yo), box = document.querySelector('#main .acrev'); if (!box || !l.length) return;
  const empty = box.querySelector('.empty'); if (empty) empty.remove();
  box.insertAdjacentHTML('beforeend', `<div class="rows">${l.map(a => `<div class="rw"><span class="okc" style="background:#3C74D6;color:#fff">!</span><div style="min-width:0"><div class="t">${esc(a.t)}</div><div class="m">Actividad · ${esc(PERS[a.r].n)} · ${esc((PROY.find(p => p.id === a.p) || {}).n || '')}</div></div><button class="btn sm" data-arv="${a.id}">Revisar</button></div>`).join('')}</div>`);
  const b = box.querySelector('.badge'); if (b) b.textContent = +b.textContent + l.length;
  box.querySelectorAll('[data-arv]').forEach(x => x.onclick = () => actividad(x.dataset.arv));
};
NTIP.push(['revArea', 'Una actividad o entregable necesita mi revisión', 'Académico y áreas solicitantes'],
  ['proyEnt', 'Un proyecto de mi área fue entregado', 'Académico y áreas solicitantes']);
Object.assign(CFG.notif, { revArea: [true, true], proyEnt: [true, true] });
// Gestión: sin reporte de cierre y fuera de indicadores
PERMS.forEach(r => { if (/^Enviar reporte/.test(r[0])) r[5] = 0; });
PERMS.push(['Cuenta en los indicadores principales', 0, 1, 1, 1, 0, 0, 0]);


/* =====================================================================
   PROYECTOS DE PROGRAMA: "Programa en desarrollo" y "Programa en actualización"
   Módulos por proyecto, actividades por módulo, cronograma con pestañas
   y recuadro de programas en Inicio (Académico y administradoras)
   ===================================================================== */
const TIPOS_PRG = ['Programa en desarrollo', 'Programa en actualización'];
const esProgP = p => !!p && TIPOS_PRG.includes(p.tipo);
const puedeCrearProy = k => !!PERS[k] && !PERS[k].off && (PERS[k].admin || (PERS[k].tipo === 'Usuario' && !PERS[k].gestion && !PERS[k].ext));
TIPOS_PRG.forEach(t => { if (!TIPOS.includes(t)) TIPOS.push(t); });
if (typeof TIPOS5 !== 'undefined') TIPOS_PRG.forEach(t => { if (!TIPOS5.includes(t)) TIPOS5.splice(TIPOS5.indexOf('Actividades individuales'), 0, t); });
Object.assign(TCOL, { 'Programa en desarrollo': '#B83280', 'Programa en actualización': '#D99A12' });
['#6B2C91', '#C8102E'].forEach(c => { if (!PAL.includes(c)) PAL.push(c); });
PERMS.forEach(r => { if (/^Crear proyectos/.test(r[0])) r[4] = 0; });
const PM = { tab: {} };
const modsDe = p => (p && p.mods) || [];
const actsMod = (p, i) => A.filter(a => a.p === p.id && a.mod === i);
const modEntregado = (p, i) => p.est === 'Terminado' || (() => { const xs = actsMod(p, i); return xs.length > 0 && xs.every(a => a.st === 'Terminado'); })();
const mtag = (p, i) => i == null || !modsDe(p)[i] ? '' : `<span class="mtag" title="${esc(modsDe(p)[i])}">M${i + 1}</span>`;

// ---------- formulario de proyecto: módulos ----------
const _proyectoForm0 = proyectoForm;
proyectoForm = function (p) {
  _proyectoForm0(p);
  const ft = document.getElementById('ft'), fa = document.getElementById('fa'); if (!ft || !fa) return;
  let mods = p && p.mods ? [...p.mods] : [];
  fa.closest('label').insertAdjacentHTML('afterend', '<div class="f full pmods" id="pmods"></div>');
  const box = document.getElementById('pmods');
  const leer = () => box.querySelectorAll('[data-mn]').forEach(x => { mods[+x.dataset.mn] = x.value; });
  const pinta = () => {
    if (!TIPOS_PRG.includes(ft.value)) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = `<div class="pmods-h"><span>Número de módulos por ${ft.value === 'Programa en desarrollo' ? 'desarrollar' : 'actualizar'}</span><div class="pmods-n"><button type="button" class="ib" id="pmm" aria-label="Quitar módulo">−</button><input class="in" type="number" min="1" max="20" id="pmnum" value="${mods.length || ''}" placeholder="0"><button type="button" class="ib" id="pmp" aria-label="Agregar módulo">+</button></div></div>
      ${mods.length ? `<div class="pmods-l">${mods.map((m, i) => `<label class="pmods-r"><span>Módulo ${i + 1}</span><input class="in" data-mn="${i}" value="${esc(m)}" placeholder="Nombre del módulo ${i + 1}"></label>`).join('')}</div>` : '<p class="sub">Indica cuántos módulos tiene el programa para escribir el nombre de cada uno.</p>'}`;
    const setN = n => { leer(); n = Math.max(0, Math.min(20, n || 0)); mods = Array.from({ length: n }, (_, i) => mods[i] || ''); pinta(); const l = box.querySelectorAll('[data-mn]'); if (l.length) l[l.length - 1].focus(); };
    box.querySelector('#pmnum').onchange = e => setN(+e.target.value);
    box.querySelector('#pmm').onclick = () => setN(mods.length - 1);
    box.querySelector('#pmp').onclick = () => setN(mods.length + 1);
  };
  ft.addEventListener('change', () => { leer(); pinta(); });
  pinta();
  const ok = document.getElementById('fok'), orig = ok.onclick;
  ok.onclick = () => {
    leer();
    const esP = TIPOS_PRG.includes(ft.value);
    if (esP && !mods.length) { toast('Indica el número de módulos del programa.'); return; }
    if (esP && mods.some(m => !m.trim())) { toast('Escribe el nombre de cada módulo.'); return; }
    // Los módulos se asignan antes de guardar para que viajen con el proyecto
    const val = esP ? mods.map(m => m.trim()) : null, push0 = PROY.push;
    if (p) p.mods = val; else PROY.push = function (...xs) { xs.forEach(x => { x.mods = val; }); return push0.apply(this, xs); };
    try { orig(); } finally { PROY.push = push0; }
    render(); if (p && document.getElementById('sheet').classList.contains('on')) proyecto(p.id);
  };
};

// ---------- formulario de actividad: módulo ----------
const _actividadForm0 = actividadForm;
actividadForm = function (p) {
  _actividadForm0(p);
  if (!esProgP(p) || !modsDe(p).length) return;
  const at = document.getElementById('at'); if (!at) return;
  const def = PM.tab[p.id] != null && PM.tab[p.id] !== 'all' ? +PM.tab[p.id] : '';
  at.closest('label').insertAdjacentHTML('afterend', `<label class="f full"><span>Módulo al que corresponde</span><select class="in" id="amod"><option value="">Selecciona el módulo</option>${modsDe(p).map((m, i) => `<option value="${i}" ${def === i ? 'selected' : ''}>Módulo ${i + 1} · ${esc(m)}</option>`).join('')}</select></label>`);
  const ok = document.getElementById('aok'), orig = ok.onclick;
  ok.onclick = () => {
    const v = document.getElementById('amod').value;
    if (v === '') { toast('Selecciona el módulo al que corresponde la actividad.'); return; }
    const push0 = A.push; A.push = function (...xs) { xs.forEach(x => { x.mod = +v; }); return push0.apply(this, xs); };
    try { orig(); } finally { A.push = push0; }
    proyecto(p.id);
  };
};
function pmGuardarModAct(a) { guardar(() => q(SB.from('actividades').update({ modulo: a.mod }).eq('id', a.id)), 'Módulo actualizado'); }

// ---------- detalle de actividad: módulo ----------
const _actividad0 = actividad;
actividad = function (id) {
  _actividad0(id);
  const a = A.find(x => x.id === id), p = a && PROY.find(x => x.id === a.p); if (!a || !esProgP(p) || !modsDe(p).length) return;
  const h = document.querySelector('#sheet .ptitle'); if (!h) return;
  const puede = PERS[S.yo].admin || (typeof gestiona === 'function' && gestiona(p)) || a.r === S.yo;
  h.insertAdjacentHTML('afterend', `<div class="amodr">${puede ? `<label><span>Módulo</span><select class="in" id="amodx">${modsDe(p).map((m, i) => `<option value="${i}" ${a.mod === i ? 'selected' : ''}>Módulo ${i + 1} · ${esc(m)}</option>`).join('')}</select></label>` : `<span class="mtag big">Módulo ${(a.mod ?? 0) + 1} · ${esc(modsDe(p)[a.mod] || '')}</span>`}</div>`);
  const s = document.getElementById('amodx'); if (s) s.onchange = () => { a.mod = +s.value; pmGuardarModAct(a); toast(`La actividad ahora corresponde al módulo ${a.mod + 1}`); render(); };
};

// ---------- detalle de proyecto: módulos, pestañas del cronograma y etiquetas ----------
const _proyecto0 = proyecto;
proyecto = function (id) {
  _proyecto0(id);
  const p = PROY.find(x => x.id === id); if (!esProgP(p) || !modsDe(p).length) return;
  const sh = document.getElementById('sheet'); if (!sh) return;
  const mods = modsDe(p), xs = A.filter(a => a.p === id).sort(ordMan), ent = mods.filter((_, i) => modEntregado(p, i)).length;
  // Resumen de módulos
  const adv = sh.querySelector('.adv');
  if (adv) adv.insertAdjacentHTML('afterend', `<div class="pmsum"><div class="pmsum-h"><b>Módulos</b><span>${ent} de ${mods.length} entregados</span></div>
    <div class="pmsum-l">${mods.map((m, i) => { const ys = actsMod(p, i), t = ys.filter(a => a.st === 'Terminado').length, ok = modEntregado(p, i); return `<button class="pmsum-r ${ok ? 'ok' : ''}" data-pmt="${i}" style="--c:${p.c}"><span class="mtag">M${i + 1}</span><span class="t"><b>${esc(m)}</b><small>${ys.length ? `${t} de ${ys.length} actividades` : 'Sin actividades'}</small></span><span class="pmsum-b"><i style="width:${ys.length ? t * 100 / ys.length : 0}%"></i></span><em>${ok ? '✓ Entregado' : ''}</em></button>`; }).join('')}</div></div>`);
  // Cronograma con pestañas por módulo
  const hdr = [...sh.querySelectorAll('.sh3.row')].find(x => /Cronograma general/.test(x.textContent));
  const cont = hdr && hdr.nextElementSibling;
  const pintaG = () => {
    const tab = PM.tab[id] ?? 'all', ys = tab === 'all' ? xs : tab === 'sin' ? xs.filter(a => a.mod == null) : xs.filter(a => a.mod === +tab);
    const sinMod = xs.some(a => a.mod == null);
    const w = document.createElement('div'); w.className = 'pmgw';
    w.innerHTML = `<div class="pmtabs" role="tablist"><button role="tab" class="${tab === 'all' ? 'on' : ''}" data-tab="all">Todos <em>${xs.length}</em></button>${mods.map((m, i) => `<button role="tab" class="${String(tab) === String(i) ? 'on' : ''}" data-tab="${i}" title="${esc(m)}">M${i + 1} · ${esc(m.length > 22 ? m.slice(0, 21) + '…' : m)} <em>${actsMod(p, i).length}</em></button>`).join('')}${sinMod ? `<button role="tab" class="${tab === 'sin' ? 'on' : ''}" data-tab="sin">Sin módulo <em>${xs.filter(a => a.mod == null).length}</em></button>` : ''}</div>
      ${tab !== 'all' && tab !== 'sin' ? `<p class="sub pmtabd">Módulo ${+tab + 1} · ${esc(mods[+tab])}${modEntregado(p, +tab) ? ' · entregado' : ''}</p>` : ''}${gantt(p, ys)}`;
    const ord = [...ys].sort(ordMan);
    w.querySelectorAll('.gr').forEach((r, i) => { const a = ord[i], b = r.querySelector('.gl b'); if (a && b && a.mod != null) b.insertAdjacentHTML('beforebegin', mtag(p, a.mod)); });
    const prev = sh.querySelector('.pmgw'); if (prev) prev.replaceWith(w); else cont.replaceWith(w);
    w.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { PM.tab[id] = b.dataset.tab; pintaG(); });
  };
  if (cont) pintaG();
  sh.querySelectorAll('[data-pmt]').forEach(b => b.onclick = () => { PM.tab[id] = b.dataset.pmt; pintaG(); const w = sh.querySelector('.pmgw'); if (w) w.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  // Etiqueta de módulo en las tarjetas de actividades
  sh.querySelectorAll('[data-ver], [data-ord]').forEach(el => { const a = A.find(x => x.id === (el.dataset.ver || el.dataset.ord)); if (!a || a.mod == null) return; const t = el.querySelector('.kt, .ot, b'); if (t && !el.querySelector('.mtag')) t.insertAdjacentHTML('beforebegin', mtag(p, a.mod)); });
};

// ---------- recuadro de programas en Inicio ----------
function cajaProgramas() {
  const ps = PROY.filter(esProgP), dev = ps.filter(p => p.tipo === TIPOS_PRG[0]), act = ps.filter(p => p.tipo === TIPOS_PRG[1]);
  const nm = l => l.reduce((n, p) => n + modsDe(p).length, 0);
  const entregados = ps.reduce((n, p) => n + modsDe(p).filter((_, i) => modEntregado(p, i)).length, 0);
  const tile = (cls, ico, t, l) => `<div class="pq-t ${cls}"><div class="pq-th"><span class="pq-i">${ico}</span><b>${t}</b></div>
    <div class="pq-n"><div><strong>${l.length}</strong><small>Programas</small></div><div><strong>${nm(l)}</strong><small>Módulos</small></div></div></div>`;
  return `<section class="pqcard"><div class="pq-h"><small>Programas académicos</small><h3>Programas en desarrollo y actualización</h3></div>
    <div class="pq-g"><div class="pq-tot"><strong>${ps.length}</strong><span>Programas generales</span></div>
      ${tile('d', '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', 'Programas en desarrollo', dev)}
      ${tile('a', '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>', 'Programas en actualización', act)}</div>
    <div class="pq-f"><span>Módulos entregados por I&amp;D</span><strong>${entregados}</strong></div></section>`;
}
const bindCaja = () => { };
const _renderInicio2 = renderInicio;
renderInicio = function () {
  _renderInicio2();
  if (!PERS[S.yo].admin) return;
  const band = document.querySelector('#main > .band'); if (!band) return;
  band.insertAdjacentHTML('afterend', cajaProgramas()); bindCaja();
};
const _renderAcInicio2 = renderAcInicio;
renderAcInicio = function () {
  _renderAcInicio2();
  if (!esAcad(S.yo)) return;
  const ref = document.querySelector('#main > .solc') || document.querySelector('#main > .band'); if (!ref) return;
  ref.insertAdjacentHTML('afterend', cajaProgramas()); bindCaja();
};

// ===================== Plantilla de profesores =====================
// Profesor por módulo y generación: se toma del calendario de cada generación; los cambios
// entre generaciones se detectan solos y se convierten en "módulos por actualizar".
const PF = { foto: {}, asig: {}, plan: [], est: {}, tab: 'prog', pid: null, q: '', inst: '', solo: false, pq: '' };
const PF_EST = ['Por actualizar', 'En actualización', 'Actualizado', 'No requiere actualización', 'Histórico'];
const PF_ESTC = { 'Por actualizar': '#D6453D', 'En actualización': '#D99A12', 'Actualizado': '#2E8B57', 'No requiere actualización': '#6A7782', 'Histórico': '#8A9BA6' };
const esID = k => !!PERS[k] && !PERS[k].ext && !PERS[k].off;
const pfEdita = k => !!PERS[k] && !PERS[k].off && (PERS[k].admin || esGes(k) || esAcad(k));
const pfNorm = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const pfIni = n => String(n || '?').split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const pfHue = n => [...pfNorm(n)].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
const pfAv = (n, s = 34) => { const f = PF.foto[pfNorm(n)]; return `<span class="pfav" style="width:${s}px;height:${s}px;--h:${pfHue(n)};font-size:${Math.round(s * .38)}px">${f ? `<img src="${f}" alt="">` : n ? esc(pfIni(n)) : '—'}</span>`; };
let PF_CARGADO = false;
function pfCargar() {
  if (PF_CARGADO) return; PF_CARGADO = true;
  try { const s = JSON.parse(localStorage.getItem('id-profesores-v1') || 'null'); if (s) { Object.assign(PF.foto, s.foto || {}); Object.assign(PF.asig, s.asig || {}); Object.assign(PF.est, s.est || {}); if (Array.isArray(s.plan)) PF.plan.push(...s.plan); } } catch (e) { }
}
function pfGuardar() { try { localStorage.setItem('id-profesores-v1', JSON.stringify({ foto: PF.foto, asig: PF.asig, plan: PF.plan, est: PF.est })); return true; } catch (e) { toast('No se pudo guardar: la imagen es muy pesada.'); return false; } }

// ---------- datos ----------
const unidadesDe = g => { const p = progDe(g); return g.mod ? ['M' + g.mod] : (p.units || []).map((_, i) => 'M' + (i + 1)); };
const nomUnidad = (p, u) => ((p.units || [])[+numU(u) - 1] || {}).n || '';
const profCat = (p, u) => { const x = p.mismo ? p.profs[0] : (p.profs || [])[+numU(u) - 1]; return typeof x === 'string' ? x : nomProf(x); };
// Generaciones que imparten un módulo, en orden de apertura
const secuencia = (pid, u) => GENS.filter(g => g.pid === pid && unidadesDe(g).includes(u)).sort((a, b) => a.ap.localeCompare(b.ap) || a.gen - b.gen);
function profDe(g, u, prof = 0) {
  const a = (PF.asig[g.id] || {})[u]; if (a) return a;
  const m = (g.mods || []).find(x => x.u === u); if (m && m.p) return m.p;
  const pl = PF.plan.filter(x => x.pid === g.pid && x.u === u && +x.desde <= +g.gen).sort((a, b) => b.desde - a.desde)[0]; if (pl) return pl.a;
  const sq = secuencia(g.pid, u), i = sq.findIndex(x => x.id === g.id);
  if (i > 0 && prof < 40) return profDe(sq[i - 1], u, prof + 1);
  return profCat(progDe(g), u) || '';
}
const visMod = (g, u) => (g.ev.find(e => e.t === 'Visualización en plataforma' && e.u === u) || {}).f || (g.mod || u === 'M1' ? g.ap : null);
// Profesor para la próxima generación de un programa (lo usa el asistente de aperturas)
function profVig(pid, u, gen) {
  const pl = PF.plan.filter(x => x.pid === pid && x.u === u && (!gen || +x.desde <= +gen)).sort((a, b) => b.desde - a.desde)[0];
  const sq = secuencia(pid, u), ult = sq[sq.length - 1];
  if (pl && (!ult || +pl.desde > +ult.gen)) return pl.a;
  if (ult) return profDe(ult, u);
  const p = CATP.find(x => x.id === pid); return p ? profCat(p, u) : '';
}
function cambios(pid) {
  const out = [];
  (pid ? CATP.filter(p => p.id === pid) : CATP).forEach(p => {
    const us = (p.units || []).map((_, i) => 'M' + (i + 1));
    us.forEach(u => {
      const sq = secuencia(p.id, u);
      sq.forEach((g, i) => {
        if (!i) return; const de = profDe(sq[i - 1], u), a = profDe(g, u);
        if (de && a && pfNorm(de) !== pfNorm(a)) out.push({ key: `${p.id}|${u}|${g.gen}`, p, pid: p.id, u, de, a, gen: g.gen, g, vis: visMod(g, u) });
      });
      const ult = sq[sq.length - 1];
      PF.plan.filter(x => x.pid === p.id && x.u === u && (!ult || +x.desde > +ult.gen)).forEach(x => {
        const de = ult ? profDe(ult, u) : profCat(p, u);
        if (pfNorm(de) !== pfNorm(x.a)) out.push({ key: `${p.id}|${u}|${x.desde}`, p, pid: p.id, u, de, a: x.a, gen: x.desde, g: null, vis: null, plan: x });
      });
    });
  });
  out.forEach(c => { const e = PF.est[c.key] || {}; c.st = e.st || ((c.vis && c.vis < HOY) || (!c.vis && c.g && c.g.ap < add(HOY, -120)) ? 'Histórico' : 'Por actualizar'); c.motivo = e.motivo || (c.plan && c.plan.motivo) || ''; c.proy = e.proy || null; c.dias = c.vis ? pDias(HOY, c.vis) : null; });
  return out;
}
const pendiente = c => c.st === 'Por actualizar' || c.st === 'En actualización';
const prioridad = c => c.dias == null ? { k: 'sin', t: c.g ? `G${c.gen} sin fecha de visualización del módulo` : 'Próxima generación, aún sin calendario' } : c.dias < 0 ? { k: 'ya', t: `Se visualizó el ${fs(c.vis)}` } : c.dias <= 21 ? { k: 'urg', t: `Se visualiza el ${fs(c.vis)} · en ${c.dias} día${c.dias === 1 ? '' : 's'}` } : c.dias <= 60 ? { k: 'prox', t: `Se visualiza el ${fs(c.vis)} · en ${c.dias} días` } : { k: 'ok', t: `Se visualiza el ${fs(c.vis)} ${c.vis.slice(0, 4)}` };
const ordenUrg = (a, b) => (a.dias == null ? 9999 : a.dias < 0 ? -1 : a.dias) - (b.dias == null ? 9999 : b.dias < 0 ? -1 : b.dias);
// Directorio de profesores: vigentes (última generación de cada módulo) e históricos
function directorio() {
  const m = {};
  const ve = (n, x) => { if (!n) return; const k = pfNorm(n); (m[k] = m[k] || { n, k, vig: [], hist: [] })[x.vig ? 'vig' : 'hist'].push(x); };
  CATP.forEach(p => (p.units || []).forEach((_, i) => {
    const u = 'M' + (i + 1), sq = secuencia(p.id, u), ult = sq[sq.length - 1], vig = profVig(p.id, u);
    ve(vig, { p, u, vig: true, gen: ult ? ult.gen : null });
    sq.forEach(g => { const n = profDe(g, u); if (pfNorm(n) !== pfNorm(vig)) ve(n, { p, u, vig: false, gen: g.gen }); });
  }));
  return Object.values(m).map(x => ({ ...x, progs: [...new Set(x.vig.map(v => v.p.id))] })).sort((a, b) => a.n.localeCompare(b.n, 'es'));
}

// ---------- vistas ----------
function renderProfes() {
  pfCargar();
  if (PG.view === 'profp') return renderProfPrograma();
  const cs = cambios(), pend = cs.filter(pendiente).sort(ordenUrg), urg = pend.filter(c => c.dias != null && c.dias <= 21);
  const dir = directorio(), act = dir.filter(d => d.vig.length);
  const tabs = [['prog', 'Por programa'], ['dir', 'Profesores'], ['cam', `Módulos por actualizar${pend.length ? ` <b>${pend.length}</b>` : ''}`]];
  let cuerpo = '';
  if (PF.tab === 'prog') {
    const q = pfNorm(PF.q), l = CATP.filter(p => (!PF.inst || p.inst === PF.inst) && (!q || pfNorm(`${p.nom} ${p.n} ${(p.units || []).map((_, i) => profVig(p.id, 'M' + (i + 1))).join(' ')}`).includes(q)) && (!PF.solo || pend.some(c => c.pid === p.id)))
      .sort((a, b) => a.n.localeCompare(b.n, 'es'));
    cuerpo = `<div class="pgfap pffil"><label><span>Buscar</span><input class="in" id="pfq" placeholder="Programa, nomenclatura o profesor" value="${esc(PF.q)}"></label>
      <label><span>Institución</span><select class="in" id="pfi"><option value="">Todas</option>${PINSTS.filter(i => CATP.some(p => p.inst === i)).map(i => `<option ${PF.inst === i ? 'selected' : ''}>${i}</option>`).join('')}</select></label>
      <label class="pfchk"><input type="checkbox" id="pfsolo" ${PF.solo ? 'checked' : ''}> Solo con módulos por actualizar</label></div>
      <section class="card pftw"><div class="tw"><table class="atab pftab"><thead><tr><th>Programa</th><th>Institución</th><th>Profesores vigentes</th><th>Última generación</th><th>Próxima fecha</th><th>Por actualizar</th></tr></thead><tbody>
      ${l.map(p => { const us = (p.units || []).map((_, i) => 'M' + (i + 1)), vig = [...new Set(us.map(u => profVig(p.id, u)).filter(Boolean))], gs = GENS.filter(g => g.pid === p.id), ult = gs.sort((a, b) => b.ap.localeCompare(a.ap))[0];
        const prox = gs.flatMap(g => g.ev.filter(e => e.f >= HOY).map(e => ({ ...e, g }))).sort((a, b) => a.f.localeCompare(b.f))[0], np = pend.filter(c => c.pid === p.id);
        return `<tr data-pfp="${p.id}"><td><div class="pfprog">${portada(p, 'mini')}<div><span class="pgnom">${esc(p.nom)}</span><b>${esc(p.n)}</b></div></div></td><td><span class="ichip" style="--c:${colorDe(p.inst)}">${esc(p.inst)}</span></td>
          <td><div class="pfstack">${vig.slice(0, 6).map(n => pfAv(n, 28)).join('')}${vig.length > 6 ? `<em>+${vig.length - 6}</em>` : ''}</div><small class="pfsm">${vig.length} profesor${vig.length === 1 ? '' : 'es'} · ${us.length} ${p.est.toLowerCase()}</small></td>
          <td>${ult ? `<b>G${ult.gen}${ult.mod ? ` · M${ult.mod}` : ''}</b><small class="pfsm">${fs(ult.ap)} ${ult.ap.slice(0, 4)}</small>` : '<small class="pfsm">Sin generaciones</small>'}</td>
          <td>${prox ? `<b>${fs(prox.f)}</b><small class="pfsm">${esc(tcorto(prox.t))} · G${prox.g.gen}</small>` : '<small class="pfsm">—</small>'}</td>
          <td>${np.length ? `<span class="pfbad ${np.some(c => c.dias != null && c.dias <= 21) ? 'urg' : ''}">${np.length} módulo${np.length > 1 ? 's' : ''}</span>` : '<span class="pfok">Al día</span>'}</td></tr>`; }).join('') || '<tr><td colspan="6"><p class="sub">Sin programas para este filtro.</p></td></tr>'}
      </tbody></table></div></section>`;
  } else if (PF.tab === 'dir') {
    const q = pfNorm(PF.pq), l = dir.filter(d => !q || pfNorm(`${d.n} ${d.vig.map(v => v.p.nom + ' ' + v.p.n).join(' ')}`).includes(q));
    cuerpo = `<div class="pgfap pffil"><label><span>Buscar</span><input class="in" id="pfpq" placeholder="Profesor o programa" value="${esc(PF.pq)}"></label></div>
      <p class="sub">${act.length} profesores con módulos vigentes · ${dir.length - act.length} que ya no tienen asignación vigente.${pfEdita(S.yo) ? ' Da clic en un profesor para agregar su fotografía.' : ''}</p>
      <div class="pfdir">${l.map(d => `<button class="pfcard ${d.vig.length ? '' : 'off'}" data-pfn="${esc(d.k)}">${pfAv(d.n, 58)}<div class="pfcard-t"><b>${esc(d.n)}</b><small>${d.vig.length ? `Activo en ${d.progs.length} programa${d.progs.length > 1 ? 's' : ''} · ${d.vig.length} módulo${d.vig.length > 1 ? 's' : ''}` : 'Sin asignación vigente'}</small>
        <div class="pfchips">${d.vig.slice(0, 4).map(v => `<span style="--c:${colorDe(v.p.inst)}">${esc(v.p.nom)} · ${v.u}</span>`).join('')}${d.vig.length > 4 ? `<span>+${d.vig.length - 4}</span>` : ''}</div></div></button>`).join('')}</div>`;
  } else {
    const hist = cs.filter(c => !pendiente(c) && c.st !== 'Histórico').sort((a, b) => (b.vis || '9').localeCompare(a.vis || '9'));
    cuerpo = `<p class="sub">Cada cambio de profesor en un módulo genera una actualización pendiente. Se ordenan por la fecha en que el módulo se visualiza en plataforma: lo más cercano es prioridad.</p>
      ${pend.length ? `<div class="pfcams">${pend.map(tarjetaCambio).join('')}</div>` : '<section class="card"><p class="sub">No hay módulos por actualizar.</p></section>'}
      ${hist.length ? `<h3 class="pgsec">Atendidos</h3><div class="pfcams">${hist.map(tarjetaCambio).join('')}</div>` : ''}`;
  }
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Plantilla de profesores</h1><span class="date"><button class="pgback" id="pgbk">‹ Programas</button> · Profesores por programa, módulo y generación</span>
      <div class="acts">${pfEdita(S.yo) ? '<button class="btn dark" id="pfnew"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Registrar cambio de profesor</button>' : ''}</div></div>
    <section class="band pgband"><div class="kp">
      <div class="kpi"><div class="l"><span><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg></span>Profesores activos</div><b>${act.length}</b><em>con módulos vigentes</em></div>
      <div class="kpi"><div class="l"><span><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg></span>Programas</div><b>${CATP.length}</b><em>${CATP.reduce((n, p) => n + (p.units || []).length, 0)} módulos en total</em></div>
      <div class="kpi"><div class="l"><span><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></span>Módulos por actualizar</div><b>${pend.length}</b><em>por cambio de profesor</em></div>
      <div class="kpi"><div class="l"><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>Prioridad</div><b>${urg.length}</b><em>se visualizan en 21 días o menos</em></div>
    </div></section>
    <div class="pftabs">${tabs.map(([k, t]) => `<button class="${PF.tab === k ? 'on' : ''}" data-pft="${k}">${t}</button>`).join('')}</div>
    ${cuerpo}`;
  const g = id => document.getElementById(id);
  g('pgbk').onclick = () => { PG.view = 'home'; render(); };
  if (g('pfnew')) g('pfnew').onclick = () => cambioForm();
  document.querySelectorAll('[data-pft]').forEach(b => b.onclick = () => { PF.tab = b.dataset.pft; render(); });
  document.querySelectorAll('[data-pfp]').forEach(b => b.onclick = () => { PF.pid = b.dataset.pfp; PG.view = 'profp'; render(); window.scrollTo(0, 0); });
  document.querySelectorAll('[data-pfn]').forEach(b => b.onclick = () => profesorDetalle(b.dataset.pfn));
  if (g('pfq')) { g('pfq').oninput = e => { PF.q = e.target.value; const pos = e.target.selectionStart; render(); const n = g('pfq'); n.focus(); n.setSelectionRange(pos, pos); }; g('pfi').onchange = e => { PF.inst = e.target.value; render(); }; g('pfsolo').onchange = e => { PF.solo = e.target.checked; render(); }; }
  if (g('pfpq')) g('pfpq').oninput = e => { PF.pq = e.target.value; const pos = e.target.selectionStart; render(); const n = g('pfpq'); n.focus(); n.setSelectionRange(pos, pos); };
  enlazarCambios();
}
function tarjetaCambio(c) {
  const pr = prioridad(c), pj2 = c.proy && typeof PROY !== 'undefined' ? PROY.find(x => x.id === c.proy) : null;
  return `<div class="pfcam ${pendiente(c) ? pr.k : 'done'}" style="--c:${colorDe(c.p.inst)}">
    <div class="pfcam-h">${portada(c.p, 'mini')}<div><span class="pgnom">${esc(c.p.nom)} · G${c.gen} · ${esc(c.u.replace(/^M/, 'Módulo '))}</span><b>${esc(nomUnidad(c.p, c.u) || c.p.n)}</b><small>${esc(c.p.n)}</small></div></div>
    <span class="pfprio ${pr.k}">${pr.t}</span>
    <div class="pfcam-x"><div>${pfAv(c.de, 34)}<span><small>Profesor anterior</small><b>${esc(c.de)}</b></span></div><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg><div>${pfAv(c.a, 34)}<span><small>Profesor desde G${c.gen}</small><b>${esc(c.a)}</b></span></div></div>
    ${c.motivo ? `<p class="pfmot">${esc(c.motivo)}</p>` : ''}
    <div class="pfcam-f">${pfEdita(S.yo) || esID(S.yo) ? `<select class="in pfst" data-pfst="${esc(c.key)}" style="--c:${PF_ESTC[c.st]}">${PF_EST.map(s => `<option ${c.st === s ? 'selected' : ''}>${s}</option>`).join('')}</select>` : `<span class="pfstc" style="--c:${PF_ESTC[c.st]}">${c.st}</span>`}
      ${c.g ? `<button class="btn sm" data-pfcal="${c.g.id}">Ver calendario</button>` : ''}
      ${pj2 ? `<button class="btn sm" data-pfpj="${pj2.id}">Ver proyecto</button>` : pendiente(c) && typeof puedeCrearProy === 'function' && puedeCrearProy(S.yo) ? `<button class="btn sm dark" data-pfmk="${esc(c.key)}">Crear proyecto de actualización</button>` : ''}</div></div>`;
}
function enlazarCambios() {
  document.querySelectorAll('[data-pfst]').forEach(s => s.onchange = () => { const k = s.dataset.pfst; PF.est[k] = { ...(PF.est[k] || {}), st: s.value }; pfGuardar(); toast('Estatus actualizado'); render(); });
  document.querySelectorAll('[data-pfcal]').forEach(b => b.onclick = () => genDetalle(b.dataset.pfcal));
  document.querySelectorAll('[data-pfpj]').forEach(b => b.onclick = () => proyecto(b.dataset.pfpj));
  document.querySelectorAll('[data-pfmk]').forEach(b => b.onclick = () => crearProyActualizacion(b.dataset.pfmk));
}
function renderProfPrograma() {
  const p = CATP.find(x => x.id === PF.pid); if (!p) { PG.view = 'prof'; return renderProfes(); }
  const us = (p.units || []).map((_, i) => 'M' + (i + 1)), cs = cambios(p.id), pend = cs.filter(pendiente).sort(ordenUrg);
  const gs = GENS.filter(g => g.pid === p.id).sort((a, b) => a.ap.localeCompare(b.ap) || a.gen - b.gen), ed = pfEdita(S.yo);
  const carr = p.inst === 'UVM Carrusel';
  const prox = gs.filter(g => g.ev.some(e => e.f >= HOY));
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>${esc(p.n)}</h1><span class="date"><button class="pgback" id="pgbk">‹ Plantilla de profesores</button> · ${esc(p.nom)} · ${esc(p.inst)}</span>
      <div class="acts">${ed ? '<button class="btn dark" id="pfnew"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Registrar cambio de profesor</button>' : ''}</div></div>
    <h3 class="pgsec">Profesores vigentes por ${p.est === 'Bloques' ? 'bloque' : p.est === 'Sesiones' ? 'sesión' : 'módulo'}</h3>
    <div class="pfvig">${us.map(u => { const n = profVig(p.id, u), c = pend.find(x => x.u === u); return `<div class="pfv ${c ? 'cam' : ''}" style="--c:${colorDe(p.inst)}">${pfAv(n, 52)}<div><span class="pgnom">${esc(u.replace(/^M/, p.est === 'Bloques' ? 'Bloque ' : p.est === 'Sesiones' ? 'Sesión ' : 'Módulo '))}</span><b>${esc(n || 'Sin profesor')}</b><small>${esc(nomUnidad(p, u))}</small>${c ? `<em class="pfbad ${c.dias != null && c.dias <= 21 ? 'urg' : ''}">Cambio en G${c.gen} · ${c.st.toLowerCase()}</em>` : ''}</div></div>`; }).join('')}</div>
    ${pend.length ? `<h3 class="pgsec">Módulos por actualizar <span class="pgcnt">${pend.length}</span></h3><div class="pfcams">${pend.map(tarjetaCambio).join('')}</div>` : ''}
    <section class="card"><div class="ch"><h3>Historial por generación</h3><span class="sub">${carr ? 'Programa carrusel: cada generación abre un módulo.' : 'Los cambios de profesor se marcan en color.'}${ed ? ' Da clic en una celda para corregir al profesor de esa generación.' : ''}</span></div>
      ${gs.length ? `<div class="tw"><table class="atab pfmat"><thead><tr><th>${p.est === 'Bloques' ? 'Bloque' : p.est === 'Sesiones' ? 'Sesión' : 'Módulo'}</th>${gs.map(g => `<th><b>G${g.gen}${g.mod ? ` · M${g.mod}` : ''}</b><small>${fs(g.ap)} ${g.ap.slice(2, 4)}</small></th>`).join('')}</tr></thead><tbody>
        ${us.map(u => { const sq = secuencia(p.id, u); return `<tr><td><b>${u}</b><small>${esc(nomUnidad(p, u))}</small></td>${gs.map(g => { if (!unidadesDe(g).includes(u)) return '<td class="na"></td>'; const n = profDe(g, u), i = sq.findIndex(x => x.id === g.id), ant = i > 0 ? profDe(sq[i - 1], u) : null, cam = ant && pfNorm(ant) !== pfNorm(n); return `<td class="${cam ? 'cam' : ''} ${ed ? 'ed' : ''}" ${ed ? `data-pfc="${g.id}|${u}"` : ''} title="${cam ? `Antes: ${esc(ant)}` : ''}"><span>${pfAv(n, 22)}${esc(n || '—')}</span>${cam ? '<em>Cambio</em>' : ''}</td>`; }).join('')}</tr>`; }).join('')}
      </tbody></table></div>` : '<p class="sub">Aún no hay generaciones registradas de este programa.</p>'}</section>
    <section class="card"><div class="ch"><h3>Calendarios de generaciones en curso</h3><span class="sub">Para ubicar cuándo se visualiza cada módulo y priorizar ajustes.</span></div>
      ${prox.length ? `<div class="pgglist">${prox.reverse().map(g => { const sig = g.ev.filter(e => e.f >= HOY).sort((a, b) => a.f.localeCompare(b.f))[0]; return `<button class="pgdl-r" data-gd="${g.id}"><span class="h">G${g.gen}${g.mod ? ` · M${g.mod}` : ''}</span><span class="t"><b>Apertura ${fs(g.ap)} ${g.ap.slice(0, 4)}</b><small>${sig ? `Próximo: ${esc(tcorto(sig.t))}${sig.u ? ' · ' + sig.u : ''} el ${fs(sig.f)}` : ''}</small></span><span class="go">Ver calendario ›</span></button>`; }).join('')}</div>` : '<p class="sub">No hay generaciones en curso.</p>'}</section>`;
  const g = id => document.getElementById(id);
  g('pgbk').onclick = () => { PG.view = 'prof'; render(); };
  if (g('pfnew')) g('pfnew').onclick = () => cambioForm(p.id);
  document.querySelectorAll('[data-gd]').forEach(b => b.onclick = () => genDetalle(b.dataset.gd));
  document.querySelectorAll('[data-pfc]').forEach(b => b.onclick = () => { const [gid, u] = b.dataset.pfc.split('|'); celdaForm(gid, u); });
  enlazarCambios();
}

// ---------- formularios ----------
const listaProfes = () => `<datalist id="pfdl">${directorio().map(d => `<option value="${esc(d.n)}">`).join('')}</datalist>`;
function cambioForm(pid0) {
  pfCargar();
  const F = { pid: pid0 || '', u: '', a: '', desde: '', motivo: '', req: true };
  const pinta = () => {
    const p = CATP.find(x => x.id === F.pid), us = p ? (p.units || []).map((_, i) => 'M' + (i + 1)) : [];
    if (p && !us.includes(F.u)) F.u = us[0] || '';
    const sq = p && F.u ? secuencia(p.id, F.u) : [], ult = sq[sq.length - 1], fut = sq.filter(g => (visMod(g, F.u) || g.ap) >= HOY);
    const opts = [...fut.map(g => [String(g.gen), `G${g.gen} · se visualiza el ${fs(visMod(g, F.u) || g.ap)} ${(visMod(g, F.u) || g.ap).slice(0, 4)}`]), [String(ult ? +ult.gen + 1 : 1), `G${ult ? +ult.gen + 1 : 1} · próxima generación, aún sin calendario`]];
    if (!opts.some(o => o[0] === F.desde)) F.desde = opts[0][0];
    const gx = sq.find(g => String(g.gen) === F.desde), sal = p && F.u ? (gx ? (() => { const i = sq.indexOf(gx); return i > 0 ? profDe(sq[i - 1], F.u) : profDe(gx, F.u); })() : profVig(p.id, F.u)) : '';
    openSheet(`<div class="sh-h"><h2>Registrar cambio de profesor</h2><span class="sub">El módulo queda marcado para actualizar a partir de la generación que elijas.</span>${X}</div>
      <div class="fg">
        <label class="f full"><span>Programa</span><select class="in" id="pcp"><option value="">Elige el programa</option>${CATP.slice().sort((a, b) => a.n.localeCompare(b.n, 'es')).map(x => `<option value="${x.id}" ${F.pid === x.id ? 'selected' : ''}>${esc(x.nom)} · ${esc(x.n)} (${esc(x.inst)})</option>`).join('')}</select></label>
        ${p ? `<label class="f"><span>${p.est === 'Bloques' ? 'Bloque' : p.est === 'Sesiones' ? 'Sesión' : 'Módulo'}</span><select class="in" id="pcu">${us.map(u => `<option value="${u}" ${F.u === u ? 'selected' : ''}>${u} · ${esc(nomUnidad(p, u))}</option>`).join('')}</select></label>
        <label class="f"><span>A partir de la generación</span><select class="in" id="pcd">${opts.map(o => `<option value="${o[0]}" ${F.desde === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>
        <div class="f full pfsal">${pfAv(sal, 40)}<div><small>Profesor que sale</small><b>${esc(sal || 'Sin profesor registrado')}</b></div></div>
        <label class="f full"><span>Profesor que entra</span><input class="in" id="pca" list="pfdl" placeholder="Escribe el nombre o elige uno del directorio" value="${esc(F.a)}">${listaProfes()}</label>
        <label class="f full"><span>Motivo del cambio</span><textarea class="in" id="pcm" rows="2" placeholder="Ejemplo: el profesor ya no tiene disponibilidad; el área académica designa a la nueva profesora.">${esc(F.motivo)}</textarea></label>
        <label class="f full pfchk"><input type="checkbox" id="pcr" ${F.req ? 'checked' : ''}> El módulo requiere actualización de contenido (videos, material del profesor, datos del profesor)</label>` : ''}
      </div>
      <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="pcok" ${p ? '' : 'disabled'}>Registrar cambio</button></div>`);
    const g = id => document.getElementById(id), lee = () => { if (g('pca')) { F.a = g('pca').value.trim(); F.motivo = g('pcm').value.trim(); F.req = g('pcr').checked; } };
    g('pcp').onchange = e => { lee(); F.pid = e.target.value; F.u = ''; pinta(); };
    if (!p) return;
    g('pcu').onchange = e => { lee(); F.u = e.target.value; pinta(); };
    g('pcd').onchange = e => { lee(); F.desde = e.target.value; pinta(); };
    g('pcok').onclick = () => {
      lee();
      if (!F.a) { toast('Escribe el nombre del profesor que entra.'); return; }
      if (pfNorm(F.a) === pfNorm(sal)) { toast('El profesor que entra es el mismo que el actual.'); return; }
      const gen = +F.desde, gx2 = sq.find(x => +x.gen === gen);
      if (gx2) sq.filter(x => x.ap >= gx2.ap).forEach(x => { PF.asig[x.id] = { ...(PF.asig[x.id] || {}), [F.u]: F.a }; });
      else { PF.plan = PF.plan.filter(x => !(x.pid === p.id && x.u === F.u && +x.desde === gen)); PF.plan.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), pid: p.id, u: F.u, a: F.a, desde: gen, motivo: F.motivo, f: HOY, por: S.yo }); }
      PF.est[`${p.id}|${F.u}|${gen}`] = { st: F.req ? 'Por actualizar' : 'No requiere actualización', motivo: F.motivo, f: HOY, por: S.yo };
      if (!pfGuardar()) return;
      closeSheet(); toast(`Cambio registrado: ${p.nom} ${F.u} desde G${gen}`);
      PF.pid = p.id; PG.view = 'profp'; S.view = 'prog'; render();
    };
  };
  pinta();
}
function celdaForm(gid, u) {
  const g = GENS.find(x => x.id === gid); if (!g) return; const p = progDe(g), n = profDe(g, u), man = (PF.asig[gid] || {})[u];
  openSheet(`<div class="sh-h"><h2>${esc(p.nom)} G${g.gen} · ${u}</h2><span class="sub">${esc(nomUnidad(p, u))}</span>${X}</div>
    <div class="fg"><label class="f full"><span>Profesor de esta generación</span><input class="in" id="pce" list="pfdl" value="${esc(n)}">${listaProfes()}</label></div>
    <p class="pghint">Corrige solo esta generación. Para un reemplazo que siga en las siguientes generaciones usa "Registrar cambio de profesor".</p>
    <div class="sh-f">${man ? '<button class="btn" id="pcx">Volver al dato del calendario</button>' : ''}<button class="btn" data-close>Cancelar</button><button class="btn dark" id="pcok">Guardar</button></div>`);
  document.getElementById('pcok').onclick = () => { const v = document.getElementById('pce').value.trim(); if (!v) { toast('Escribe el nombre del profesor.'); return; } PF.asig[gid] = { ...(PF.asig[gid] || {}), [u]: v }; pfGuardar(); closeSheet(); toast('Profesor actualizado'); render(); };
  if (document.getElementById('pcx')) document.getElementById('pcx').onclick = () => { delete PF.asig[gid][u]; pfGuardar(); closeSheet(); render(); };
}
function profesorDetalle(k) {
  const d = directorio().find(x => x.k === k); if (!d) return;
  const ed = pfEdita(S.yo), porP = {};
  [...d.vig, ...d.hist].forEach(v => { (porP[v.p.id] = porP[v.p.id] || { p: v.p, vig: [], hist: [] })[v.vig ? 'vig' : 'hist'].push(v); });
  openSheet(`<div class="sh-h"><h2>${esc(d.n)}</h2><span class="sub">${d.vig.length ? `Activo en ${d.progs.length} programa(s)` : 'Sin asignación vigente'}</span>${X}</div>
    <div class="pghero pfhero">${pfAv(d.n, 96)}<div class="pghero-a"><b>Fotografía</b><small>Se muestra en la plantilla, en los programas y en los cambios de profesor.</small>
      ${ed ? `<div class="pghero-b"><label class="btn sm"><input type="file" accept="image/*" id="pffo" hidden>${PF.foto[k] ? 'Cambiar foto' : 'Subir foto'}</label>${PF.foto[k] ? '<button class="btn sm" id="pffx">Quitar</button>' : ''}</div>` : ''}</div></div>
    <h3 class="sh3">Programas y módulos</h3>
    <div class="pfpl">${Object.values(porP).map(x => `<div class="pfpl-r" style="--c:${colorDe(x.p.inst)}"><div class="pfpl-h"><span class="pgnom">${esc(x.p.nom)}</span><b>${esc(x.p.n)}</b><span class="ichip" style="--c:${colorDe(x.p.inst)}">${esc(x.p.inst)}</span></div>
      ${x.vig.map(v => `<div class="pfpl-m"><span class="pfok">Vigente</span>${v.u} · ${esc(nomUnidad(x.p, v.u))}</div>`).join('')}
      ${[...new Set(x.hist.map(v => v.u))].map(u => `<div class="pfpl-m h"><span>Anterior</span>${u} · ${esc(nomUnidad(x.p, u))} · ${x.hist.filter(v => v.u === u).map(v => 'G' + v.gen).join(', ')}</div>`).join('')}</div>`).join('')}</div>
    <div class="sh-f"><button class="btn" data-close>Cerrar</button></div>`);
  if (!ed) return;
  document.getElementById('pffo').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { PF.foto[k] = await leerImagen(f, 320); if (pfGuardarFoto(k)) toast('Fotografía actualizada'); else delete PF.foto[k]; } catch (er) { toast('No se pudo leer la imagen.'); } profesorDetalle(k); render(); };
  if (document.getElementById('pffx')) document.getElementById('pffx').onclick = () => { delete PF.foto[k]; pfGuardarFoto(k); profesorDetalle(k); render(); };
}
function pfGuardarFoto(k) { return pfGuardar(); }
function crearProyActualizacion(key) {
  const c = cambios().find(x => x.key === key); if (!c) return;
  proyectoForm();
  const g = id => document.getElementById(id), sel = (el, v) => { if (!el) return; const o = [...el.options].find(x => x.value === v || x.text === v); if (o) { el.value = o.value; el.dispatchEvent(new Event('change')); } };
  if (g('fn')) g('fn').value = `Actualización ${c.p.nom} ${c.u} · ${c.a}`;
  sel(g('ft'), 'Programa en actualización');
  const fi = g('fi'); if (fi) { const m = marcaDe(c.p.inst); const o = [...fi.options].find(x => x.text === c.p.inst) || [...fi.options].find(x => x.text.toUpperCase().startsWith(m.toUpperCase())); if (o) fi.value = o.value; }
  sel(g('fa'), 'Académico');
  const n = g('pmnum'); if (n) { n.value = 1; n.dispatchEvent(new Event('change')); const m = document.querySelector('[data-mn="0"]'); if (m) m.value = `${c.u} · ${nomUnidad(c.p, c.u)}`; }
  const ok = g('fok'), orig = ok.onclick, antes = PROY.length;
  ok.onclick = () => { orig(); if (PROY.length > antes) { const pj2 = PROY[PROY.length - 1]; PF.est[key] = { ...(PF.est[key] || {}), st: 'En actualización', proy: pj2.id }; pfGuardar(); render(); } };
}

// ---------- integración con Programas ----------
const _renderProgPf0 = renderProg;
renderProg = function () { if (PG.view === 'prof' || PG.view === 'profp') { cargarProgramas(); return renderProfes(); } return _renderProgPf0(); };
const _mosaicosPf0 = mosaicos;
mosaicos = function () {
  pfCargar();
  const html = _mosaicosPf0(), cs = cambios(), pend = cs.filter(pendiente), urg = pend.filter(c => c.dias != null && c.dias <= 21), dir = directorio(), act = dir.filter(d => d.vig.length);
  const caras = act.slice().sort((a, b) => (PF.foto[b.k] ? 1 : 0) - (PF.foto[a.k] ? 1 : 0) || b.vig.length - a.vig.length).slice(0, 7);
  return html.replace(/<\/div>\s*$/, `<button class="pgtile prof" id="pgprof">
      <div class="pgt-txt"><span class="pgt-k">Plantilla de profesores</span><b>Profesores por programa y generación</b><small>Quién imparte cada módulo, cambios de profesor entre generaciones y módulos que hay que actualizar, con sus calendarios.</small>
        <div class="pgt-st"><span><b>${act.length}</b>profesores activos</span><span><b>${pend.length}</b>módulos por actualizar</span><span><b>${urg.length}</b>prioridad en 21 días</span></div></div>
      <div class="pgt-art faces" aria-hidden="true">${caras.map(d => pfAv(d.n, 54)).join('')}</div>
      <span class="pgt-go">Abrir plantilla <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button>
  </div>`);
};
const _renderProgPf1 = renderProg;
renderProg = function () { _renderProgPf1(); const b = document.getElementById('pgprof'); if (b) b.onclick = () => { PG.view = 'prof'; PF.tab = 'prog'; render(); }; };

/* =====================================================================
   PROGRAMAS · conexión con Supabase (producción)
   Tablas: prg_catalogo, prg_generaciones, prg_estado, prg_feed, prg_ajustes, solicitudes
   ===================================================================== */
const SNAP = { cat: {}, gen: {}, est: {}, coord: null, img: '' };
const PRGX = { listo: false, sembrando: false };
const LEIDOS = (() => { try { return new Set(JSON.parse(localStorage.getItem('id-feed-leido') || '[]')); } catch (e) { return new Set(); } })();
const FEED_T = { apReg: 'ap', apOk: 'ok', apGrab: 'grab' }, FEED_DB = { ap: 'apReg', ok: 'apOk', grab: 'apGrab' };
const estRow = gid => ({ gen_id: gid, chk: PG.chk[gid] || {}, ok: PG.ok[gid] || null,
  pub: Object.fromEntries(Object.entries(PG.pub).filter(([k]) => k.startsWith(gid + '|')).map(([k, v]) => [k.slice(gid.length + 1), v])) });
const puedePrg = () => !!PERS[S.yo] && (PERS[S.yo].admin || PERS[S.yo].gestion);

async function sembrarCatalogo() {
  if (PRGX.sembrando) return; PRGX.sembrando = true;
  try {
    const r = await fetch('programas.json?v=' + (CONF.version || '')); if (!r.ok) throw new Error('No se encontró programas.json');
    const D = await r.json();
    const cat = D.cat.map(c => ({ ...c, profs: c.profs.map(x => x || ''), coord: c.coord || { si: false, n: '', a: '' } }));
    const gens = D.gens.map(g => { const p = cat.find(x => x.id === g.pid); return { ...g, id: `${g.pid}-g${g.gen}${g.mod ? '-m' + g.mod : ''}`, n: p ? p.n : g.nom, mes: mesDe(g.ap) }; });
    for (let i = 0; i < cat.length; i += 10) await q(SB.from('prg_catalogo').upsert(cat.slice(i, i + 10).map(p => ({ id: p.id, inst: p.inst, nom: p.nom, data: p }))));
    for (let i = 0; i < gens.length; i += 20) await q(SB.from('prg_generaciones').upsert(gens.slice(i, i + 20).map(g => ({ id: g.id, pid: g.pid, data: g }))));
    PRGX.recien = true; toast(`Catálogo cargado: ${cat.length} programas y ${gens.length} generaciones.`);
  } finally { PRGX.sembrando = false; }
}

async function cargarPRG() {
  const t = (n, f) => q(f ? f(SB.from(n).select('*')) : SB.from(n).select('*'));
  let cat, gens, est, feed, aj, sol;
  try {
    [cat, gens, est, feed, aj, sol] = await Promise.all([t('prg_catalogo'), t('prg_generaciones'), t('prg_estado'),
      t('prg_feed', x => x.gte('fecha', add(HOY, -7)).order('created_at', { ascending: false })), q(SB.from('prg_ajustes').select('*').maybeSingle()),
      t('solicitudes', x => x.order('created_at', { ascending: false }))]);
  } catch (e) { console.warn('Programas: faltan las tablas de la versión 1.6', e); PRGX.listo = false; return; }
  if (!cat.length && PERS[S.yo] && PERS[S.yo].maestra) { try { await sembrarCatalogo(); [cat, gens] = await Promise.all([t('prg_catalogo'), t('prg_generaciones')]); } catch (e) { console.error(e); toast('No se pudo cargar el catálogo inicial: ' + e.message); } }
  vaciar(CATP); vaciar(GENS); vaciar(PG.chk); vaciar(PG.ok); vaciar(PG.pub); PG.feed.length = 0;
  vaciar(SNAP.cat); vaciar(SNAP.gen); vaciar(SNAP.est);
  cat.sort((a, b) => a.nom.localeCompare(b.nom)).forEach(r => { CATP.push(r.data); SNAP.cat[r.data.id] = JSON.stringify(r.data); });
  gens.forEach(r => { r.data.mes = r.data.mesFijo || mesAp(r.data.ap); GENS.push(r.data); SNAP.gen[r.data.id] = JSON.stringify(r.data); });
  GENS.sort((a, b) => (a.ap || '').localeCompare(b.ap || '') || a.nom.localeCompare(b.nom));
  est.forEach(r => { if (r.chk && Object.keys(r.chk).length) PG.chk[r.gen_id] = r.chk; if (r.ok) PG.ok[r.gen_id] = r.ok; Object.entries(r.pub || {}).forEach(([u, v]) => { PG.pub[`${r.gen_id}|${u}`] = v; }); });
  GENS.forEach(g => { SNAP.est[g.id] = JSON.stringify(estRow(g.id)); });
  feed.forEach(r => PG.feed.push({ id: r.id, tipo: FEED_T[r.tipo] || r.tipo, t: r.titulo, d: r.detalle || '', gid: r.gid, u: r.u, f: r.fecha, h: r.hora || '', por: r.por, gens: (r.extra || {}).gens, mes: (r.extra || {}).mes, leido: LEIDOS.has(r.id) ? { [S.yo]: 1 } : {} }));
  vaciar(IMG.cov); vaciar(IMG.logo);
  Object.assign(IMG.cov, (aj && aj.portadas) || {}); Object.assign(IMG.logo, (aj && aj.logos) || {});
  SNAP.img = JSON.stringify(IMG);
  PG.coord = (aj && aj.coord) || Object.keys(PERS).find(k => PERS[k].gestion && !PERS[k].off) || null; SNAP.coord = PG.coord;
  SOL.length = 0;
  sol.forEach(r => SOL.push({ id: r.id, t: r.titulo, tipo: r.tipo || '', inst: r.institucion || '', area: r.area || '', obj: r.objetivo || '', ent: r.entregables || '', fdes: r.fecha_deseada, pri: r.prioridad || 'Media', link: r.link || '', por: r.por, f: r.fecha, st: r.estado, hist: r.hist || [] }));
  PRGX.listo = true;
  if (PRGX.recien) { PRGX.recien = false; puntoDePartida(); }
}
// Al cargar el catálogo por primera vez, lo ya ocurrido se registra como hecho para no generar avisos atrasados
function puntoDePartida() {
  GENS.forEach(g => {
    const st = PG.chk[g.id] = PG.chk[g.id] || {};
    chkDe(g).forEach(s => s.it.forEach(it => { const e = grabEvento(g, it), lim = e ? e.f : (s.k === 'mod' ? (visDe(g, s) || g.ap) : g.ap); if (lim && lim < HOY) st[ckK(s, it)] = 1; }));
    if (g.ap && g.ap < HOY) PG.ok[g.id] = g.ap;
  });
  corriendo().forEach(r => { if (r.f < HOY) PG.pub[`${r.g.id}|${r.u}`] = r.f; });
  guardarPG();
}
// La etiqueta "Admin" del menú solo aplica a administradoras
const _render0 = render;
render = function () { _render0(); const b = document.querySelector('#navProg .soon'); if (b && PERS[S.yo]) b.style.display = PERS[S.yo].admin ? '' : 'none'; };
const _cargar0 = cargar;
cargar = async function () { await _cargar0(); await cargarPRG(); };
TABLAS_VIVO.push('prg_estado', 'prg_generaciones', 'prg_catalogo', 'prg_feed', 'prg_ajustes', 'solicitudes');

// Los datos ya vienen de la base; solo se completa la coordinación
cargarProgramas = function () { if (!PG.coord) PG.coord = Object.keys(PERS).find(k => PERS[k].gestion && !PERS[k].off) || null; };

guardarPG = function () {
  try { localStorage.setItem('id-feed-leido', JSON.stringify(PG.feed.filter(n => n.leido && n.leido[S.yo]).map(n => n.id).concat([...LEIDOS]).slice(-300))); } catch (e) { }
  if (!PRGX.listo || !puedePrg()) return;
  const cats = CATP.filter(p => JSON.stringify(p) !== SNAP.cat[p.id]);
  const gens = GENS.filter(g => JSON.stringify(g) !== SNAP.gen[g.id]);
  const ests = GENS.map(g => estRow(g.id)).filter(r => JSON.stringify(r) !== SNAP.est[r.gen_id]);
  const ops = [];
  if (cats.length) { cats.forEach(p => SNAP.cat[p.id] = JSON.stringify(p)); ops.push(q(SB.from('prg_catalogo').upsert(cats.map(p => ({ id: p.id, inst: p.inst, nom: p.nom, data: p }))))); }
  if (gens.length) { gens.forEach(g => SNAP.gen[g.id] = JSON.stringify(g)); ops.push(q(SB.from('prg_generaciones').upsert(gens.map(g => ({ id: g.id, pid: g.pid, data: g }))))); }
  if (ests.length) { ests.forEach(r => SNAP.est[r.gen_id] = JSON.stringify(r)); ops.push(q(SB.from('prg_estado').upsert(ests.map(r => ({ ...r, updated_by: S.yo, updated_at: new Date().toISOString() }))))); }
  if (PG.coord !== SNAP.coord && PERS[S.yo].maestra) { SNAP.coord = PG.coord; ops.push(q(SB.from('prg_ajustes').upsert({ id: 1, coord: PG.coord }))); }
  if (ops.length) Promise.all(ops).catch(e => { console.error(e); toast('No se pudo guardar en Programas: ' + (e.message || 'revisa tu conexión')); recargar(); });
};

// Imágenes: se suben al almacenamiento y se guarda su dirección
const dataABlob = u => { const [h, b] = u.split(','), m = h.match(/:(.*?);/)[1], s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: m }); };
guardarIMG = function () {
  if (!puedePrg()) return false;
  (async () => {
    try {
      for (const [grupo, obj] of [['cov', IMG.cov], ['logo', IMG.logo]]) for (const [k, v] of Object.entries(obj)) {
        if (k === '__w' || !String(v).startsWith('data:')) continue;
        const path = `prg/${grupo}-${String(k).replace(/[^a-z0-9]/gi, '')}-${Date.now()}.webp`;
        const { error } = await SB.storage.from('portadas').upload(path, dataABlob(v), { contentType: 'image/webp', upsert: true }); if (error) throw error;
        obj[k] = SB.storage.from('portadas').getPublicUrl(path).data.publicUrl;
      }
      const cov = Object.fromEntries(Object.entries(IMG.cov).filter(([k]) => k !== '__w'));
      const nuevo = JSON.stringify({ cov, logo: IMG.logo }); if (nuevo === SNAP.img) return; SNAP.img = nuevo;
      await q(SB.from('prg_ajustes').upsert({ id: 1, portadas: cov, logos: IMG.logo }));
    } catch (e) { console.error(e); toast('No se pudo guardar la imagen: ' + (e.message || 'revisa tu conexión')); }
  })();
  return true;
};

// Avisos del mismo día: se registran y la base los envía por correo y notificación
const _notificar0 = notificar;
notificar = function (tipo, t, d, gid, u, extra) {
  _notificar0(tipo, t, d, gid, u, extra);
  const n = PG.feed[0];
  q(SB.from('prg_feed').insert({ id: n.id, tipo: FEED_DB[tipo] || tipo, titulo: t, detalle: d, gid: gid || null, u: u || null, fecha: HOY, hora: n.h, por: S.yo,
    extra: extra ? { gens: extra.gens, mes: extra.mes } : null, html: tipo === 'ap' ? htmlAperturas(extra) : null }))
    .catch(e => { console.error(e); toast('El aviso no se pudo registrar: ' + (e.message || '')); });
};
function htmlAperturas(extra) {
  const gens = ((extra || {}).gens || []).map(id => GENS.find(g => g.id === id)).filter(Boolean);
  const td = 'padding:8px 6px;border-bottom:1px solid #E3E8EC;font-size:12.5px;color:#0F1F2B;vertical-align:top;';
  return `<tr><td style="padding:14px 22px 4px;font-size:13.5px;color:#0F1F2B;line-height:1.5;"><b>${esc(PERS[S.yo].n)}</b> registró las aperturas de <b>${mesNombre(extra.mes)}</b>. Este es el desglose de lo que se dio de alta:</td></tr>
<tr><td style="padding:6px 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
<tr>${['Programa', 'Gen.', 'Institución', 'Apertura', 'Módulos', 'Sesiones'].map(h => `<th align="left" style="font-size:11px;color:#6A7782;padding:6px;border-bottom:2px solid #1F5337;">${h}</th>`).join('')}</tr>
${gens.map(g => `<tr><td style="${td}"><b>${esc(g.nom)}</b><div style="font-size:11.5px;color:#6A7782;">${esc(g.n)}</div></td><td style="${td}">G${g.gen}${g.mod ? ' · M' + g.mod : ''}</td><td style="${td}">${esc(g.inst)}</td><td style="${td}">${fs(g.ap)}</td><td style="${td}">${new Set(g.ev.filter(e => e.u).map(e => e.u)).size}</td><td style="${td}">${g.ev.filter(e => esSesion(e.t)).length}</td></tr>`).join('')}
</table></td></tr>
<tr><td style="padding:8px 22px;font-size:12.5px;color:#6A7782;line-height:1.5;">El calendario de cada generación ya está en la plataforma. Recibirás otro aviso cuando se confirme que todo está en orden en Schoology y cada vez que se suba una grabación. Correo informativo, no requiere respuesta.</td></tr>`;
}
NTIP.push(['sch', 'Avisos diarios de Schoology: aperturas, módulos por publicar, sesiones del día y grabaciones pendientes', 'Usuario Gestión']);
if (!CFG.notif.sch) CFG.notif.sch = [true, true];

// Quitar un programa de una apertura: se borra su generación y su checklist
pgBorrarGen = function (g) {
  delete SNAP.gen[g.id]; delete SNAP.est[g.id];
  guardar(async () => { await q(SB.from('prg_estado').delete().eq('gen_id', g.id)); await q(SB.from('prg_generaciones').delete().eq('id', g.id)); });
};

// ---------- v1.7.3 · Movimientos del día (bitácora de cambios registrada por la base) ----------
const MOV = []; let MOV_OK = false;
async function cargarMovs() {
  try {
    const { data, error } = await SB.from('movimientos').select('*').gte('fecha', add(HOY, -45)).order('ts');
    if (error) throw error;
    MOV.length = 0; (data || []).forEach(m => MOV.push(m)); MOV_OK = true;
  } catch (e) { MOV_OK = false; }
}
const _cargarMov0 = cargar;
cargar = async function () { await _cargarMov0(); await cargarMovs(); };

Object.assign(EVI, { apr: ['✓', '#8C2341'], alta: ['+', '#14394D'], ent: ['↑', '#2A9D8F'] });
const _evd0 = eventosDelDia;
eventosDelDia = function (k, f) {
  const base = _evd0(k, f);
  if (!MOV_OK) return base;
  const nom = id => (PERS[id] ? PERS[id].n.split(' ')[0] : '');
  const det = m => { if (m.individual_id) return 'Actividad individual'; const a = A.find(x => x.id === m.actividad_id); return a ? pj(a.p).n : ''; };
  const ev = [], con = new Set();
  MOV.filter(m => m.fecha === f && (m.perfil_id === k || m.responsable === k)).forEach(m => {
    const t = m.titulo || '', yo = m.perfil_id === k, mia = m.responsable === k, d = det(m);
    if (m.actividad_id) con.add(m.actividad_id);
    if (m.individual_id && base.some(e => e[0] === 'ind' && e[1].includes(`"${t}"`))) return;
    if (m.tipo === 'alta') { if (yo) ev.push(['alta', `Registró la actividad "${t}"`, d]); return; }
    if (m.tipo === 'entregable') { if (yo) ev.push(['ent', `Actualizó el entregable de "${t}"`, d]); return; }
    if (m.a === 'En progreso' && mia) ev.push(['prog', `Inició "${t}"`, d]);
    else if (m.a === 'Necesita revisión' && mia) ev.push(['rev', `Envió a revisión "${t}"`, d]);
    else if (m.a === 'Terminado') {
      if (yo && mia) ev.push(['ok', `Terminó "${t}"`, d]);
      else if (mia) ev.push(['ok', `Le aprobaron "${t}"`, d]);
      else if (yo) ev.push(['apr', `Aprobó "${t}" de ${nom(m.responsable)}`, d]);
    } else if (m.a === 'Requiere ajustes' && yo && !mia) ev.push(['apr', `Pidió ajustes en "${t}" a ${nom(m.responsable)}`, d]);
    else if (yo && mia && m.de) ev.push(['prog', `Cambió "${t}" a ${m.a}`, d]);
  });
  // De la versión anterior se conservan ajustes, individuales, innovación, iniciativas y avances sin movimiento registrado
  const yaEsta = e => [...con].some(id => { const a = A.find(x => x.id === id); return a && e[1].includes(`"${a.t}"`); });
  const resto = base.filter(e => e[0] !== 'rev' && !((e[0] === 'ok' || e[0] === 'prog') && yaEsta(e)));
  const vistos = new Set();
  return [...ev, ...resto].filter(e => { const key = e[0] + e[1]; if (vistos.has(key)) return false; vistos.add(key); return true; });
};
const _cierreDia0 = cierreDia;
cierreDia = async function () { await cargarMovs(); _cierreDia0(); };

/* ===== v1.8 · Plantilla de profesores · guardado en Supabase (tabla prg_prof y fotos en almacenamiento) ===== */
const PF_SNAP = {};
const pfFilas = () => {
  const r = {};
  Object.entries(PF.asig).forEach(([gid, o]) => Object.entries(o || {}).forEach(([u, p]) => { if (p) r[`a|${gid}|${u}`] = { gid, u, p }; }));
  PF.plan.forEach(x => { r[`p|${x.id}`] = x; });
  Object.entries(PF.est).forEach(([k, v]) => { r[`e|${k}`] = v; });
  Object.entries(PF.foto).forEach(([k, v]) => { if (v && !String(v).startsWith('data:')) r[`f|${k}`] = { url: v }; });
  return r;
};
async function pfCargarDB() {
  let rows = [];
  try { rows = await q(SB.from('prg_prof').select('id, data')); } catch (e) { console.warn('Plantilla de profesores: falta la tabla de la versión 1.8', e); return; }
  vaciar(PF.asig); vaciar(PF.est); vaciar(PF.foto); PF.plan.length = 0; vaciar(PF_SNAP);
  rows.forEach(r => {
    const [t, ...k] = r.id.split('|'), d = r.data || {};
    if (t === 'a') (PF.asig[d.gid] = PF.asig[d.gid] || {})[d.u] = d.p;
    else if (t === 'p') PF.plan.push(d);
    else if (t === 'e') PF.est[k.join('|')] = d;
    else if (t === 'f') PF.foto[k.join('|')] = d.url;
    PF_SNAP[r.id] = JSON.stringify(d);
  });
}
pfCargar = function () { PF_CARGADO = true; };
const _cargarPf0 = cargar;
cargar = async function () { await _cargarPf0(); await pfCargarDB(); };
pfGuardar = function () {
  const r = pfFilas(), cambia = Object.entries(r).filter(([k, v]) => JSON.stringify(v) !== PF_SNAP[k]), quita = Object.keys(PF_SNAP).filter(k => !(k in r));
  if (!cambia.length && !quita.length) return true;
  cambia.forEach(([k, v]) => { PF_SNAP[k] = JSON.stringify(v); }); quita.forEach(k => { delete PF_SNAP[k]; });
  (async () => {
    if (cambia.length) await q(SB.from('prg_prof').upsert(cambia.map(([id, data]) => ({ id, data, updated_by: S.yo, updated_at: new Date().toISOString() }))));
    if (quita.length) await q(SB.from('prg_prof').delete().in('id', quita));
  })().catch(e => { console.error(e); toast('No se pudo guardar en la plantilla de profesores: ' + (e.message || 'revisa tu conexión')); recargar(); });
  return true;
};
pfGuardarFoto = function (k) {
  const v = PF.foto[k];
  if (v && String(v).startsWith('data:')) {
    (async () => {
      const path = `prf/${k.replace(/[^a-z0-9]/gi, '')}-${Date.now()}.webp`;
      const { error } = await SB.storage.from('portadas').upload(path, dataABlob(v), { contentType: 'image/webp', upsert: true }); if (error) throw error;
      PF.foto[k] = SB.storage.from('portadas').getPublicUrl(path).data.publicUrl;
      pfGuardar(); render();
    })().catch(e => { console.error(e); toast('No se pudo subir la fotografía: ' + (e.message || 'revisa tu conexión')); delete PF.foto[k]; render(); });
    return true;
  }
  return pfGuardar();
};

// ===== v1.8.1 · Tarea revisada: la persona responsable debe colocar o entregar la actividad desarrollada =====
const porEntregar = k => A.filter(a => a.r === k && a.st === 'Terminado' && a.sup && a.sup !== k && !String(a.ubi || '').trim() && (!a.fdone || a.fdone >= add(HOY, -21)));
NICO.entr = ['⇪', '#2E9E62'];
const _pendRev0 = pendientesDe;
pendientesDe = function (k) {
  const out = _pendRev0(k);
  if (PERS[k] && !PERS[k].ext) porEntregar(k).forEach(a => out.push({ view: 'proy', tipo: 'entr', txt: `Tu tarea ya fue revisada: ${a.t}`, det: `Asegúrate de colocar o entregar la actividad desarrollada · ${pj(a.p).n}`, go: () => { S.view = 'proy'; render(); actividad(a.id); }, urg: true }));
  return out;
};
function revGuardarUbi(a) { if (typeof save === 'function') save(); }
const _actRev0 = actividad;
actividad = function (id) {
  _actRev0(id);
  const a = A.find(x => x.id === id), sh = document.getElementById('sheet'), pie = sh && (sh.querySelector('.sh-h') || sh.querySelector('.sh-f'));
  if (!a || a.st !== 'Terminado' || a.r !== S.yo || !pie || sh.querySelector('.entr')) return;
  const ya = String(a.ubi || '').trim();
  pie.insertAdjacentHTML(pie.classList.contains('sh-h') ? 'afterend' : 'beforebegin', `<div class="entr ${ya ? 'ok' : ''}"><b>${ya ? 'Actividad entregada ✓' : 'Tu tarea ya fue revisada'}</b>
    <small>${ya ? 'Puedes actualizar el link o la ubicación del entregable final.' : 'Asegúrate de colocar o entregar la actividad desarrollada: pega el link o la ubicación del archivo final.'}</small>
    <div class="entr-r"><input class="in" id="entu" placeholder="Link o ubicación del entregable final" value="${esc(ya)}"><button class="btn dark" id="entok">${ya ? 'Actualizar' : 'Guardar entrega'}</button></div></div>`);
  document.getElementById('entok').onclick = () => {
    const v = document.getElementById('entu').value.trim(); if (!v) { toast('Pega el link o la ubicación del entregable.'); return; }
    a.ubi = v; revGuardarUbi(a); toast('Entrega registrada'); render(); actividad(a.id);
  };
};

// ===================== Actualización de aperturas desde archivo (Ajustes → Programas) =====================
// No toca aperturas de diciembre 2026 en adelante. Programas cerrados: todo completado.
// Programas en curso: completado lo que ya ocurrió y pendiente lo que viene.
const CORTE_IMP = '2026-12';
const mesDeGen = g => g.mesFijo || mesAp(g.ap);
const cerradoGen = g => { const fs2 = (g.ev || []).map(e => e.f).filter(Boolean).sort(); return !!fs2.length && fs2[fs2.length - 1] < HOY; };
async function datosImport() { const r = await fetch('aperturas_uvm_2026.json?v=' + Date.now()); if (!r.ok) throw new Error('No se encontró el archivo aperturas_uvm_2026.json'); return r.json(); }
function marcarAvance(g) {
  const cerrado = cerradoGen(g), st = PG.chk[g.id] = PG.chk[g.id] || {};
  chkDe(g).forEach(s => s.it.forEach(it => { const e = grabEvento(g, it), lim = e ? e.f : (s.k === 'mod' ? (visDe(g, s) || g.ap) : g.ap); if (cerrado || (lim && lim < HOY)) st[ckK(s, it)] = 1; }));
  if (cerrado || (g.ap && g.ap < HOY)) PG.ok[g.id] = PG.ok[g.id] || g.ap;
  (g.ev || []).filter(e => e.t === 'Visualización en plataforma' && e.u && (cerrado || e.f < HOY)).forEach(e => { const k = `${g.id}|${e.u}`; PG.pub[k] = PG.pub[k] || e.f; });
  return cerrado;
}
function planImport(D) {
  const P = { nuevos: [], act: [], prot: [], quitar: [] };
  D.gens.forEach(n => {
    const ex = GENS.find(g => g.id === n.id);
    if (mesDeGen(n) >= CORTE_IMP || (ex && mesDeGen(ex) >= CORTE_IMP)) P.prot.push(n); else (ex ? P.act : P.nuevos).push(n);
  });
  (D.quitar || []).forEach(q => { const ex = GENS.find(g => g.id === q.id); if (ex && mesDeGen(ex) < CORTE_IMP) P.quitar.push(q); });
  const fin = [...P.act, ...P.nuevos];
  P.cerr = fin.filter(cerradoGen).length; P.curso = fin.length - P.cerr;
  P.dic = GENS.filter(g => mesDeGen(g) >= CORTE_IMP).length;
  return P;
}
function aplicarImport(D) {
  const P = planImport(D);
  P.quitar.forEach(q => {
    const g = GENS.find(x => x.id === q.id); if (!g) return;
    if (PG.chk[q.id]) PG.chk[q.nuevo] = { ...PG.chk[q.id], ...(PG.chk[q.nuevo] || {}) };
    if (PG.ok[q.id] && !PG.ok[q.nuevo]) PG.ok[q.nuevo] = PG.ok[q.id];
    delete PG.chk[q.id]; delete PG.ok[q.id];
    Object.keys(PG.pub).filter(k => k.startsWith(q.id + '|')).forEach(k => { PG.pub[q.nuevo + k.slice(q.id.length)] = PG.pub[q.nuevo + k.slice(q.id.length)] || PG.pub[k]; delete PG.pub[k]; });
    GENS.splice(GENS.indexOf(g), 1); pgBorrarGen(g);
  });
  P.act.forEach(n => {
    const ex = GENS.find(g => g.id === n.id), mods = (n.mods || []).map(m => { const o = (ex.mods || []).find(x => x.u === m.u); return { ...m, p: m.p || (o && o.p) || '' }; });
    Object.keys(ex).forEach(k => { if (!['nueva'].includes(k)) delete ex[k]; });
    Object.assign(ex, JSON.parse(JSON.stringify(n)), { mods, mes: mesDeGen(n) });
  });
  P.nuevos.forEach(n => GENS.push({ ...JSON.parse(JSON.stringify(n)), mes: mesDeGen(n) }));
  GENS.sort((a, b) => (a.ap || '').localeCompare(b.ap || '') || a.nom.localeCompare(b.nom));
  [...P.act, ...P.nuevos].forEach(n => marcarAvance(GENS.find(g => g.id === n.id)));
  guardarPG();
  return P;
}
function revisarImport(D) {
  const P = planImport(D), lista = xs => xs.slice().sort((a, b) => a.mesFijo.localeCompare(b.mesFijo) || a.nom.localeCompare(b.nom, 'es'));
  const porMes = {}; [...P.act, ...P.nuevos].forEach(g => { (porMes[g.mesFijo] = porMes[g.mesFijo] || { n: 0, a: 0 })[P.nuevos.includes(g) ? 'n' : 'a']++; });
  openSheet(`<div class="sh-h"><h2>Actualizar aperturas UVM 2026</h2><span class="sub">${esc(D.fuente || '')} · enero a noviembre 2026</span>${X}</div>
    <div class="impk"><div><b>${P.nuevos.length}</b><small>aperturas nuevas</small></div><div><b>${P.act.length}</b><small>se actualizan con su calendario</small></div><div><b>${P.cerr}</b><small>cerradas: todo completado</small></div><div><b>${P.curso}</b><small>en curso: avance a la fecha</small></div></div>
    <div class="impn ok"><b>Diciembre 2026 en adelante no se toca.</b> ${P.dic} apertura(s) registradas de diciembre en adelante se quedan exactamente como están${P.prot.length ? `, y ${P.prot.length} del archivo se omiten por ser de diciembre` : ''}.</div>
    <h3 class="sh3">Por mes de apertura</h3>
    <div class="impm">${Object.keys(porMes).sort().map(m => `<div><b>${mesNombre(m)}</b><small>${porMes[m].n ? `${porMes[m].n} nueva(s)` : ''}${porMes[m].n && porMes[m].a ? ' · ' : ''}${porMes[m].a ? `${porMes[m].a} actualizada(s)` : ''}</small></div>`).join('')}</div>
    <h3 class="sh3">Así queda el avance</h3>
    <ul class="impl"><li><b>Programas cerrados</b> (su última fecha ya pasó): checklist de plataforma completo, "Todo está en plataforma" confirmado, módulos publicados y grabaciones subidas.</li>
      <li><b>Programas en curso</b>: completado lo que ya ocurrió (módulos visibles y sesiones pasadas); queda pendiente lo que viene.</li>
      <li>Lo que Gestión ya había marcado se conserva.</li></ul>
    ${(D.omitidas || []).length || (D.notas || []).length || P.quitar.length ? `<h3 class="sh3">Para tu revisión</h3><ul class="impl">${(D.omitidas || []).map(t => `<li><b>No se cargó:</b> ${esc(t)}</li>`).join('')}${(D.notas || []).map(t => `<li>${esc(t)}</li>`).join('')}${P.quitar.map(q => `<li>Se une el registro duplicado ${esc(q.id)} con ${esc(q.nuevo)}.</li>`).join('')}</ul>` : ''}
    <div class="sh-f"><button class="btn" data-close>Cancelar</button><button class="btn dark" id="impok">Aplicar actualización</button></div>`);
  document.getElementById('impok').onclick = () => {
    const R = aplicarImport(D); closeSheet();
    toast(`Aperturas actualizadas: ${R.nuevos.length} nuevas y ${R.act.length} actualizadas`);
    PG.view = 'ape'; S.view = 'prog'; render();
  };
}
const _renderAjustesImp0 = renderAjustes;
renderAjustes = function () {
  _renderAjustesImp0();
  if (FA.tab !== 'prog' || !PERS[S.yo] || !PERS[S.yo].maestra) return;
  const tabs = document.getElementById('atabs'); if (!tabs) return;
  tabs.insertAdjacentHTML('afterend', `<section class="card impc"><div class="ch"><h3>Actualizar aperturas UVM 2026</h3><span class="sub r">Calendarios finales de enero a noviembre</span></div>
    <p class="sub">Carga las aperturas UVM 2026 desde los calendarios, profesores y fechas por módulo. No toca nada de diciembre 2026 en adelante. Antes de aplicar verás el resumen completo.</p>
    ${GENS.some(g => g.imp === 'uvm26') ? '<p class="impn ok"><b>Ya aplicada.</b> Las aperturas de enero a noviembre están cargadas.</p><button class="btn" id="impgo">Revisar y volver a aplicar</button>' : '<button class="btn dark" id="impgo">Revisar actualización</button>'}</section>`);
  document.getElementById('impgo').onclick = async () => {
    try { cargarProgramas(); revisarImport(await datosImport()); } catch (e) { toast('No se pudo leer la actualización: ' + (e.message || e)); }
  };
};
// ---------- Carga automática: la primera vez que entra una administradora o Gestión ----------
const IMP = { ok: false, corriendo: false };
const puedeImp = () => !!PERS[S.yo] && !PERS[S.yo].off && (typeof puedePrg === 'function' ? puedePrg() : !pgRO());
async function autoImport() {
  if (IMP.ok || IMP.corriendo || !PERS[S.yo]) return;
  if (typeof PRGX !== 'undefined' ? !PRGX.listo : (cargarProgramas(), !CATP.length)) return;
  if (GENS.some(g => g.imp === 'uvm26')) { IMP.ok = true; return; }
  if (!puedeImp()) return;
  IMP.corriendo = true;
  try {
    const R = aplicarImport(await datosImport()); IMP.ok = true;
    toast(`Aperturas UVM 2026 cargadas desde los calendarios: ${R.nuevos.length} nuevas y ${R.act.length} actualizadas (enero a noviembre).`);
    render();
  } catch (e) { console.error(e); } finally { IMP.corriendo = false; }
}
const _renderImp0 = render;
render = function () { _renderImp0(); if (!IMP.ok) setTimeout(autoImport, 0); };

// ===================== Auditoría de Schoology (CRM de revisión) =====================
// La administradora maestra marca lo que no está en orden aunque Gestión lo haya dado por bueno.
// Gestión recibe aviso de cada corrección, la marca como corregida y la maestra la valida o la reabre.
// "Terminar revisión" junta todo lo pedido en la revisión y lo manda en un solo correo a la maestra.
const AU = { h: [], rev: null, revs: [], f: { est: 'abiertas', q: '' } };
const AU_EST = { 'Pendiente': '#D6453D', 'Corregido': '#D99A12', 'Validado': '#2E8B57' };
const esAuditora = k => !!PERS[k] && !!PERS[k].maestra;
const esGesSch = k => !!PERS[k] && !PERS[k].off && ((typeof esGes === 'function' && esGes(k)) || PG.coord === k);
const auId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const ahoraH = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
let AU_CARGADO = false;
function auCargar() {
  if (AU_CARGADO) return; AU_CARGADO = true;
  try { const s = JSON.parse(localStorage.getItem('id-auditoria-v1') || 'null'); if (s) { AU.h.push(...(s.h || [])); AU.rev = s.rev || null; AU.revs.push(...(s.revs || [])); } } catch (e) { }
}
function auGuardar() { try { localStorage.setItem('id-auditoria-v1', JSON.stringify({ h: AU.h, rev: AU.rev, revs: AU.revs })); } catch (e) { } }
function auAvisar(tipo, h) { } // en producción la base envía los avisos
const auDe = gid => AU.h.filter(x => x.gid === gid);
const auAbiertos = gid => auDe(gid).filter(x => x.est !== 'Validado');
const auDeRef = (gid, ref) => auDe(gid).filter(x => x.ref === ref && x.est !== 'Validado').slice(-1)[0];
const auCorregir = () => AU.h.filter(x => x.est === 'Pendiente');
const auValidar = () => AU.h.filter(x => x.est === 'Corregido');
const auEtq = h => { const g = GENS.find(x => x.id === h.gid); return g ? `${etiquetaGen(g)} · ${g.n}` : h.gid; };
const auChip = est => `<span class="auchip" style="--c:${AU_EST[est]}">${est === 'Corregido' ? 'Corregido · por validar' : est}</span>`;

// ---------- registrar una observación ----------
function auNueva(gid, ref, item, volver) {
  const g = GENS.find(x => x.id === gid); if (!g) return;
  openSheet(`<div class="sh-h"><h2>No está en orden</h2><span class="sub">${esc(auEtq({ gid }))}</span>${X}</div>
    ${item ? `<div class="aubox"><small>Elemento</small><b>${esc(item)}</b></div>` : ''}
    <div class="fg"><label class="f full"><span>¿Qué necesita modificarse en Schoology?</span><textarea class="in" id="aun" rows="3" placeholder="Ejemplo: el video del tema 2 no corresponde al módulo; la tarea no tiene la rúbrica; la carpeta del profesor está vacía."></textarea></label>
      <label class="f"><span>Prioridad</span><select class="in" id="aup"><option>Alta</option><option selected>Media</option><option>Baja</option></select></label></div>
    <p class="pghint">${ref.startsWith('ck|') ? 'El elemento se desmarca del checklist y ' : ''}${PG.ok[gid] ? 'la confirmación "Todo está en plataforma" se retira hasta que se corrija. ' : ''}${esc((PERS[PG.coord] || {}).n || 'Gestión')} recibe un correo con esta observación en este momento y un recordatorio cada 4 horas mientras siga pendiente.</p>
    <div class="sh-f"><button class="btn" id="aux">Cancelar</button><button class="btn dark" id="auok">Registrar observación</button></div>`);
  document.getElementById('aux').onclick = () => volver ? volver() : closeSheet();
  document.getElementById('auok').onclick = () => {
    const nota = document.getElementById('aun').value.trim(); if (!nota) { toast('Escribe qué necesita modificarse.'); return; }
    if (!AU.rev) AU.rev = { id: 'rev-' + auId(), ini: HOY, h: ahoraH(), por: S.yo };
    const h = { id: 'h-' + auId(), gid, etq: auEtq({ gid }), ref, item: item || 'Observación general', nota, pri: document.getElementById('aup').value, est: 'Pendiente', por: S.yo, f: HOY, h: ahoraH(), rev: AU.rev.id, hist: [{ t: 'Observación', por: S.yo, f: HOY, h: ahoraH(), nota }] };
    AU.h.push(h);
    if (ref.startsWith('ck|')) { const st = PG.chk[gid] = PG.chk[gid] || {}; delete st[ref.slice(3)]; }
    if (ref.startsWith('pub|')) delete PG.pub[`${gid}|${ref.slice(4)}`];
    if (PG.ok[gid]) delete PG.ok[gid];
    guardarPG(); auGuardar(); auAvisar('nuevo', h);
    toast(`Observación registrada · se envió el correo a ${(PERS[PG.coord] || {}).n || 'Gestión'}`);
    volver ? volver() : closeSheet(); render();
  };
}
// ---------- cambiar el estatus ----------
function auAccion(id, accion, volver) {
  const h = AU.h.find(x => x.id === id); if (!h) return;
  const T = { corr: ['Marcar como corregido', 'Describe qué corregiste (opcional)', 'Corregido'], val: ['Validar corrección', 'Comentario (opcional)', 'Validado'], reab: ['Reabrir observación', '¿Qué sigue sin estar en orden?', 'Pendiente'] }[accion];
  openSheet(`<div class="sh-h"><h2>${T[0]}</h2><span class="sub">${esc(auEtq(h))}</span>${X}</div>
    <div class="aubox"><small>${esc(h.item)}</small><b>${esc(h.nota)}</b></div>
    <div class="fg"><label class="f full"><span>${T[1]}</span><textarea class="in" id="aun" rows="2"></textarea></label></div>
    <div class="sh-f"><button class="btn" id="aux">Cancelar</button><button class="btn dark" id="auok">${T[0]}</button></div>`);
  document.getElementById('aux').onclick = () => volver ? volver() : closeSheet();
  document.getElementById('auok').onclick = () => {
    const nota = document.getElementById('aun').value.trim();
    if (accion === 'reab' && !nota) { toast('Escribe qué sigue pendiente.'); return; }
    h.est = T[2]; h.hist.push({ t: T[0], por: S.yo, f: HOY, h: ahoraH(), nota });
    if (accion === 'corr') { h.fc = HOY; if (h.ref.startsWith('ck|')) { (PG.chk[h.gid] = PG.chk[h.gid] || {})[h.ref.slice(3)] = 1; } if (h.ref.startsWith('pub|')) PG.pub[`${h.gid}|${h.ref.slice(4)}`] = HOY; }
    if (accion === 'val') h.fv = HOY;
    if (accion === 'reab') { h.nota = nota; if (h.ref.startsWith('ck|')) delete (PG.chk[h.gid] || {})[h.ref.slice(3)]; }
    guardarPG(); auGuardar(); auAvisar(accion, h);
    toast(accion === 'corr' ? 'Marcado como corregido · se avisó para validar' : accion === 'val' ? 'Corrección validada' : 'Observación reabierta · se notificó a Gestión');
    volver ? volver() : closeSheet(); render();
  };
}
// ---------- terminar revisión: un solo correo ----------
function auCorreoHtml(rev, hs) {
  const porGen = {}; hs.forEach(h => { (porGen[h.gid] = porGen[h.gid] || []).push(h); });
  const fila = h => `<tr><td style="padding:8px 0;border-bottom:1px solid #E3E8EC;font-size:13px;color:#0F1F2B;"><b>${esc(h.item)}</b><div style="font-size:12px;color:#6A7782;margin-top:2px;">${esc(h.nota)}</div></td><td align="right" valign="top" style="padding:8px 0 8px 8px;border-bottom:1px solid #E3E8EC;"><span style="background:#F2F5F7;color:${AU_EST[h.est]};border-radius:8px;padding:3px 8px;font-size:11.5px;font-weight:bold;white-space:nowrap;">${h.est} · ${h.pri}</span></td></tr>`;
  return Object.entries(porGen).map(([gid, l]) => `<tr><td style="padding:14px 22px 4px;"><div style="font-size:14px;font-weight:bold;color:#14394D;">${esc(auEtq({ gid }))}</div><div style="font-size:12px;color:#6A7782;">${l.length} observación(es)</div></td></tr><tr><td style="padding:0 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${l.map(fila).join('')}</table></td></tr>`).join('');
}
function auTerminar() {
  const rev = AU.rev; if (!rev) return;
  const hs = AU.h.filter(h => h.rev === rev.id), gens = [...new Set(hs.map(h => h.gid))], yo = PERS[S.yo], ges = PERS[PG.coord] || {};
  const n = e => hs.filter(h => h.est === e).length;
  openSheet(`<div class="sh-h"><h2>Terminar revisión</h2><span class="sub">Iniciada el ${flarga(rev.ini)} a las ${rev.h} · ${hs.length} observación(es) en ${gens.length} generación(es)</span>${X}</div>
    <div class="impk"><div><b>${hs.length}</b><small>observaciones</small></div><div><b>${n('Pendiente')}</b><small>pendientes</small></div><div><b>${n('Corregido')}</b><small>corregidas por validar</small></div><div><b>${n('Validado')}</b><small>validadas</small></div></div>
    <div class="pgmail"><div class="pgmail-h"><div><small>Para</small><b>${esc(yo.n)}${yo.email ? ` · ${esc(yo.email)}` : ''}</b></div><div><small>Asunto</small><b>Revisión de Schoology · ${hs.length} observación(es) · ${fs(HOY)}</b></div></div>
      <div class="pgmail-b"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="aumail">${auCorreoHtml(rev, hs)}</table></div></div>
    <p class="pghint">${esc(ges.n || 'Gestión')} ya recibió un correo por cada observación y le llega un recordatorio cada 4 horas de lo que siga pendiente.</p>
    <div class="sh-f"><button class="btn" data-close>Seguir revisando</button><button class="btn dark" id="auend">Terminar y enviarme el correo</button></div>`, true);
  document.getElementById('auend').onclick = () => {
    rev.fin = HOY; rev.hf = ahoraH(); rev.n = hs.length; rev.html = auCorreoHtml(rev, hs); rev.resumen = `${hs.length} observación(es) en ${gens.length} generación(es): ${n('Pendiente')} pendientes, ${n('Corregido')} corregidas por validar, ${n('Validado')} validadas.`;
    AU.revs.push(rev); AU.rev = null; auGuardar(); auAvisar('fin', rev);
    closeSheet(); toast('Revisión terminada · el resumen llega a tu correo'); render();
  };
}

// ---------- panel dentro del detalle de la generación y del módulo ----------
function auPanel(g, volver) {
  const sh = document.getElementById('sheet'); if (!sh || !g) return;
  const aud = esAuditora(S.yo), ges = esGesSch(S.yo), hs = auDe(g.id).filter(h => h.est !== 'Validado' || h.fv === HOY);
  // Marcar cada elemento del checklist
  sh.querySelectorAll('.pgck').forEach(l => {
    const inp = l.querySelector('[data-ck]'); const key = inp ? inp.dataset.ck : null; if (!key) return;
    const h = auDeRef(g.id, 'ck|' + key);
    if (h) { l.classList.add('aud', h.est === 'Corregido' ? 'corr' : 'pend'); l.insertAdjacentHTML('beforeend', `<span class="aunote">${h.est === 'Corregido' ? 'Corregido · por validar' : 'Auditoría'}: ${esc(h.nota)}</span>`); }
    if (aud && !h) { l.insertAdjacentHTML('beforeend', `<button type="button" class="auflag" title="No está en orden" data-auf="${esc(key)}">✕</button>`); }
  });
  sh.querySelectorAll('[data-auf]').forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); const l = b.closest('.pgck'); const item = [...l.querySelectorAll('.ty,.nm')].map(x => x.textContent).join(' · '); auNueva(g.id, 'ck|' + b.dataset.auf, item, volver); });
  if (!aud && !hs.length) return;
  const ancla = sh.querySelector('.pgpub'); if (!ancla) return;
  ancla.insertAdjacentHTML('afterend', `<div class="aupanel"><div class="aupanel-h"><b>Auditoría de Schoology</b>${hs.length ? `<span>${hs.filter(h => h.est === 'Pendiente').length} pendiente(s) · ${hs.filter(h => h.est === 'Corregido').length} por validar</span>` : '<span>Sin observaciones abiertas</span>'}
      ${aud ? '<button class="btn sm" id="augen">+ Observación general</button>' : ''}</div>
    ${hs.map(h => `<div class="auit" style="--c:${AU_EST[h.est]}"><div class="auit-t">${auChip(h.est)}<small>${esc(h.item)} · ${h.pri} · ${fs(h.f)}</small><b>${esc(h.nota)}</b>${h.hist.length > 1 ? `<em>${esc(h.hist[h.hist.length - 1].t)}${h.hist[h.hist.length - 1].nota ? ': ' + esc(h.hist[h.hist.length - 1].nota) : ''} · ${esc((PERS[h.hist[h.hist.length - 1].por] || {}).n || '')}</em>` : ''}</div>
      <div class="auit-b">${ges && h.est === 'Pendiente' ? `<button class="btn sm dark" data-auc="${h.id}">Ya lo corregí</button>` : ''}${aud && h.est === 'Corregido' ? `<button class="btn sm dark" data-auv="${h.id}">Validar</button><button class="btn sm" data-aur="${h.id}">Reabrir</button>` : ''}</div></div>`).join('')}</div>`);
  if (sh.querySelector('#augen')) sh.querySelector('#augen').onclick = () => auNueva(g.id, 'gen', '', volver);
  sh.querySelectorAll('[data-auc]').forEach(b => b.onclick = () => auAccion(b.dataset.auc, 'corr', volver));
  sh.querySelectorAll('[data-auv]').forEach(b => b.onclick = () => auAccion(b.dataset.auv, 'val', volver));
  sh.querySelectorAll('[data-aur]').forEach(b => b.onclick = () => auAccion(b.dataset.aur, 'reab', volver));
}
function auMontar() {
  const sh = document.getElementById('sheet'), c = AU.ctx; if (!sh || !c || sh.querySelector('[data-aumark]')) return;
  if (c.u ? !sh.querySelector('.pggr') : !sh.querySelector('.pgchk')) return;
  const g = GENS.find(x => x.id === c.id); if (!g) return;
  sh.insertAdjacentHTML('afterbegin', '<i data-aumark hidden></i>');
  const volver = c.u ? () => modDetalle(c.id, c.u) : () => genDetalle(c.id, c.foco);
  auPanel(g, volver);
  if (!c.u) return;
  const pub = sh.querySelector('.pgpub'); if (!pub) return;
  const h = auDeRef(c.id, 'pub|' + c.u);
  if (h) pub.insertAdjacentHTML('beforeend', `<span class="aunote blk">${h.est === 'Corregido' ? 'Corregido · por validar' : 'Auditoría'}: ${esc(h.nota)}</span>`);
  else if (esAuditora(S.yo) && PG.pub[`${c.id}|${c.u}`]) { pub.insertAdjacentHTML('beforeend', '<button class="btn sm aupubx" id="aupub">No está en orden</button>'); sh.querySelector('#aupub').onclick = () => auNueva(c.id, 'pub|' + c.u, `Publicación del ${c.u.replace(/^M/, 'módulo ')}`, volver); }
}
let AU_OBS = null;
function auObservar() { const sh = document.getElementById('sheet'); if (!sh || AU_OBS) return; AU_OBS = new MutationObserver(() => auMontar()); AU_OBS.observe(sh, { childList: true }); }
const _genDetalleAu0 = genDetalle;
genDetalle = function (id, foco) { auCargar(); AU.ctx = { id, foco }; _genDetalleAu0(id, foco); auObservar(); auMontar(); };
const _modDetalleAu0 = modDetalle;
modDetalle = function (id, u) { auCargar(); AU.ctx = { id, u }; _modDetalleAu0(id, u); auObservar(); auMontar(); };

// ---------- vista CRM de auditoría ----------
function renderAuditoria() {
  auCargar();
  const aud = esAuditora(S.yo), ges = esGesSch(S.yo), F = AU.f, q = (F.q || '').toLowerCase();
  const l = AU.h.filter(h => (F.est === 'abiertas' ? h.est !== 'Validado' : F.est === 'todas' ? true : h.est === F.est) && (!q || `${auEtq(h)} ${h.item} ${h.nota}`.toLowerCase().includes(q)))
    .sort((a, b) => ({ Pendiente: 0, Corregido: 1, Validado: 2 }[a.est] - { Pendiente: 0, Corregido: 1, Validado: 2 }[b.est]) || ({ Alta: 0, Media: 1, Baja: 2 }[a.pri] - { Alta: 0, Media: 1, Baja: 2 }[b.pri]) || b.f.localeCompare(a.f));
  const rv = AU.rev ? AU.h.filter(h => h.rev === AU.rev.id) : [];
  document.getElementById('main').innerHTML = `
    <div class="top"><h1>Auditoría de Schoology</h1><span class="date"><button class="pgback" id="pgbk">‹ Aperturas</button> · Revisión de lo que Gestión confirmó en plataforma</span>
      <div class="acts">${aud && AU.rev ? `<button class="btn dark" id="auend0">Terminar revisión · ${rv.length}</button>` : ''}</div></div>
    ${aud ? `<div class="aurev ${AU.rev ? 'on' : ''}">${AU.rev ? `<b>Revisión en curso</b><span>Iniciada el ${flarga(AU.rev.ini)} a las ${AU.rev.h} · ${rv.length} observación(es). Gestión recibe un correo por cada una; al terminar te llega a ti todo en un solo correo.</span>` : '<b>Sin revisión en curso</b><span>Se abre sola al registrar tu primera observación: entra a una generación en Aperturas y marca con ✕ lo que no esté en orden.</span>'}</div>` : ''}
    <section class="band pgband"><div class="kp">
      <div class="kpi"><div class="l"><span>!</span>Pendientes de corregir</div><b>${auCorregir().length}</b><em>en Schoology</em></div>
      <div class="kpi"><div class="l"><span>⟳</span>Corregidas por validar</div><b>${auValidar().length}</b><em>esperan tu revisión</em></div>
      <div class="kpi"><div class="l"><span>✓</span>Validadas</div><b>${AU.h.filter(h => h.est === 'Validado').length}</b><em>cerradas</em></div>
      <div class="kpi"><div class="l"><span>≡</span>Revisiones terminadas</div><b>${AU.revs.length}</b><em>${AU.revs.length ? `última el ${fs(AU.revs[AU.revs.length - 1].fin)}` : 'aún ninguna'}</em></div></div></section>
    <div class="pgfap pgfap2"><label><span>Buscar</span><input class="in" id="auq" placeholder="Programa, generación u observación" value="${esc(F.q)}"></label>
      <div class="pgvista">${[['abiertas', 'Abiertas'], ['Pendiente', 'Pendientes'], ['Corregido', 'Por validar'], ['Validado', 'Validadas'], ['todas', 'Todas']].map(([k, t]) => `<button class="${F.est === k ? 'on' : ''}" data-aue="${k}">${t}</button>`).join('')}</div></div>
    <section class="card pftw"><div class="tw"><table class="atab pgltab autab"><thead><tr><th>Programa</th><th>Elemento</th><th>Observación</th><th>Estatus</th><th>Fecha</th><th></th></tr></thead><tbody>
      ${l.map(h => { const g = GENS.find(x => x.id === h.gid); return `<tr data-aug="${h.gid}"><td>${g ? `<div class="pfprog">${portada(progDe(g), 'mini')}<div><span class="pgnom">${esc(g.nom)}</span><b>${esc(etiquetaGen(g))}</b></div></div>` : esc(h.gid)}</td>
        <td><b>${esc(h.item)}</b><small class="pfsm">Prioridad ${h.pri}</small></td><td>${esc(h.nota)}${h.hist.length > 1 ? `<small class="pfsm">${esc(h.hist[h.hist.length - 1].t)}${h.hist[h.hist.length - 1].nota ? ': ' + esc(h.hist[h.hist.length - 1].nota) : ''}</small>` : ''}</td>
        <td>${auChip(h.est)}</td><td><b>${fs(h.f)}</b>${h.fc ? `<small class="pfsm">Corregido ${fs(h.fc)}</small>` : ''}</td>
        <td class="auacts">${ges && h.est === 'Pendiente' ? `<button class="btn sm dark" data-auc="${h.id}">Ya lo corregí</button>` : ''}${aud && h.est === 'Corregido' ? `<button class="btn sm dark" data-auv="${h.id}">Validar</button><button class="btn sm" data-aur="${h.id}">Reabrir</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6"><p class="sub">No hay observaciones con este filtro.</p></td></tr>'}
    </tbody></table></div></section>`;
  const g = id => document.getElementById(id);
  g('pgbk').onclick = () => { PG.view = 'ape'; render(); };
  if (g('auend0')) g('auend0').onclick = auTerminar;
  g('auq').oninput = e => { F.q = e.target.value; const p = e.target.selectionStart; render(); const n = g('auq'); n.focus(); n.setSelectionRange(p, p); };
  document.querySelectorAll('[data-aue]').forEach(b => b.onclick = () => { F.est = b.dataset.aue; render(); });
  document.querySelectorAll('[data-auc]').forEach(b => b.onclick = e => { e.stopPropagation(); auAccion(b.dataset.auc, 'corr'); });
  document.querySelectorAll('[data-auv]').forEach(b => b.onclick = e => { e.stopPropagation(); auAccion(b.dataset.auv, 'val'); });
  document.querySelectorAll('[data-aur]').forEach(b => b.onclick = e => { e.stopPropagation(); auAccion(b.dataset.aur, 'reab'); });
  document.querySelectorAll('[data-aug]').forEach(r => r.onclick = () => genDetalle(r.dataset.aug));
}
const _renderProgAu0 = renderProg;
renderProg = function () {
  auCargar();
  if (PG.view === 'aud') { cargarProgramas(); return renderAuditoria(); }
  _renderProgAu0();
  if (!['ape', 'apem', 'apeg'].includes(PG.view) || !(esAuditora(S.yo) || esGesSch(S.yo) || PERS[S.yo].admin)) return;
  const acts = document.querySelector('#main .top .acts'); if (!acts) return;
  const n = esAuditora(S.yo) ? auValidar().length : auCorregir().length;
  acts.insertAdjacentHTML('afterbegin', `<button class="btn" id="auver">Auditoría${n ? ` <b class="aucnt">${n}</b>` : ''}</button>${esAuditora(S.yo) && AU.rev ? '<button class="btn" id="auend1">Terminar revisión</button>' : ''}`);
  document.getElementById('auver').onclick = () => { PG.view = 'aud'; render(); };
  if (document.getElementById('auend1')) document.getElementById('auend1').onclick = auTerminar;
};
// Campana: Gestión ve lo que tiene que corregir; la maestra, lo que debe validar
const _pendAu0 = pendientesDe;
pendientesDe = function (k) {
  const out = _pendAu0(k); auCargar();
  const ir = h => () => { S.view = 'prog'; render(); genDetalle(h.gid); };
  if (esGesSch(k)) auCorregir().forEach(h => out.push({ view: 'prog', tipo: 'aud', txt: `Corregir en Schoology: ${h.item}`, det: `${auEtq(h)} · ${h.nota}`, go: ir(h), urg: h.pri === 'Alta' }));
  if (esAuditora(k)) auValidar().forEach(h => out.push({ view: 'prog', tipo: 'audv', txt: `Validar corrección: ${h.item}`, det: `${auEtq(h)} · ${h.nota}`, go: ir(h), urg: false }));
  return out;
};
if (typeof NICO !== 'undefined') Object.assign(NICO, { aud: ['✕', '#D6453D'], audv: ['✓', '#D99A12'] });

/* ===== v1.8.4 · Auditoría de Schoology · guardado en Supabase (tabla prg_auditoria); los avisos los envía la base ===== */
const AU_SNAP = {};
const auFilas = () => {
  const r = {};
  AU.h.forEach(h => { r[h.id] = { gen_id: h.gid, tipo: 'h', estado: h.est, data: h }; });
  [...AU.revs, ...(AU.rev ? [AU.rev] : [])].forEach(v => { r[v.id] = { gen_id: null, tipo: 'rev', estado: v.fin ? 'Terminada' : 'En curso', data: v }; });
  return r;
};
async function auCargarDB() {
  let rows = [];
  try { rows = await q(SB.from('prg_auditoria').select('id, tipo, estado, data')); } catch (e) { console.warn('Auditoría: falta la tabla de la versión 1.8.4', e); return; }
  AU.h.length = 0; AU.revs.length = 0; AU.rev = null; vaciar(AU_SNAP);
  rows.forEach(r => {
    const d = r.data || {};
    if (r.tipo === 'h') AU.h.push({ ...d, est: r.estado || d.est });
    else if (d.fin) AU.revs.push(d); else AU.rev = d;
  });
  AU.revs.sort((a, b) => (a.fin || '').localeCompare(b.fin || ''));
  Object.entries(auFilas()).forEach(([k, v]) => { AU_SNAP[k] = JSON.stringify(v); });
}
auCargar = function () { AU_CARGADO = true; };
const _cargarAu0 = cargar;
cargar = async function () { await _cargarAu0(); await auCargarDB(); };
auGuardar = function () {
  const r = auFilas(), cambia = Object.entries(r).filter(([k, v]) => JSON.stringify(v) !== AU_SNAP[k]);
  if (!cambia.length) return;
  cambia.forEach(([k, v]) => { AU_SNAP[k] = JSON.stringify(v); });
  q(SB.from('prg_auditoria').upsert(cambia.map(([id, v]) => ({ id, ...v, updated_by: S.yo, updated_at: new Date().toISOString() }))))
    .catch(e => { console.error(e); toast('No se pudo guardar la auditoría: ' + (e.message || 'revisa tu conexión')); recargar(); });
};

revGuardarUbi = a => guardar(() => q(SB.from('actividades').update({ ubicacion: a.ubi }).eq('id', a.id)));
iniciar();
})();
