// ---- buildview.js ----
// Build it from the ground up: the configuration process, the Collector rollout planner and install command generator. Then the Value tab.
const BUILD_PHASES = [
  { id: 'plan', t: 'Plan and agree', goal: 'Agree what success looks like and how employee data is protected, before any device reports.', steps: [
    ['p1', 'Agree three outcomes and how you will measure them', 'A one-page charter signed by IT and the business', 'Without outcomes, Nexthink becomes one more dashboard. Good examples: raise the DEX score from Average to Good, cut device tickets by a quarter, halve slow logons.'],
    ['p2', 'Do the privacy work and consult staff', 'Data protection officer, HR, legal and staff representatives', 'DEX data is about employees. {law}: be open about what is collected and why. Trust is also what makes people answer surveys honestly.'],
    ['p3', 'Choose the hosting region', 'The order form with Nexthink or the partner', 'Your instance lives in one region you choose (Nexthink hosts on AWS in regions including the UK, Europe and the US). Pick it with data residency in mind: it is not something to change later.'],
    ['p4', 'Choose modules and quantities', 'Nexthink or a certified partner', 'Workplace Experience is the core. Add Employee Engagement for campaigns, Flow for workflows, Experience Central for DEX score dashboards, and others as use cases need them. Nexthink sells on quote, so check minimum quantities.'],
    ['p5', 'Pick a pilot group', 'A security group in Entra ID', 'IT plus champions from every team, every hardware model, every site and both Windows and macOS. A pilot that misses a model misses that model\'s problems.'] ] },
  { id: 'inst', t: 'Set up the instance', goal: 'Secure access, sensible roles and the data that gives context.', steps: [
    ['i1', 'Set up single sign-on for the web interface', 'Administration: single sign-on, with an Entra ID enterprise application', 'No shared accounts, and Entra Conditional Access and MFA protect the console. Keep one break-glass local administrator.'],
    ['i2', 'Create roles with least privilege', 'Administration: roles', 'Service desk: view and run approved remote actions. Engineers: build content. Administrators: everything. Limit what each role can see, for example by region, if teams should only see their own devices.'],
    ['i3', 'Connect Entra ID', 'Administration: inbound connectors', 'Brings department, office and job title into NQL (users.ad.department), so you can compare teams and target fixes.'],
    ['i4', 'Organise devices into a hierarchy', 'Administration: organisation hierarchies or entities', 'Group devices by site, country or department so dashboards and permissions follow how the business is run.'],
    ['i5', 'Set the privacy settings for collection', 'Administration: device configuration profiles', 'Usernames, user principal names, Wi-Fi network names and focus time. On migrated tenants these settings live here, not in the installer.'],
    ['i6', 'Note the instance address and customer key', 'Administration: Collector configuration', 'The installer needs both. Treat the customer key like a secret: never put it in a public repository.'] ] },
  { id: 'deploy', t: 'Deploy the Collector', goal: 'Every device reporting, with nobody able to switch it off.', steps: [
    ['d1', 'Package the Windows Collector', 'Intune: Apps > Windows > Add > Windows app (Win32)', 'Wrap Nexthink_Collector.msi with the install command from the generator below. Intune reads the MSI product code for detection. Return code 3010 means a restart is needed: the command suppresses it.'],
    ['d2', 'Prepare macOS before installing', 'Intune settings catalog: Privacy Preferences Policy Control. Jamf: configuration profile', 'Grant Full Disk Access to the Collector first (Nexthink publishes signed profiles), then install, then make it a managed login and background item so people cannot turn it off. Intune does not guarantee the profile lands before the script, so check before installing.'],
    ['d3', 'Open the way out', 'Firewall and proxy', 'The Collector connects out on TCP 443 to your instance. Nothing connects in. If a proxy is forced, set PROXY_ADDRESS and PROXY_PORT.'],
    ['d4', 'Pilot and check every model reports', 'Investigations', 'Run devices during past 1d | summarize devices = count() by hardware.model, and compare with your asset list. Missing models mean a packaging or permission problem.'],
    ['d5', 'Add the browser extension', 'Intune: Edge and Chrome extension policies, or INSTALL_BROWSER_EXTENSION', 'Needed for web app experience: page load times and errors in business web apps.'],
    ['d6', 'Roll out in waves and chase stragglers', 'Intune assignments, then NQL', 'Watch for devices in your asset list that never report. Tag waves with DRV_STRING_TAG to compare them.'] ] },
  { id: 'base', t: 'Baseline and configure', goal: 'Know where you start before you change anything.', steps: [
    ['b1', 'Collect at least two weeks of data', 'Nothing to click: wait', 'A baseline lets you prove later that a fix worked, rather than arguing about it.'],
    ['b2', 'Install Library packs', 'Nexthink Library', 'Start with the Digital Experience Score pack, Disk space management, device restart automation, MS Teams management and Call Quality Diagnosis. Read each pack\'s configuration guide before turning things on.'],
    ['b3', 'Configure the DEX score', 'Administration: DEX score > Score metrics', 'Choose the endpoint nodes and their Average and Frustrating thresholds, the business apps that count (there is a limit), and collaboration data. Change thresholds only with a reason, and note when you did.'],
    ['b4', 'Connect Teams or Zoom', 'Administration: inbound connectors', 'Call quality needs the connector. Teams needs admin consent for CallRecords.Read.All.'],
    ['b5', 'Run a baseline sentiment survey', 'Campaigns', 'Three questions to everyone or a fair sample. Sentiment is half of what the DEX score measures.'],
    ['b6', 'Build one dashboard for everyone', 'Live Dashboards', 'DEX score, the biggest score impacts, tickets, by site and department. One page that the service desk, managers and leadership all read.'] ] },
  { id: 'fix', t: 'Fix safely', goal: 'Remove the biggest causes of lost time without making people\'s day worse.', steps: [
    ['f1', 'Rank fixes by score impact', 'Digital Experience, or NQL on dex.scores', 'Fix the node that takes most points off the score first. Use the Simulator tab to practise.'],
    ['f2', 'Import or write remote actions, and sign them', 'Remote Actions > Manage remote actions', 'Library actions are signed by Nexthink. Sign your own with Set-AuthenticodeSignature and a timestamp, and push your code-signing certificate to Local Computer > Trusted Publishers with Intune.'],
    ['f3', 'Test on the pilot, then schedule or automate', 'Remote Actions, then Workflows', 'Check outputs and remote_action.executions status first. Remote actions run as local system by default: switch to the interactive user when the script needs no administrator rights or works in the employee\'s profile.'],
    ['f4', 'Ask before you interrupt', 'Campaigns', 'Use a campaign for consent before restarts, cache clears or upgrades. Non-urgent campaigns wait until people are not presenting. Keep surveys to three to five questions.'],
    ['f5', 'Automate the common fixes', 'Workflows', 'For example: Teams crashes (events trigger), ask permission (campaign thinklet with a timeout), clear the cache (remote action thinklet), and raise a ticket if it fails.'],
    ['f6', 'Set up monitors and alerts', 'Alerts and Diagnostics', 'Start with built-in monitors, then add custom ones with sensible thresholds and send them to the team that can act, by email or webhook.'] ] },
  { id: 'run', t: 'Run and prove', goal: 'Make DEX a habit, not a project.', steps: [
    ['r1', 'Hold a monthly DEX review', 'A 30-minute meeting', 'Score, biggest impacts, what was fixed, what is next. Same dashboard every month.'],
    ['r2', 'Report the value', 'The Value tab', 'Hours back and tickets avoided, with the method shown. Time saved is capacity given back, not cash in the bank.'],
    ['r3', 'Govern remote actions', 'Roles, and your change process', 'Who may create, who may run, pilot first, peer review of scripts, and audit logs. A remote action can touch every device at once.'],
    ['r4', 'Tell people what changed', 'Campaigns', '"You said, we did" notes build trust and lift sentiment.'],
    ['r5', 'Expand when ready', 'Spark, Amplify, Adopt, VDI Experience', 'Add the personal IT agent, DEX context in ServiceNow, in-app guides, or virtual desktop data as the programme matures.'] ] }
];
const BUILD_STEPS = BUILD_PHASES.flatMap(p => p.steps.map(s => s[0]));
function planBar(pl) {
  const tot = pl.weeks || 1;
  return `<div class="pbar" role="img" aria-label="Rollout plan: ${pl.weeks} weeks">${pl.phases.map((p, i) => `<span class="p${i}" style="flex:${Math.max(0.6, p[1])}"><b>${esc(p[0])}</b><small>${p[1]} week${p[1] === 1 ? '' : 's'}</small></span>`).join('')}</div>`;
}
function intuneWin(p) {
  return ['Intune: Apps > Windows > Add > Windows app (Win32)', '', 'App package file:   Nexthink_Collector.intunewin (made with the Microsoft Win32 Content Prep Tool from the folder holding the MSI)', 'Install command:    ' + collectorCmd(p), 'Uninstall command:  msiexec.exe /x Nexthink_Collector.msi /qn', 'Install behaviour:  System', 'Device restart:     Determine behaviour based on return codes', 'Return codes:       0 success, 1707 success, 3010 soft reboot, 1641 hard reboot, 1618 retry', 'Requirements:       64-bit Windows 10 or 11', 'Detection rules:    MSI (Intune fills in the product code from the MSI)', 'Assignments:        Required for the pilot group first, then the wave groups'].join('\n');
}
function macSteps() {
  return ['macOS with Intune (in this order)', '', '1. Devices > macOS > Configuration > Create > Settings catalog > Privacy Preferences Policy Control', '   Add the Collector components with Identifier Type: Bundle ID and allow Full Disk Access', '   (Nexthink publishes signed .mobileconfig profiles you can upload instead).', '2. Check the profile shows as succeeded on the pilot Macs before going on.', '3. Devices > macOS > Scripts: add the Collector installation script from the Nexthink documentation,', '   with your instance address and customer key, run as root.', '4. Add a managed login and background item for the Collector, so people cannot switch it off.', '5. Check in Investigations: devices during past 1d | where operating_system.platform == macOS', '', 'Jamf Pro: the same order, using a Privacy Preferences Policy Control profile and a package.'].join('\n');
}
const verifyNql = 'devices during past 1d\n| summarize devices = count() by hardware.model, operating_system.platform\n| sort devices desc';
VIEWS.build = () => {
  const C = CTRY(); const B = S.build; const ph = BUILD_PHASES.find(p => p.id === B.ph) || BUILD_PHASES[0]; const pl = planCalc(B.plan); const p = B.p; const iss = collectorIssues(p);
  const nDone = BUILD_STEPS.filter(k => B.done[k]).length; S.done.built = S.done.built || nDone >= 15;
  const num = (k, label, min, max, step, unit) => `<label class="f"><span>${label} <small>(${unit})</small></span><input type="number" id="pl-${k}" data-b="build.plan.${k}" data-n value="${esc(B.plan[k])}" min="${min}" max="${max}" step="${step}" inputmode="numeric"></label>`;
  const sel = (k, label, opts) => `<label class="f"><span>${label}</span><select id="pl-${k}" data-b="build.plan.${k}">${opts.map(([v, l]) => `<option value="${v}" ${B.plan[k] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  const out = B.out === 'win' ? codeBox('Silent install (Windows)', collectorCmd(p), 'collector-install.txt') : B.out === 'intune' ? codeBox('Intune Win32 app settings', intuneWin(p), 'intune-collector-app.txt') : B.out === 'mac' ? codeBox('macOS steps', macSteps(), 'macos-collector-steps.txt') : codeBox('Check what reports (NQL)', verifyNql, 'verify-collector.txt');
  return `<div class="page">${missionBar()}
    <div class="bhead"><div><h1>Build it from the ground up</h1><p class="sub">The whole configuration process in six phases, from the first conversation with HR to the monthly review. Tick steps as you go: your progress is saved.</p></div><span class="pill ${nDone === BUILD_STEPS.length ? 'ok' : 'info'}">${nDone} of ${BUILD_STEPS.length} steps done</span></div>
    <div class="seg wrap phases" role="group" aria-label="Phases">${BUILD_PHASES.map((x, i) => { const d = x.steps.filter(s => B.done[s[0]]).length; return `<button class="${x.id === ph.id ? 'on' : ''}" data-a="bPhase" data-p="${x.id}">${i + 1}. ${esc(x.t)} <small>${d}/${x.steps.length}</small></button>`; }).join('')}</div>
    <section class="block panel" style="margin-top:12px"><h2>${BUILD_PHASES.indexOf(ph) + 1}. ${esc(ph.t)}</h2><p class="sub">${esc(ph.goal)}</p>
      <ul class="steps">${ph.steps.map(s => `<li class="${B.done[s[0]] ? 'done' : ''}"><label class="chk"><input type="checkbox" data-a="bStep" data-k="${s[0]}" ${B.done[s[0]] ? 'checked' : ''}> <b>${esc(s[1])}</b></label><p class="small"><span class="muted">Where:</span> ${esc(loc(s[2]))}</p><p class="small">${esc(loc(s[3]))}</p></li>`).join('')}</ul>
      <div class="row" style="margin-top:10px">${BUILD_PHASES.indexOf(ph) > 0 ? `<button class="b" data-a="bPhase" data-p="${BUILD_PHASES[BUILD_PHASES.indexOf(ph) - 1].id}">Previous phase</button>` : ''}${BUILD_PHASES.indexOf(ph) < BUILD_PHASES.length - 1 ? `<button class="b primary" data-a="bPhase" data-p="${BUILD_PHASES[BUILD_PHASES.indexOf(ph) + 1].id}">Next phase</button>` : ''}<button class="b ghost" data-a="bAll">Tick this phase</button></div></section>
    <section class="block two" style="align-items:start">
      <div class="panel" id="planner"><h2>Collector rollout planner</h2><p class="sub">How long until every device reports, and a baseline you can trust.</p>
        <div class="cin vgrid">${num('win', 'Windows devices', 0, 200000, 1, 'devices')}${num('mac', 'Macs', 0, 100000, 1, 'devices')}${sel('tool', 'Windows deployment', DEPLOY_TOOLS)}${sel('macTool', 'Mac deployment', MAC_TOOLS)}${num('pilot', 'Pilot size', 0, 100, 1, '% of devices')}${num('perDay', 'Devices a working day', 1, 20000, 1, 'in the broad rollout')}${num('baseline', 'Baseline', 0, 8, 1, 'weeks')}</div>
        ${planBar(pl)}<p class="plansum">${pl.weeks} weeks from kick-off to a trusted baseline: ${pl.pilotN} pilot devices, then ${pl.broad} more at about ${pl.perWeek} a week.</p>
        ${pl.flags.length ? `<ul class="checks">${pl.flags.map(f => `<li class="${f[0] === 'warn' ? 'warn' : ''}">${esc(f[1])}</li>`).join('')}</ul>` : '<div class="status ok">A sensible plan: a real pilot, a steady pace and a proper baseline.</div>'}</div>
      <div class="panel" id="collector"><h2>Collector settings</h2><p class="sub">Builds the install command. Names and values come from Nexthink's MSI parameter reference.</p>
        ${COLLECTOR_TEXT.map(f => `<label class="f"><span>${esc(f.t)} <button class="qbtn" data-a="bWhy" data-k="${f.k}" aria-label="Why">?</button></span><input id="cp-${f.k}" data-b="build.p.${f.k}" value="${esc(p[f.k])}" placeholder="${esc(loc(f.ph))}" autocomplete="off" spellcheck="false">${B.open[f.k] ? `<small class="why">${esc(f.why)}</small>` : ''}</label>`).join('')}
        ${COLLECTOR_OPTS.map(f => `<label class="f"><span>${esc(f.t)}${f.privacy ? ' <span class="pill info">privacy</span>' : ''} <button class="qbtn" data-a="bWhy" data-k="${f.k}" aria-label="Why">?</button></span><select id="cp-${f.k}" data-b="build.p.${f.k}">${f.opts.map(([v, l]) => `<option value="${esc(v)}" ${p[f.k] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>${B.open[f.k] ? `<small class="why">${esc(f.why)}</small>` : ''}</label>`).join('')}
        <p class="small muted">Privacy settings: once your tenant manages collection in device configuration profiles, these installer values are ignored and the web interface wins.</p>
        ${iss.length ? `<ul class="checks">${iss.map(x => `<li class="${x[0] === 'warn' ? 'warn' : ''}">${esc(x[1])}</li>`).join('')}</ul>` : '<div class="status ok">Ready to package.</div>'}</div>
    </section>
    <section class="block panel"><div class="bhead"><h2>Deployment outputs</h2><div class="seg">${[['win', 'Windows command'], ['intune', 'Intune app'], ['mac', 'macOS steps'], ['nql', 'Check it reports']].map(([k, l]) => `<button class="${B.out === k ? 'on' : ''}" data-a="bOut" data-v="${k}">${l}</button>`).join('')}</div></div>${out}
      <p class="small muted">Exit codes from the Nexthink installer: 0 success, -1 success but a restart is needed, 3 failed (check the log). The MSI log path is set with /l*v.</p></section>
  </div>`;
};
Object.assign(ACT, {
  bPhase: el => { S.build.ph = el.dataset.p; render(); },
  bStep: el => { const k = el.dataset.k; S.build.done[k] = !S.build.done[k]; if (!S.build.done[k]) delete S.build.done[k]; render(); },
  bAll: () => { const ph = BUILD_PHASES.find(p => p.id === S.build.ph) || BUILD_PHASES[0]; ph.steps.forEach(s => { S.build.done[s[0]] = true; }); render(); },
  bWhy: el => { S.build.open[el.dataset.k] = !S.build.open[el.dataset.k]; render(); },
  bOut: el => { S.build.out = el.dataset.v; render(); }
});

// ================= VALUE =================
VIEWS.value = () => {
  const C = CTRY(); const V = S.value; const sim = simCached(S.sim.p, C); const v = valueCalc(V, sim, C); const x = X(); S.done.value = true;
  const num = (k, label, min, max, step, unit, ex) => `<label class="f"><span>${label} <small>(${unit})</small></span><input type="number" id="v-${k}" data-b="value.${k}" data-n value="${esc(V[k] != null ? V[k] : x[k] != null ? x[k] : '')}" min="${min}" max="${max}" step="${step}" inputmode="decimal">${ex ? `<small class="muted">${ex}</small>` : ''}</label>`;
  return `<div class="page">
    <div class="bhead"><div><h1>Prove the value</h1><p class="sub">Turn the simulator's results, or your own numbers, into ${C.cur === 'GBP' ? 'pounds' : 'dollars'}: time given back to people, tickets that never happen, and what it all costs.</p></div><span class="pill info">${esc(C.label)}</span></div>
    <section class="panel"><h2>Inputs</h2>
      <div class="seg" role="group" aria-label="Source of savings"><button class="${V.useSim ? 'on' : ''}" data-a="vSrc" data-v="1">Use the simulator's playbook</button><button class="${V.useSim ? '' : 'on'}" data-a="vSrc" data-v="0">Use my own numbers</button></div>
      <div class="cin vgrid" style="margin-top:10px">${num('employees', 'Employees', 1, 500000, 1, 'people')}${num('salary', 'Average salary', 1000, 1000000, 500, C.cur + ' a year', 'Example figure: use yours')}${num('oncost', 'On-costs', 0, 100, 1, '% for pension and tax')}${num('ticket', 'Cost per ticket', 1, 500, 1, C.cur)}${num('licence', 'Nexthink licences', 0, 1000, 1, C.cur + ' per device a year', 'Example only: Nexthink sells on quote')}${num('setup', 'Set-up and services', 0, 10000000, 100, C.cur + ' one-off', 'Example: partner days, your time')}
      ${V.useSim ? '' : num('minutes', 'Minutes saved per person a day', 0, 120, 1, 'minutes') + num('tickets', 'Device tickets a month', 0, 1000000, 1, 'tickets') + num('cut', 'Tickets you expect to avoid', 0, 100, 1, '%')}</div>
      ${V.useSim ? `<p class="muted" style="margin-top:8px">From the simulator (${ACTIONS.filter(a => S.sim.p[a.k] !== 'off').length} actions on): ${sim.hoursSaved} hours back and ${Math.max(0, sim.ticketsAvoided)} tickets avoided a month for 200 people, scaled to ${v.emp.toLocaleString('en-GB')} employees, plus ${fmtMoney(sim.cost)} of one-off spend. <button class="linkb" data-a="tab" data-t="sim">Change the playbook</button></p>` : ''}
    </section>
    <section class="block"><div class="kpis big">
      <div class="kpi"><b>${Math.round(v.hoursMonth).toLocaleString('en-GB')}</b><span>hours back a month</span></div>
      <div class="kpi"><b>${Math.round(v.ticketsMonth).toLocaleString('en-GB')}</b><span>tickets avoided a month</span></div>
      <div class="kpi"><b>${fmtMoney(v.run)}</b><span>value a year, after licences</span></div>
      <div class="kpi"><b>${v.payback == null ? 'No payback' : v.payback < 1 ? 'Under a month' : Math.ceil(v.payback) + ' months'}</b><span>to pay back the one-off cost</span></div></div>
      <div class="scroll" style="margin-top:14px"><table><thead><tr><th>Line</th><th class="n">A year</th><th>How it is worked out</th></tr></thead><tbody>
        <tr><td>Time given back</td><td class="n">${fmtMoney(v.prodYear)}</td><td>${Math.round(v.hoursMonth).toLocaleString('en-GB')} hours a month × 12 × ${fmtMoney(v.hourly)} an hour (salary plus on-costs over ${C.workDays} days of ${C.hoursDay} hours)</td></tr>
        <tr><td>Tickets avoided</td><td class="n">${fmtMoney(v.ticketYear)}</td><td>${Math.round(v.ticketsMonth).toLocaleString('en-GB')} a month × 12 × ${fmtMoney(v.g('ticket'))}</td></tr>
        <tr><td>Licences</td><td class="n">-${fmtMoney(v.licYear)}</td><td>${v.emp.toLocaleString('en-GB')} devices × ${fmtMoney(v.g('licence'))} (your quote)</td></tr>
        <tr class="best"><td><b>Value a year</b></td><td class="n"><b>${fmtMoney(v.run)}</b></td><td>Before one-off costs</td></tr>
        <tr><td>One-off costs</td><td class="n">-${fmtMoney(v.oneOff)}</td><td>Set-up${V.useSim ? ' plus the playbook\'s hardware and Wi-Fi spend' : ''}</td></tr>
        <tr><td><b>First year</b></td><td class="n"><b>${fmtMoney(v.year1)}</b></td><td>Value a year minus one-off costs</td></tr>
        <tr><td><b>Three years</b></td><td class="n"><b>${fmtMoney(v.three)}</b></td><td>Three years of value minus one-off costs</td></tr>
      </tbody></table></div></section>
    <section class="block two">
      <div class="panel"><h2>Say it the right way</h2><ul class="notes">
        <li>Time saved is capacity given back, not cash in the bank. Say "hours back to the business" and show what people did with them.</li>
        <li>Tickets avoided are real savings only if the service desk does less overtime, takes on more work, or needs fewer contractors.</li>
        <li>Show the method, not just the number: finance teams trust a sum they can check.</li>
        <li>Pair the numbers with sentiment: "the score went from Average to Good, and people say so".</li></ul></div>
      <div class="panel"><h2>About these numbers</h2><ul class="notes">
        <li>Salary, ticket cost, licence and set-up figures are examples to replace with your own. They are not market prices.</li>
        <li>Nexthink sells through its own team and partners on quote. Its AWS Marketplace listing shows a 36-month contract billed in units without defining a unit, so it cannot be turned into a per-device price.</li>
        <li>The simulator's hours come from slower boots and logons, crashes, high CPU, memory pressure and poor calls, using simple per-event estimates.</li></ul></div>
    </section>
  </div>`;
};
Object.assign(ACT, { vSrc: el => { S.value.useSim = el.dataset.v === '1'; render(); } });
