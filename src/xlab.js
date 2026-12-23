// ---- xlab.js ----
// How the DEX & Nexthink Lab plugs into the shared add-ons (xvideos.js, xhandbook.js, xtrouble.js and xcon.js):
// XV lists the videos, XH the handbook and XT the troubleshooting lab. The lab has one product, so none of them
// has a scope switch.
const DEX_AREAS = { basics: 'DEX basics', collector: 'Collector', nql: 'NQL', score: 'DEX score', ra: 'Remote actions', camp: 'Campaigns', flow: 'Workflows and alerts', integ: 'Integrations' };
const DEX_NX = { url: 'contoso.<region>.nexthink.cloud', short: 'Nexthink web interface' };
const DEX_WALK = {
  collector: { title: 'Package the Collector in Intune', area: 'collector', level: 'Starter', url: 'intune.microsoft.com', short: 'Intune admin centre' },
  ra: Object.assign({ title: 'Create a remote action', area: 'ra', level: 'Intermediate' }, DEX_NX),
  campaign: Object.assign({ title: 'Create a campaign', area: 'camp', level: 'Starter' }, DEX_NX),
  workflow: Object.assign({ title: 'Build a self-healing workflow', area: 'flow', level: 'Intermediate' }, DEX_NX),
  monitor: Object.assign({ title: 'Create a monitor', area: 'flow', level: 'Intermediate' }, DEX_NX),
  dexcfg: Object.assign({ title: 'Set up the DEX score', area: 'score', level: 'Advanced' }, DEX_NX)
};

// ---------- videos ----------
const XV = {
  areas: DEX_AREAS,
  explainers: () => DEX_EXPLAINERS,
  walks: () => CON_ORDER.filter(p => DEX_WALK[p]).map(p => xConWalk(p, Object.assign({ endCap: 'Now do it yourself in the console lab. It starts from the same defaults, and the check tells you how you are doing.' }, DEX_WALK[p]))),
  tickets: () => TICKETS.map(t => Object.assign({}, t, { area: DEX_AREAS[t.prov] ? t.prov : 'basics', provName: TK_PROV[t.prov] || '' })),
  tryWalk: p => { if (CON[p]) { S.con.p = p; S.con.sec = 0; S.con.phase[p] = 'form'; } go('console'); },
  openTicket: id => { S.openTicket = id; go('missions'); setTimeout(() => { const t = document.getElementById('ticket'); if (t) t.scrollIntoView({ block: 'start' }); }, 80); },
  openModule: m => { if (m && MODULES.some(x => x.id === m)) S.mod = m; go(m ? 'academy' : 'missions'); }
};

// ---------- handbook ----------
const XH = {
  checked: '23 December 2026',
  secs: () => DEX_HB.nx,
  title: () => 'Nexthink handbook',
  sub: () => 'The reference to keep open while you run Nexthink: consoles, NQL, Collector settings, remote actions, campaigns, workflows and alerts, error messages, limits and playbooks.',
  docTitle: () => '8/24 Elite DEX & Nexthink Lab: the Nexthink handbook',
  file: () => 'nexthink-handbook.md',
  placeholder: 'Search: an error, a query, a setting, a term...',
  related: q => {
    const parts = String(q || '').toLowerCase().trim().split(/\s+/).filter(Boolean); const hit = txt => { const t = String(loc(txt)).toLowerCase(); return parts.every(p => t.includes(p)); };
    return [
      { h: 'Fault tickets', items: TICKETS.filter(t => hit([t.title, t.ticket, t.evidence, t.why, t.fix.portal, t.fix.cli].join(' '))).map(t => ({ small: (TK_PROV[t.prov] || '') + ', ' + t.level, title: t.title, text: t.ticket, a: 'vTicket', data: { t: t.id }, btn: 'Open the ticket' })) },
      { h: 'Troubleshooting cases', items: DEX_CASES.filter(x => hit([x.title, x.ticket, x.brief, x.why, x.learn].join(' '))).map(x => ({ small: (TK_PROV[x.prov] || '') + ', ' + x.level, title: x.title, text: x.ticket, a: 'trOpen', data: { c: x.id }, btn: 'Open the case' })) }
    ];
  }
};

// ---------- troubleshooting lab ----------
const XT = {
  scope: () => 'nx',
  setScope: () => {},
  name: () => 'Nexthink',
  areaName: k => DEX_AREAS[k] || k,
  levels: ['Starter', 'Intermediate', 'Advanced'],
  intro: () => 'Work real Nexthink faults the way you would on shift: read the logs, the console\'s settings, the network, who has access and the NQL and PowerShell output, find the evidence, name the cause and fix it. Nothing connects to a real service.',
  env: DEX_TRB_ENV, logs: DEX_TRB_LOGS, fill: DEX_TRB_FILL, def: DEX_TRB_DEF, where: DEX_TRB_WHERE,
  cases: DEX_CASES,
  module: id => { const m = MODULES.find(x => x.id === id); return m ? { id: m.id, title: m.title } : null; },
  openModule: m => XV.openModule(m),
  vidArea: x => x.prov,
  cliTitle: 'In NQL or PowerShell, or where to click'
};
