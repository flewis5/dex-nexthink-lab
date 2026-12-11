// ---- simview.js ----
// The DEX simulator: a fleet of 200 devices, the score by node, and a remediation playbook.
function weekChart(r, base) {
  const W = 600, H = 190, L = 34, R = 12, T = 12, B = 28; const x = i => L + i * (W - L - R) / (WEEKS - 1); const xl = i => i === 0 ? L : i === WEEKS - 1 ? W - R : x(i); const y = v => T + (100 - v) * (H - T - B) / 100;
  const line = arr => arr.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const bands = [[0, 30, 'frus'], [30, 70, 'avg'], [70, 100, 'good']].map(([a, b, c]) => `<rect class="wb ${c}" x="${L}" y="${y(b)}" width="${W - L - R}" height="${y(a) - y(b)}"/>`).join('');
  const ticks = [0, 30, 70, 100].map(v => `<text class="wt" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const xt = Array.from({ length: WEEKS }, (z, i) => `<text class="wt" x="${xl(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === WEEKS - 1 ? 'end' : 'middle'}">${i ? 'Week ' + i : 'Today'}</text>`).join('');
  const dex = r.week.map(w => w.dex); const b = base.week.map(w => w.dex);
  return `<svg class="wkchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="DEX score by week: today ${dex[0]}, week 6 ${dex[WEEKS - 1]}">${bands}${ticks}${xt}
    <line class="winc" x1="${x(3)}" y1="${T}" x2="${x(3)}" y2="${H - B}"/><text class="wt" x="${x(3) + 4}" y="${T + 12}">Patch Tuesday</text>
    <path class="wbase" d="${line(b)}"/><path class="wline" d="${line(dex)}"/>${dex.map((v, i) => `<circle class="wdot" cx="${x(i)}" cy="${y(v)}" r="3.5"/>`).join('')}</svg>`;
}
function simPack(r, C, fmt) {
  const P = r.P; const on = ACTIONS.filter(a => P[a.k] !== 'off');
  const optT = a => (a.opts.find(o => o[0] === P[a.k]) || [])[1];
  if (fmt === 'nql') return on.filter(a => a.nql).map(a => '/* ' + loc(a.t) + ': ' + optT(a) + ' */\n' + a.nql).join('\n\n') || '/* Turn on some actions to see their target queries. */';
  if (fmt === 'ra') return on.map(a => [loc(a.t) + ': ' + optT(a), a.ra ? '  Remote action: ' + a.ra : '', a.camp ? '  Campaign: ' + loc(a.camp) : '', '  Where: ' + loc(a.where)].filter(Boolean).join('\n')).join('\n\n') || 'Turn on some actions to see what to configure.';
  const L = ['# DEX improvement plan (' + C.label + ')', '', 'Simulated fleet: ' + META.devices + ' devices. DEX score today ' + r.before.dex + ' (' + BAND_T[band(r.before.dex)] + '), forecast after six weeks ' + r.after.dex + ' (' + BAND_T[band(r.after.dex)] + ').', 'Technology ' + r.after.tech + ', sentiment ' + (r.measured ? r.after.sent : 'not measured') + '. Tickets a month ' + r.ticketsBefore + ' to ' + r.ticketsAfter + '; about ' + r.hoursSaved + ' working hours a month back.', ''];
  L.push('## Actions', '');
  on.forEach((a, i) => { L.push('### ' + (i + 1) + '. ' + loc(a.t) + ': ' + optT(a), '', loc((a.opts.find(o => o[0] === P[a.k]) || [])[2] || ''), '', '- Target: ' + loc(a.tgt) + (r.fixed[a.k] ? ' (' + r.fixed[a.k] + ' devices reached by week 6)' : '')); if (a.ra) L.push('- Remote action: ' + a.ra); if (a.camp) L.push('- Campaign: ' + loc(a.camp)); L.push('- Where: ' + loc(a.where)); if (a.nql) L.push('', '```', a.nql, '```'); L.push(''); });
  if (!on.length) L.push('No actions chosen yet.', '');
  L.push('## Rollout rules', '', '- Test every remote action on a pilot group first, then roll out in rings.', '- Ask before anything that interrupts people (restarts, closing apps, upgrades).', '- Sign scripts and keep the default execution policy.', '- Measure the node score impact before and after each change.', '');
  L.push('## What people will feel', ''); if (r.fr.length) r.fr.forEach(f => L.push('- ' + f.t + ' (severity ' + f.sev + ')')); else L.push('- Nothing disruptive: every change asks or happens quietly.'); L.push('');
  L.push('## Score impact by node (points lost on average)', '', '| Node | Now | Week 6 |', '|---|---|---|'); NODES.forEach(n => L.push('| ' + n.t + ' | ' + r.before.imp[n.k] + ' | ' + r.after.imp[n.k] + ' |'));
  if (r.cost) { L.push('', '## One-off spend', ''); r.costs.forEach(([k, v]) => L.push('- ' + loc(ACTION(k).t) + ': ' + C.sym + v.toLocaleString('en-GB') + ' (example prices)')); }
  return L.join('\n');
}
function deviceModal(i) {
  const C = CTRY(); const r = simCached(S.sim.p, C); const a = r.before.rows[i], b = r.after.rows[i]; const d = a.d;
  modal(`<h2>${esc(d.name)}</h2><p class="muted">${esc(d.user)}, ${esc(d.dept)}, ${esc(siteName(d, C))}. ${esc(MODEL(d.m).maker + ' ' + MODEL(d.m).name)}, ${d.ram} GB, ${d.platform === 'Windows' ? (d.win10 ? 'Windows 10' : 'Windows 11') : 'macOS'}.</p>
    <div class="kpis">${gauge(a.dex, 'Today')}${gauge(b.dex, 'Week 6')}</div>
    <div class="scroll"><table><thead><tr><th>Node</th><th class="n">Today</th><th class="n">Week 6</th><th class="n">Points lost</th></tr></thead><tbody>${NODES.map(n => { const x = n.get(a.m), y = n.get(b.m); return `<tr><td>${esc(n.t)}<small>${esc(n.unit)}</small></td><td class="n">${x == null ? '-' : x}</td><td class="n">${y == null ? '-' : y}</td><td class="n">${a.pen[n.k].toFixed(1)} → ${b.pen[n.k].toFixed(1)}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="muted">This is Device View in miniature: one person, their device and what changed.</p><div class="row"><button class="b" data-a="closeModal">Close</button></div>`);
}
VIEWS.sim = () => {
  const C = CTRY(); const P = S.sim.p; const r = simCached(P, C); const base = simCached({}, C);
  const worst = r.before.rows.slice().sort((a, b) => a.dex - b.dex).slice(0, 10);
  const imp = NODES.map(n => ({ n, b: r.before.imp[n.k], a: r.after.imp[n.k] })).sort((x, y) => y.b - x.b); const maxI = Math.max(1, ...imp.map(x => x.b));
  const nodeAct = { boot_speed: 'hw', logon_speed: 'startup', software_reliability: 'teams', system_crash: 'driver', device_performance: 'defender', memory_usage: 'restart', disk_queue_length: 'disk', wifi_signal_strength: 'wifi', collaboration: 'wifi' };
  const nodeNql = { boot_speed: 'device_performance.boots during past 7d\n| where duration > 60s\n| list device.name, duration', logon_speed: NQL_TASKS.find(t => t.id === 'b2').ref, software_reliability: NQL_TASKS.find(t => t.id === 'b3').ref, system_crash: NQL_TASKS.find(t => t.id === 'b4').ref, device_performance: 'device_performance.events during past 7d\n| where cpu.duration_with_high_usage > 60min\n| list device.name, cpu.duration_with_high_usage', memory_usage: NQL_TASKS.find(t => t.id === 'a5').ref, disk_queue_length: NQL_TASKS.find(t => t.id === 'b1').ref, wifi_signal_strength: NQL_TASKS.find(t => t.id === 'b5').ref, collaboration: NQL_TASKS.find(t => t.id === 'd4').ref };
  const card = a => { const o = P[a.k]; const opt = a.opts.find(x => x[0] === o) || a.opts[0]; const n = targetCount(a, C); const fr = a.friction[o] || []; const cost = r.costs.find(c => c[0] === a.k);
    return `<div class="acard ${o !== 'off' ? 'on' : ''}" id="act-${a.k}"><div class="ahead"><b>${esc(loc(a.t))}</b><span class="muted">${n} device${n === 1 ? '' : 's'}${r.fixed[a.k] ? ', ' + r.fixed[a.k] + ' reached by week 6' : ''}</span></div>
      <div class="seg wrap">${a.opts.map(x => `<button class="${o === x[0] ? 'on' : ''}" data-a="simSet" data-k="${a.k}" data-v="${x[0]}" aria-pressed="${o === x[0]}">${esc(x[1])}</button>`).join('')}</div>
      ${opt[2] ? `<p class="small">${esc(loc(opt[2]))}</p>` : ''}${fr.map(f => `<p class="small warnt">${icon('alert')} ${esc(f[0])}</p>`).join('')}${cost ? `<p class="small">One-off cost: <b>${fmtMoney(cost[1])}</b> (example prices)</p>` : ''}
      <div class="row" style="gap:6px"><button class="linkb" data-a="simWhy" data-k="${a.k}">${S.sim.why[a.k] ? 'Hide why' : 'Why it matters'}</button>${a.nql ? `<button class="linkb" data-a="nqlLoad" data-q="${esc(a.nql)}">Find the targets in NQL</button>` : ''}</div>
      ${S.sim.why[a.k] ? `<p class="why">${esc(loc(a.why))} <b>Configured in:</b> ${esc(loc(a.where))}.</p>` : ''}</div>`; };
  S.done.sim = S.done.sim || ACTIONS.some(a => P[a.k] !== 'off');
  return `<div class="page">${missionBar()}
    <div class="bhead"><div><h1>DEX simulator</h1><p class="sub">A fleet of ${META.devices} devices in ${esc(C.where)}, ${esc(C.city2)} and people's homes. Pick fixes from the playbook and watch the DEX score over six weeks, along with what each fix costs people and money.</p></div><span class="pill info">Lab model: simplified from Nexthink's approach</span></div>
    <div class="seg wrap" role="group" aria-label="Playbook presets">${Object.entries(PLAY_PRESETS).map(([k, p]) => `<button class="${S.sim.preset === k ? 'on' : ''}" data-a="simPreset" data-p="${k}" title="${esc(p.s)}">${esc(p.t)}</button>`).join('')}</div>
    <div class="lmini show" style="margin-top:12px"><span>DEX <b>${r.before.dex}</b> → <b>${r.after.dex}</b> ${bandPill(r.after.dex)}</span><span>Friction <b>${r.fsum}</b></span><span>Spend <b>${fmtMoney(r.cost)}</b></span><span>Tickets a month <b>${r.ticketsBefore} → ${r.ticketsAfter}</b></span><button class="b sm" data-a="simJump">Playbook</button></div>
    <section class="block two" style="margin-top:14px;align-items:start">
      <div class="panel"><h2>The score</h2><div class="kpis">${gauge(r.before.dex, 'Today', 'Technology only')}${gauge(r.after.dex, 'Week 6', r.measured ? 'Technology ' + r.after.tech + ', sentiment ' + r.after.sent : 'Technology only: no survey')}</div>
        ${weekChart(r, base)}<p class="small muted">Solid line: your playbook. Dashed line: doing nothing. Bands: Frustrating 0 to 30, Average 31 to 70, Good 71 to 100, as in Nexthink. ${r.incidentDip ? 'The Patch Tuesday crash in week 3 cost ' + r.incidentDip + ' points.' : 'The Patch Tuesday crash in week 3 was caught early.'}</p></div>
      <div class="panel"><h2>Where the points go</h2><p class="sub">Score impact: the average points each node takes off the score. Fix the biggest first.</p>
        <div class="impl">${imp.map(x => `<div class="imp"><span>${esc(x.n.t)}<small>${esc(x.n.unit)}</small></span><div class="ibar"><i class="ib" style="width:${(100 * x.b / maxI).toFixed(0)}%"></i><i class="ia" style="width:${(100 * x.a / maxI).toFixed(0)}%"></i></div><b>${x.b} → ${x.a}</b><div class="row" style="gap:6px"><button class="linkb" data-a="nqlLoad" data-q="${esc(nodeNql[x.n.k])}">Find in NQL</button><button class="linkb" data-a="simGo" data-k="${nodeAct[x.n.k]}">Fix</button></div></div>`).join('')}</div>
        <p class="small muted">Grey: today. Colour: week 6 with your playbook.</p></div>
    </section>
    <section class="block" id="playbook"><h2>The remediation playbook</h2><p class="sub">Each card is a fix you could make with Nexthink, Intune or a project. Options run from gentle to forceful: the forceful ones work faster and cost goodwill.</p>
      ${ACT_CATS.map(([c, t]) => `<h3 class="acat">${esc(t)}</h3><div class="agrid">${ACTIONS.filter(a => a.cat === c).map(card).join('')}</div>`).join('')}</section>
    <section class="block two">
      <div class="panel"><h2>What people will feel</h2>${r.fr.length ? `<ul class="checks">${r.fr.map(f => `<li class="${f.sev >= 3 ? '' : 'warn'}"><b>${esc(f.t)}</b> (severity ${f.sev})</li>`).join('')}</ul><p class="small muted">Each friction point costs goodwill: sentiment drops, and calls come in. Ask first, roll out in rings, and tell people what changed.</p>` : '<div class="status ok">Nothing disruptive. Every change asks first or happens quietly.</div>'}
        <h3>Results after six weeks</h3><div class="kv"><span>DEX score</span><b>${r.before.dex} → ${r.after.dex}</b><span>Tickets a month</span><b>${r.ticketsBefore} → ${r.ticketsAfter}</b><span>Working hours back a month</span><b>${r.hoursSaved}</b><span>Windows 10 devices left</span><b>${r.w10left}</b><span>One-off spend</span><b>${fmtMoney(r.cost)}</b></div>
        <div class="row" style="margin-top:10px"><button class="b" data-a="tab" data-t="value">${icon('value')} Turn this into money</button></div></div>
      <div class="panel"><h2>The ten lowest scores today</h2><div class="scroll"><table><thead><tr><th>Device</th><th>Person</th><th class="n">Today</th><th class="n">Week 6</th></tr></thead><tbody>${worst.map(w => { const aft = r.after.rows[w.d.i]; return `<tr><td><button class="linkb" data-a="simDev" data-i="${w.d.i}">${esc(w.d.name)}</button><small>${esc(MODEL(w.d.m).name)}</small></td><td>${esc(w.d.user)}<small>${esc(w.d.dept)}</small></td><td class="n">${w.dex}</td><td class="n">${aft.dex}</td></tr>`; }).join('')}</tbody></table></div></div>
    </section>
    <section class="block panel"><div class="bhead"><h2>Your plan, ready to use</h2><div class="seg">${[['md', 'Plan (Markdown)'], ['nql', 'Target queries'], ['ra', 'What to configure']].map(([k, l]) => `<button class="${S.sim.out === k ? 'on' : ''}" data-a="simOut" data-v="${k}">${l}</button>`).join('')}</div></div>
      ${codeBox(S.sim.out === 'md' ? 'dex-improvement-plan.md' : S.sim.out === 'nql' ? 'target-queries.nql' : 'configuration.txt', simPack(r, C, S.sim.out), S.sim.out === 'md' ? 'dex-improvement-plan.md' : S.sim.out === 'nql' ? 'target-queries.txt' : 'configuration.txt')}</section>
  </div>`;
};
Object.assign(ACT, {
  simSet: el => { S.sim.p[el.dataset.k] = el.dataset.v; S.sim.preset = 'custom'; S.done.sim = true; render(); },
  simPreset: el => { S.sim.p = presetPlay(el.dataset.p); S.sim.preset = el.dataset.p; S.done.sim = true; render(); toast(PLAY_PRESETS[el.dataset.p].t + ': ' + PLAY_PRESETS[el.dataset.p].s); },
  simWhy: el => { S.sim.why[el.dataset.k] = !S.sim.why[el.dataset.k]; render(); },
  simOut: el => { S.sim.out = el.dataset.v; render(); },
  simJump: () => { const x = $('#playbook'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  simGo: el => { const x = $('#act-' + el.dataset.k); if (x) { x.scrollIntoView({ behavior: 'smooth', block: 'center' }); x.classList.add('flash'); setTimeout(() => x.classList.remove('flash'), 1400); } },
  simDev: el => deviceModal(+el.dataset.i),
  nqlLoad: el => { S.nql.mode = 'free'; S.nql.free = el.dataset.q; S.nql.res = null; go('nql'); setTimeout(() => ACT.nqlRunFree && ACT.nqlRunFree(), 0); }
});
