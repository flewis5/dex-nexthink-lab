// ---- nqlview.js ----
// The NQL lab: guided tasks checked against the simulated fleet, and a free query console. Shared input handlers live at the end of this file.
const NQL_CHEAT = [
  ['Pick a table and time', 'execution.crashes during past 7d'],
  ['Filter rows', '| where binary.name == "outlook.exe"'],
  ['Choose columns', '| list device.name, number_of_crashes'],
  ['Totals per group', '| summarize crashes = number_of_crashes.sum() by device.name'],
  ['Order and trim', '| sort crashes desc\n| limit 10'],
  ['Join events to devices', 'devices\n| with device_performance.events during past 7d\n| compute free = system_drive_free_space.avg()'],
  ['Count matching rows', '| summarize poor = countif(call.quality == poor)']
];
function nqlResultHtml(q) {
  const C = CTRY(); let r;
  try { r = nqlRun(q, C); } catch (e) { return { html: `<div class="status bad">${esc(e.message || String(e))}</div>`, r: null }; }
  const rows = r.rows.slice(0, 50);
  return { r, html: `<p class="small muted">${r.count} row${r.count === 1 ? '' : 's'}${r.count > 50 ? ', first 50 shown' : ''}.</p><div class="scroll"><table class="nqlt"><thead><tr>${r.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((v, i) => `<td>${esc(nqlFmt(r.cols[i], v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` };
}
VIEWS.nql = () => {
  const C = CTRY(); const N = S.nql; const t = NQL_TASKS.find(x => x.id === N.task) || NQL_TASKS[0]; const tr = NQL_TRACKS.find(x => x.tasks.includes(t));
  const tbl = N.tbl && NQL_TABLES[N.tbl] ? N.tbl : 'devices'; const fields = nqlFields(tbl, C);
  let main;
  if (N.mode === 'free') {
    const res = N.freeRan ? nqlResultHtml(N.free) : null;
    main = `<div class="panel"><h2>Free query</h2><p class="sub">Write any query against the lab fleet. Press Run, or Ctrl and Enter.</p>
      <textarea id="nqlFree" class="nqlin" rows="7" spellcheck="false" autocapitalize="off" aria-label="NQL query">${esc(N.free)}</textarea>
      <div class="row" style="margin-top:8px"><button class="b primary" data-a="nqlRunFree">${icon('play')} Run</button><button class="b ghost" data-a="nqlClear">Clear</button></div>
      <h3>Examples</h3><div class="row wrap">${NQL_TASKS.slice(0, 12).map(x => `<button class="b sm" data-a="nqlEx" data-q="${esc(x.ref)}">${esc(x.t)}</button>`).join('')}</div>
      ${res ? `<h3>Result</h3>${res.html}` : ''}</div>`;
  } else {
    const q = N.q[t.id] != null ? N.q[t.id] : ''; const ran = N.ran && N.ran[t.id]; const res = ran ? nqlResultHtml(q) : null; let ok = false;
    if (res && res.r) { try { ok = nqlMatch(res.r, nqlRun(t.ref, C), t.mode); } catch (e) { ok = false; } }
    main = `<div class="panel"><div class="bhead"><div><small class="muted">${esc(tr.t)}</small><h2 style="margin-top:2px">${esc(t.t)}</h2></div>${N.done[t.id] ? '<span class="pill ok">Done</span>' : ''}</div>
      <p class="lede" style="font-size:16px">${esc(t.ask)}</p>
      <textarea id="nqlIn" class="nqlin" rows="6" spellcheck="false" autocapitalize="off" aria-label="Your NQL query" placeholder="Start with a table, for example: devices during past 7d">${esc(q)}</textarea>
      <div class="row" style="margin-top:8px"><button class="b primary" data-a="nqlRun">${icon('play')} Run and check</button><button class="b sm" data-a="nqlHint">${N.hint[t.id] ? 'Hide the hint' : 'Show a hint'}</button><button class="b sm ghost" data-a="nqlShow">Show an answer</button><button class="b sm ghost" data-a="nqlNext">Next task</button></div>
      ${N.hint[t.id] ? `<p class="why"><b>Hint.</b> ${esc(t.hint)}</p>` : ''}
      ${res ? (res.r ? `<div class="status ${ok ? 'ok' : 'warn'}" style="margin-top:10px">${ok ? '<b>Correct.</b> ' + esc(t.learn) : 'The query ran, but the result does not match what the task asks for yet. Check the filter, the grouping and the field names.'}</div>` : '') + `<h3>Result</h3>${res.html}` : ''}</div>`;
  }
  return `<div class="page">${missionBar()}
    <div class="bhead"><div><h1>NQL lab</h1><p class="sub">Nexthink Query Language, run against the simulated fleet. Table and field names follow Nexthink's data model, so what you learn here carries over to Investigations, dashboards, monitors and remote action targeting.</p></div><span class="pill ${Object.keys(N.done).length === NQL_TASKS.length ? 'ok' : 'info'}">${NQL_TASKS.filter(x => N.done[x.id]).length} of ${NQL_TASKS.length} tasks done</span></div>
    <div class="seg" role="group" aria-label="Mode"><button class="${N.mode !== 'free' ? 'on' : ''}" data-a="nqlMode" data-v="task">Guided tasks</button><button class="${N.mode === 'free' ? 'on' : ''}" data-a="nqlMode" data-v="free">Free query</button></div>
    <div class="nqlgrid" style="margin-top:12px">
      <nav class="panel nqltracks" aria-label="Tasks">${NQL_TRACKS.map(x => `<h3>${esc(x.t)}${trackDone(x) ? ' ✓' : ''}</h3>${x.tasks.map(k => `<button class="${N.mode !== 'free' && k.id === t.id ? 'on' : ''} ${N.done[k.id] ? 'done' : ''}" data-a="nqlTask" data-k="${k.id}">${N.done[k.id] ? '✓ ' : ''}${esc(k.t)}</button>`).join('')}`).join('')}</nav>
      <div>${main}</div>
      <aside class="panel nqlref"><h3>Tables and fields</h3><select id="nqlTbl" aria-label="Table">${Object.entries(NQL_TABLES).map(([k, l]) => `<option value="${k}" ${k === tbl ? 'selected' : ''}>${k}</option>`).join('')}</select><p class="small muted">${esc(NQL_TABLES[tbl])}</p>
        <ul class="flist">${fields.map(f => `<li><code>${esc(f)}</code></li>`).join('')}</ul>
        <h3>Cheat sheet</h3>${NQL_CHEAT.map(c => `<p class="small"><b>${esc(c[0])}</b></p><pre class="mini">${esc(c[1])}</pre>`).join('')}
        <p class="small muted">Units work in comparisons: 8GB, 2000MB, 60s, 2min. Text goes in double quotes. The lab's data is a seven-day summary, so time buckets such as by 1d are not available here.</p></aside>
    </div>
  </div>`;
};
Object.assign(ACT, {
  nqlMode: el => { S.nql.mode = el.dataset.v; render(); },
  nqlTask: el => { S.nql.task = el.dataset.k; S.nql.mode = 'task'; render(); },
  nqlRun: () => { const t = NQL_TASKS.find(x => x.id === S.nql.task); const el = $('#nqlIn'); if (el) S.nql.q[t.id] = el.value; S.nql.ran = S.nql.ran || {}; S.nql.ran[t.id] = true;
    try { if (nqlMatch(nqlRun(S.nql.q[t.id], CTRY()), nqlRun(t.ref, CTRY()), t.mode)) { if (!S.nql.done[t.id]) toast('Correct: ' + t.t); S.nql.done[t.id] = true; S.nql.fresh = S.nql.fresh || {}; S.nql.fresh[t.id] = true; } } catch (e) { }
    render(); },
  nqlHint: () => { const k = S.nql.task; S.nql.hint[k] = !S.nql.hint[k]; render(); },
  nqlShow: () => { const t = NQL_TASKS.find(x => x.id === S.nql.task); S.nql.q[t.id] = t.ref; S.nql.ran = S.nql.ran || {}; delete S.nql.ran[t.id]; render(); toast('An answer is in the box. Press Run and check to see it work.'); },
  nqlNext: () => { const i = NQL_TASKS.findIndex(x => x.id === S.nql.task); S.nql.task = NQL_TASKS[(i + 1) % NQL_TASKS.length].id; render(); },
  nqlRunFree: () => { const el = $('#nqlFree'); if (el) S.nql.free = el.value; S.nql.freeRan = true; render(); },
  nqlClear: () => { S.nql.free = ''; S.nql.freeRan = false; render(); },
  nqlEx: el => { S.nql.free = el.dataset.q; S.nql.freeRan = true; render(); }
});

// ---------- Shared input handlers (console forms, NQL boxes, basics widgets) ----------
function simChange(el) {
  if (el.dataset.cf) { const p = S.con.p; const f = cForm(p); f[el.dataset.cf] = el.type === 'checkbox' ? el.checked : el.hasAttribute('data-num') ? (parseFloat(el.value) || 0) : el.value; if (textLike(el)) softRender(); else render(); return; }
  if (el.dataset.cfm) { const f = cForm(S.con.p); const arr = f[el.dataset.cfm]; const i = arr.indexOf(el.value); if (el.checked && i < 0) arr.push(el.value); if (!el.checked && i >= 0) arr.splice(i, 1); render(); return; }
  if (el.id === 'nqlTbl') { S.nql.tbl = el.value; render(); return; }
  if (el.dataset.bx) { S.bx[el.dataset.bx] = el.type === 'checkbox' ? el.checked : el.type === 'range' || el.hasAttribute('data-num') ? +el.value : el.value; render(); }
}
function simInput(el) {
  if (el.dataset.cf && textLike(el)) { const f = cForm(S.con.p); f[el.dataset.cf] = el.hasAttribute('data-num') ? (parseFloat(el.value) || 0) : el.value; }
  if (el.id === 'nqlIn') { S.nql.q[S.nql.task] = el.value; save(); }
  if (el.id === 'nqlFree') { S.nql.free = el.value; save(); }
  if (el.dataset.bx && el.type === 'range') { const v = $('#' + el.id + 'V'); if (v) v.textContent = el.value; }
}
function simKey(e) {
  const el = e.target; if (!el) return;
  if ((el.id === 'nqlIn' || el.id === 'nqlFree') && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (el.id === 'nqlIn') ACT.nqlRun(); else ACT.nqlRunFree(); }
}
