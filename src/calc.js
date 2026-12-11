// ---- calc.js ----
// Collector install settings, the rollout planner, the use-case picker, the value calculator and mission checking.

// ---------- Collector settings (MSI parameters from the Nexthink reference table) ----------
const COLLECTOR_DEFAULT = { DRV_IP: '', CRD_KEY: '', ENGAGE: 'enable_except_on_server_os', RA_EXECUTION_POLICY: 'signed_trusted_or_nexthink', INSTALL_BROWSER_EXTENSION: 'not_set', CFG_INSTALL: '1', VDI_PLATFORM_TYPE: '', DRV_STRING_TAG: '', PROXY_ADDRESS: '', PROXY_PORT: '', ANONYMIZE_USERNAME: 'cleartext', UPN_PRIVACY: 'no_import' };
const COLLECTOR_OPTS = [
  { k: 'ENGAGE', t: 'Campaigns on devices (ENGAGE)', opts: [['enable_except_on_server_os', 'On, except on servers (default)'], ['enable', 'On everywhere'], ['disable', 'Off']], why: 'Campaigns only reach devices where Engage is on. Servers rarely have a person to answer, hence the default.' },
  { k: 'RA_EXECUTION_POLICY', t: 'Which remote action scripts may run', opts: [['signed_trusted_or_nexthink', 'Signed by you or by Nexthink (default)'], ['signed_trusted', 'Signed by you only'], ['unrestricted', 'Any script, signed or not'], ['disabled', 'No remote actions']], why: 'The default lets Nexthink Library scripts run and your own scripts once you sign them with a certificate in Trusted Publishers. Unrestricted is for a test lab only.' },
  { k: 'INSTALL_BROWSER_EXTENSION', t: 'Browser extension (INSTALL_BROWSER_EXTENSION)', opts: [['not_set', 'Not set (default)'], ['enable', 'Install it'], ['disable', 'Do not install']], why: 'Web app experience (page load times and errors in Edge and Chrome) needs the browser extension.' },
  { k: 'CFG_INSTALL', t: 'Nxtcfg configuration tool (CFG_INSTALL)', opts: [['1', 'Install (default)'], ['0', 'Do not install']], why: 'Nxtcfg lets an administrator change Collector settings later from the command line. Nexthink advises against changing them from a remote action.' },
  { k: 'VDI_PLATFORM_TYPE', t: 'Virtual desktop images (VDI_PLATFORM_TYPE)', opts: [['', 'Not a virtual desktop image'], ['Auto', 'Detect automatically'], ['AVD', 'Azure Virtual Desktop'], ['Citrix', 'Citrix'], ['Horizon', 'Omnissa Horizon'], ['Windows365', 'Windows 365']], why: 'Only for the Collector baked into virtual desktop images. Session metrics need the VDI Experience licence.' },
  { k: 'ANONYMIZE_USERNAME', t: 'Usernames (ANONYMIZE_USERNAME)', privacy: true, opts: [['cleartext', 'Clear text (default)'], ['hashed', 'Hashed'], ['no_import', 'Not collected']], why: 'Hashed usernames protect privacy but stop the service desk searching for a person. Agree it with your data protection officer.' },
  { k: 'UPN_PRIVACY', t: 'User principal names (UPN_PRIVACY)', privacy: true, opts: [['no_import', 'Not collected (default)'], ['hashed', 'Hashed'], ['cleartext', 'Clear text']], why: 'The UPN links a device user to Entra ID, for example to match tickets or Teams calls to people.' }
];
const COLLECTOR_TEXT = [
  { k: 'DRV_IP', t: 'Instance address (DRV_IP)', ph: 'contoso.<region>.nexthink.cloud', why: 'The fully qualified name of your instance, from the Collector configuration page. Mandatory.' },
  { k: 'CRD_KEY', t: 'Customer key (CRD_KEY)', ph: 'paste from the web interface', why: 'Ties the device to your instance. Mandatory. Treat it like a secret: keep it out of public repositories.' },
  { k: 'DRV_STRING_TAG', t: 'Text tag (DRV_STRING_TAG)', ph: 'for example Pilot or Wave1', why: 'Up to 2,048 characters, visible in NQL as collector.tag_string. Handy to tell pilot devices from the rest.' },
  { k: 'PROXY_ADDRESS', t: 'Proxy address (PROXY_ADDRESS)', ph: 'only if traffic must use a proxy', why: 'The Collector connects out on TCP 443. If your network forces a proxy, set it here or with PROXY_PAC_ADDRESS.' },
  { k: 'PROXY_PORT', t: 'Proxy port (PROXY_PORT)', ph: '8080', why: 'The proxy port, if you set a proxy address.' }
];
const FQDN = /^[a-z0-9-]+\.[a-z0-9-]+\.nexthink\.cloud$/i;
function collectorCmd(p) {
  const parts = ['msiexec.exe /qn /i Nexthink_Collector.msi /l*v "%WINDIR%\\Temp\\NexthinkCollector.log"', 'DRV_IP=' + (p.DRV_IP || '<instance>.<region>.nexthink.cloud'), 'CRD_PORT=443', 'CRD_KEY=' + (p.CRD_KEY || '<customer key>'), 'DATA_OVER_TCP=enable'];
  ['ENGAGE', 'RA_EXECUTION_POLICY', 'INSTALL_BROWSER_EXTENSION', 'CFG_INSTALL'].forEach(k => { if (p[k] !== COLLECTOR_DEFAULT[k]) parts.push(k + '=' + p[k]); });
  if (p.VDI_PLATFORM_TYPE) parts.push('VDI_PLATFORM_TYPE=' + p.VDI_PLATFORM_TYPE);
  if (p.DRV_STRING_TAG) parts.push('DRV_STRING_TAG="' + p.DRV_STRING_TAG.replace(/"/g, '') + '"');
  if (p.PROXY_ADDRESS) parts.push('PROXY_ADDRESS=' + p.PROXY_ADDRESS, 'PROXY_PORT=' + (p.PROXY_PORT || '8080'));
  ['ANONYMIZE_USERNAME', 'UPN_PRIVACY'].forEach(k => { if (p[k] !== COLLECTOR_DEFAULT[k]) parts.push(k + '=' + p[k]); });
  parts.push('REBOOT=ReallySuppress');
  return parts.join(' ');
}
function collectorIssues(p) {
  const out = [];
  if (!p.DRV_IP) out.push(['bad', 'DRV_IP is missing: devices will not know where to send data.']); else if (!FQDN.test(p.DRV_IP)) out.push(['bad', 'DRV_IP should be your instance name, in the form instance.region.nexthink.cloud.']);
  if (!p.CRD_KEY) out.push(['bad', 'CRD_KEY is missing: the instance will refuse the device.']);
  if (p.RA_EXECUTION_POLICY === 'unrestricted') out.push(['bad', 'Unrestricted lets any unsigned script run as a remote action: only for an isolated test lab.']);
  if (p.RA_EXECUTION_POLICY === 'disabled') out.push(['warn', 'No remote actions: you can measure but not fix.']);
  if (p.ENGAGE === 'disable') out.push(['warn', 'No campaigns: no consent prompts, no surveys, no sentiment score.']);
  if (p.INSTALL_BROWSER_EXTENSION === 'disable') out.push(['warn', 'No browser extension: no web app experience data.']);
  if (p.PROXY_ADDRESS && !p.PROXY_PORT) out.push(['warn', 'Proxy address set without a port: 8080 will be assumed.']);
  return out;
}

// ---------- Rollout planner ----------
const PLAN_DEFAULT = { win: 152, mac: 48, tool: 'intune', macTool: 'intune', pilot: 5, perDay: 60, baseline: 2 };
const DEPLOY_TOOLS = [['intune', 'Microsoft Intune (Win32 app)'], ['configmgr', 'Configuration Manager'], ['gpo', 'Group Policy software installation'], ['manual', 'By hand (labs and very small sites only)']];
const MAC_TOOLS = [['intune', 'Intune (profile + shell script)'], ['jamf', 'Jamf Pro (profile + package)'], ['manual', 'By hand']];
function planCalc(pl) {
  const win = Math.max(0, Math.round(+pl.win || 0)), mac = Math.max(0, Math.round(+pl.mac || 0)); const total = win + mac;
  const pilotN = Math.max(total ? 1 : 0, Math.ceil(total * (+pl.pilot || 0) / 100)); const broad = Math.max(0, total - pilotN);
  const perWeek = Math.max(1, Math.round(+pl.perDay || 1)) * 5; const broadWeeks = broad ? Math.ceil(broad / perWeek) : 0;
  const phases = [['Prepare', 2, 'Privacy assessment and staff consultation, instance and single sign-on, packages and pilot group'], ['Pilot', 2, pilotN + ' devices: IT and champions from every team, on every model'], ['Broad rollout', broadWeeks, broad + ' devices, about ' + perWeek + ' a week'], ['Baseline', Math.max(1, Math.round(+pl.baseline || 2)), 'Collect data before changing anything, so you can prove the difference']];
  const flags = [];
  if ((+pl.pilot || 0) < 2) flags.push(['bad', 'A pilot under 2% rarely covers every model, team and site: problems surface in the broad rollout instead.']);
  else if ((+pl.pilot || 0) > 25) flags.push(['warn', 'A pilot over 25% is a rollout by another name.']);
  if (perWeek > total * 0.6 && total > 100) flags.push(['warn', 'Over 60% of devices in one week leaves no time to react to a problem.']);
  if (mac && pl.macTool === 'manual' && mac > 20) flags.push(['warn', 'By hand does not scale past a few Macs, and Full Disk Access must be granted on each one.']);
  if (pl.tool === 'manual' && win > 25) flags.push(['bad', 'Installing by hand on more than a handful of Windows devices invites mistakes and missed devices.']);
  if ((+pl.baseline || 0) < 2) flags.push(['warn', 'Less than two weeks of baseline makes before-and-after claims weak.']);
  return { total, win, mac, pilotN, broad, perWeek, broadWeeks, phases, weeks: phases.reduce((s, p) => s + p[1], 0), flags };
}

// ---------- Use-case picker ----------
const UC = [
  ['desk', 'Service desk deflection and self-help', 'Workplace Experience, Employee Engagement, Flow; Spark and Amplify later'],
  ['perf', 'Device performance and smarter refresh', 'Workplace Experience, Experience Central'],
  ['collab', 'Call and meeting quality', 'Collaboration Experience with the Teams or Zoom connector'],
  ['apps', 'Business app experience', 'Application Experience with the browser extension'],
  ['change', 'Safer changes and Windows 11', 'Workplace Experience, Employee Engagement'],
  ['sec', 'Security and compliance hygiene', 'Workplace Experience: patch, encryption and agent health views'],
  ['vdi', 'Virtual desktop experience', 'VDI Experience'],
  ['adopt', 'Software adoption and onboarding', 'Adopt'],
  ['voice', 'Listening to employees', 'Employee Engagement, Experience Central (sentiment in the DEX score)']
];
const UC_NAME = k => (UC.find(u => u[0] === k) || [k, k])[1];
const SC_Q = [
  { k: 'pain', q: 'What do people complain about most?', o: [['Slow or crashing laptops', { perf: 3, desk: 1 }], ['Calls dropping and poor audio', { collab: 3 }], ['Business apps slow or failing', { apps: 3 }], ['"IT never tells us anything"', { voice: 3, desk: 1 }], ['Waiting for the service desk', { desk: 3 }]] },
  { k: 'tickets', q: 'How many tickets a month per employee?', o: [['Under 0.5', { voice: 1 }], ['0.5 to 1.5', { desk: 1 }], ['Over 1.5', { desk: 3, perf: 1 }]] },
  { k: 'work', q: 'How do most people work?', o: [['In the office', { perf: 1 }], ['Hybrid, home and office', { collab: 2, perf: 1 }], ['Frontline, on shared devices', { desk: 1, sec: 1 }], ['On virtual desktops', { vdi: 3 }]] },
  { k: 'age', q: 'How old is the device estate?', o: [['Mostly under 3 years', {}], ['Mixed', { perf: 1 }], ['Many over 5 years', { perf: 3, change: 1 }]] },
  { k: 'change', q: 'What big change is coming?', o: [['Windows 11 or a new device model', { change: 3 }], ['A new business app (ERP, CRM)', { adopt: 3, apps: 2 }], ['Nothing big', {}]] },
  { k: 'reg', q: 'Is the business regulated (finance, health, public sector)?', o: [['No', {}], ['Yes', { sec: 3, change: 1 }]] },
  { k: 'itsm', q: 'What service management tool do you use?', o: [['ServiceNow or similar', { desk: 2 }], ['A simple help desk tool', { desk: 1 }], ['Email and phone', { voice: 1 }]] },
  { k: 'meet', q: 'How much do people live in Teams or Zoom calls?', o: [['All day', { collab: 3 }], ['Some of the day', { collab: 1 }], ['Rarely', {}]] },
  { k: 'team', q: 'Who would run Nexthink day to day?', o: [['A dedicated end-user computing team', { perf: 1, change: 1 }], ['The service desk', { desk: 2 }], ['A partner or MSP', { desk: 1, perf: 1 }]] },
  { k: 'goal', q: 'What does leadership want first?', o: [['Lower IT costs', { desk: 2, perf: 1 }], ['Happier, more productive staff', { voice: 2, perf: 1 }], ['Less risk', { sec: 2, change: 2 }], ['Get value from new software', { adopt: 2, apps: 1 }]] }
];
function scenEval(a) {
  const sc = {}; UC.forEach(u => { sc[u[0]] = 0; }); let n = 0;
  SC_Q.forEach(q => { const i = a[q.k]; if (i == null || !q.o[i]) return; n++; Object.entries(q.o[i][1]).forEach(([k, v]) => { sc[k] += v; }); });
  const order = UC.map(u => u[0]).sort((x, y) => sc[y] - sc[x] || UC.findIndex(u => u[0] === x) - UC.findIndex(u => u[0] === y));
  return { sc, order, top: n ? order[0] : null, top3: n ? order.slice(0, 3) : [], n };
}

// ---------- Value ----------
function valueCalc(V, sim, C) {
  const x = EXAMPLES[C.key]; const g = k => V[k] != null && V[k] !== '' ? +V[k] : x[k];
  const emp = Math.max(1, +V.employees || 200); const scale = emp / 200;
  const hourly = g('salary') * (1 + g('oncost') / 100) / (C.workDays * C.hoursDay);
  let hoursMonth, ticketsMonth;
  if (V.useSim) { hoursMonth = sim.hoursSaved * scale; ticketsMonth = Math.max(0, sim.ticketsAvoided) * scale; }
  else { hoursMonth = emp * (+V.minutes || 0) * (C.workDays / 12) / 60; ticketsMonth = (+V.tickets || 0) * (+V.cut || 0) / 100; }
  const prodYear = hoursMonth * 12 * hourly, ticketYear = ticketsMonth * 12 * g('ticket'), licYear = g('licence') * emp;
  const oneOff = g('setup') + (V.useSim ? sim.cost * scale : 0); const run = prodYear + ticketYear - licYear;
  return { emp, hourly, hoursMonth, ticketsMonth, prodYear, ticketYear, licYear, oneOff, run, year1: run - oneOff, three: 3 * run - oneOff, payback: run > 0 ? oneOff / (run / 12) : null, g };
}

// ---------- Missions ----------
const SIM_CHECKS = ['dexMin', 'techMin', 'sentMin', 'measured', 'frMax', 'costMax', 'impMax', 'avoidMin', 'hoursMin', 'w10Max', 'dipMax', 'wk'];
function scenAnswers(k) { const i = INDUSTRIES.find(x => x.k === k); return i ? Object.assign({}, i.ans) : {}; }
function missionState(m, which) {
  const s = m.setup || {};
  // Console missions start from the screen's defaults or its safe answer, with some settings changed.
  const conForm = o => Object.assign(o && o.base === 'rec' ? conRec(m.con) : conDefaults(m.con), JSON.parse(JSON.stringify((o && o.set) || {})));
  const st = { play: presetPlay(s.play || 'none'), p: Object.assign({}, COLLECTOR_DEFAULT, s.p), plan: Object.assign({}, PLAN_DEFAULT, s.plan), sc: typeof s.sc === 'string' ? scenAnswers(s.sc) : Object.assign({}, s.sc),
    con: m.con ? { [m.con]: conForm(s.con) } : {}, nql: {} };
  (m.nql || []).forEach(id => { st.nql[id] = false; });
  if (which === 'sol' && m.sol) {
    const o = m.sol;
    if (o.play) st.play = typeof o.play === 'string' ? presetPlay(o.play) : Object.assign(st.play, o.play);
    if (o.p) Object.assign(st.p, o.p); if (o.plan) Object.assign(st.plan, o.plan);
    if (o.sc) st.sc = typeof o.sc === 'string' ? scenAnswers(o.sc) : Object.assign(st.sc, o.sc);
    if (m.con && o.con) st.con[m.con] = conForm(o.con);
    (m.nql || []).forEach(id => { st.nql[id] = true; });
  }
  return st;
}
const oneOf = (v, list) => String(list).split('|').includes(String(v));
function missionEval(m, st, C) {
  const r = m.checks.some(k => SIM_CHECKS.includes(k[0])) ? simCached(st.play, C) : null;
  const sc = m.checks.some(k => k[0] === 'top' || k[0] === 'top3') ? scenEval(st.sc || {}) : null;
  const pl = planCalc(st.plan); const iss = collectorIssues(st.p); const ci = C.key === 'us' ? 1 : 0;
  return m.checks.map(k => {
    let ok = false;
    switch (k[0]) {
      case 'dexMin': ok = r.after.dex >= k[1]; break;
      case 'techMin': ok = r.after.tech >= k[1]; break;
      case 'sentMin': ok = r.measured && r.after.sent >= k[1]; break;
      case 'measured': ok = r.measured; break;
      case 'frMax': ok = r.fsum <= k[1]; break;
      case 'costMax': ok = r.cost <= k[1][ci]; break;
      case 'impMax': ok = r.after.imp[k[1]] <= k[2]; break;
      case 'avoidMin': ok = r.ticketsAvoided >= k[1]; break;
      case 'hoursMin': ok = r.hoursSaved >= k[1]; break;
      case 'w10Max': ok = r.w10left <= k[1]; break;
      case 'dipMax': ok = r.incidentDip <= k[1]; break;
      case 'wk': ok = r.week[k[1]].dex >= k[2]; break;
      case 'act': ok = oneOf(st.play[k[1]], k[2]); break;
      case 'param': ok = k[2] === 'set' ? !!String(st.p[k[1]] || '').trim() : oneOf(st.p[k[1]], k[2]); break;
      case 'instance': ok = FQDN.test(st.p.DRV_IP || '') && !!String(st.p.CRD_KEY || '').trim(); break;
      case 'noBad': ok = !iss.some(x => x[0] === 'bad'); break;
      case 'planMax': ok = pl.weeks <= k[1]; break;
      case 'pilotMin': ok = (+st.plan.pilot || 0) >= k[1]; break;
      case 'pilotMax': ok = (+st.plan.pilot || 0) <= k[1]; break;
      case 'plan': ok = oneOf(st.plan[k[1]], k[2]); break;
      case 'planOk': ok = !pl.flags.some(f => f[0] === 'bad'); break;
      case 'planClean': ok = !pl.flags.length; break;
      case 'ans': ok = st.sc[k[1]] === k[2]; break;
      case 'top': ok = sc.top === k[1]; break;
      case 'top3': ok = sc.top3.includes(k[1]); break;
      case 'conOk': ok = !Object.values(conIssuesFor(k[1], st.con[k[1]])).some(x => x.lvl === 'bad'); break;
      case 'conRules': ok = CON[k[1]].rule(st.con[k[1]]).every(x => x[1] === 'ok' || x[1] === true); break;
      case 'conf': ok = oneOf(st.con[k[1]][k[2]], k[3]); break;
      case 'conHas': ok = (st.con[k[1]][k[2]] || []).includes(k[3]); break;
      case 'conMax': ok = +st.con[k[1]][k[2]] <= k[3]; break;
      case 'nql': ok = !!(st.nql && st.nql[k[1]]); break;
    }
    return { ok, text: k[k.length - 1] };
  });
}
