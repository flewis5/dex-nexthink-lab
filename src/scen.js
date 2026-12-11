// ---- scen.js ----
// Business scenarios: pick first use cases with ten questions, and read best-case plans for ten kinds of business.
const UC_WHY = {
  desk: 'Fix common issues before people call, and give the service desk device context: remote actions, self-help, workflows.',
  perf: 'Find what slows devices down and fix it, then spend refresh money where the data says it helps.',
  collab: 'See call quality by person, network and site, and fix the causes.',
  apps: 'Measure web and desktop business apps as people actually experience them.',
  change: 'Measure every change in a pilot ring before the next ring, and catch problems within hours.',
  sec: 'Evidence on patching, encryption and agent health across every device.',
  vdi: 'See inside virtual desktop sessions: logon, lag, host and network.',
  adopt: 'Help people use new software with in-app guides, and measure adoption.',
  voice: 'Ask people how IT feels, tell them what changed, and put sentiment into the DEX score.'
};
VIEWS.scen = () => {
  const a = S.sc.a; const e = scenEval(a); const ind = INDUSTRIES.find(x => x.k === S.sc.ind); const max = Math.max(1, ...Object.values(e.sc)); S.done.scen = S.done.scen || e.n >= 6 || !!ind;
  return `<div class="page">${missionBar()}
    <div class="bhead"><div><h1>Business scenarios</h1><p class="sub">Where Nexthink earns its place, and where to start. Answer ten questions for a client, or open one of ten kinds of business to see a best-case plan.</p></div><span class="pill info">${e.n} of ${SC_Q.length} answered</span></div>
    <section class="block two">
      <div class="panel"><h2>Pick the first use cases</h2>
        ${SC_Q.map(q => `<fieldset class="chq"><legend>${esc(q.q)}</legend><div class="seg wrap">${q.o.map((o, i) => `<button class="${a[q.k] === i ? 'on' : ''}" data-a="scAns" data-k="${q.k}" data-i="${i}" aria-pressed="${a[q.k] === i}">${esc(o[0])}</button>`).join('')}</div></fieldset>`).join('')}
        <div class="row" style="margin-top:10px"><button class="b ghost" data-a="scReset">Clear answers</button></div></div>
      <div class="panel chres"><h2>Where to start</h2>${e.n ? `<ol class="ucl">${e.top3.map((k, i) => `<li><b>${i + 1}. ${esc(UC_NAME(k))}</b><p class="small">${esc(UC_WHY[k])}</p><p class="small muted">Modules: ${esc((UC.find(u => u[0] === k) || [])[2])}</p></li>`).join('')}</ol>
        <h3>All scores</h3><div class="impl">${e.order.map(k => `<div class="imp"><span>${esc(UC_NAME(k))}</span><div class="ibar"><i class="ia" style="width:${(100 * e.sc[k] / max).toFixed(0)}%"></i></div><b>${e.sc[k]}</b></div>`).join('')}</div>
        <p class="small muted" style="margin-top:12px">A way to structure the first conversation, not a final answer. Start with one or two use cases, prove them, then add more.</p>` : '<p class="muted">Answer a few questions to see where to start.</p>'}</div>
    </section>
    <section class="block"><h2>Best-case plans by type of business</h2><p class="sub">Open a card for the context, the pains, a phased plan, quick wins, measures and what to watch out for. "Load into the picker" fills in the questions for that business.</p>
      <div class="cards">${INDUSTRIES.map(x => `<button class="card scard ${S.sc.ind === x.k ? 'on' : ''}" data-a="scInd" data-k="${x.k}"><small class="muted">${esc(loc(x.size))}</small><h3>${esc(x.t)}</h3><p>${esc(loc(x.ctx)).split('. ')[0]}.</p></button>`).join('')}</div>
      ${ind ? `<div class="panel" id="indp" style="margin-top:14px"><div class="bhead"><div><small class="muted">${esc(loc(ind.size))}</small><h2 style="margin-top:2px">${esc(ind.t)}</h2></div><div class="row"><button class="b" data-a="scLoad" data-k="${ind.k}">Load into the picker</button><button class="b ghost" data-a="scInd" data-k="">Close</button></div></div>
        <p class="lede" style="font-size:16px">${esc(loc(ind.ctx))}</p>
        <div class="two"><div><h3>The pains</h3><ul class="notes">${ind.pains.map(p => `<li>${esc(p)}</li>`).join('')}</ul><h3>Quick wins</h3><ul class="notes">${ind.quick.map(p => `<li>${esc(p)}</li>`).join('')}</ul><h3>How to measure it</h3><ul class="notes">${ind.kpis.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>
          <div><h3>The best-case plan</h3><ol class="notes">${ind.plan.map(p => `<li>${esc(loc(p))}</li>`).join('')}</ol><h3>Modules</h3><p>${ind.mods.map(esc).join(', ')}</p><h3>Watch out for</h3><ul class="notes">${ind.watch.map(p => `<li>${esc(loc(p))}</li>`).join('')}</ul></div></div></div>` : ''}
    </section>
    <section class="block panel"><h2>Is Nexthink the right size?</h2><p class="sub">An honest view for consultancies and MSPs.</p>
      <div class="scroll"><table><thead><tr><th>Client size</th><th>A sensible approach</th><th>Why</th></tr></thead><tbody>
        <tr><td><b>10 to 50 staff</b></td><td>Intune with Endpoint analytics, an RMM tool for monitoring and scripted fixes, and a short survey now and then</td><td>Enterprise DEX platforms are priced and staffed for larger estates. Endpoint analytics already scores startup and app reliability.</td></tr>
        <tr><td><b>Hundreds of staff</b></td><td>Consider Nexthink through a partner, starting with one or two use cases</td><td>Enough devices for patterns to show and for fixes at scale to pay back.</td></tr>
        <tr><td><b>Thousands of staff</b></td><td>A full DEX programme: Collector everywhere, the DEX score, remote actions, campaigns, workflows, alerts</td><td>Small percentage gains add up to large numbers of hours and tickets.</td></tr>
      </tbody></table></div><p class="small muted">Check minimum quantities and partner terms with Nexthink: they change and depend on the deal.</p></section>
  </div>`;
};
Object.assign(ACT, {
  scAns: el => { const k = el.dataset.k, i = +el.dataset.i; if (S.sc.a[k] === i) delete S.sc.a[k]; else S.sc.a[k] = i; render(); },
  scReset: () => { S.sc.a = {}; render(); },
  scInd: el => { S.sc.ind = el.dataset.k || null; render(); if (S.sc.ind) { const p = $('#indp'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
  scLoad: el => { S.sc.a = scenAnswers(el.dataset.k); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); toast('Loaded the ' + INDUSTRIES.find(x => x.k === el.dataset.k).t.toLowerCase() + ' answers into the picker.'); }
});
