// ---- fleet.js ----
// A simulated fleet of 200 devices, a simplified DEX score model and the remediation playbook.
// The lab model follows Nexthink's ideas (per-employee score, Technology plus Sentiment, nodes with good, average and frustrating thresholds, score impact),
// but Nexthink's exact formula and default thresholds are only published to customers on Nexthink Community, so these numbers are the lab's own.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// id, name, maker, type, platform, memory GB, disk GB, year, base full boot seconds, disk queue, how many in the fleet
const MODELS = [
  ['l5440', 'Latitude 5440', 'Dell', 'laptop', 'Windows', 16, 512, 2023, 34, 0.4, 40],
  ['e840', 'EliteBook 840 G9', 'HP', 'laptop', 'Windows', 16, 512, 2022, 37, 0.5, 30],
  ['t14', 'ThinkPad T14 Gen 3', 'Lenovo', 'laptop', 'Windows', 16, 512, 2022, 36, 0.5, 24],
  ['l5490', 'Latitude 5490', 'Dell', 'laptop', 'Windows', 8, 256, 2018, 88, 1.6, 16],
  ['p450', 'ProBook 450 G5', 'HP', 'laptop', 'Windows', 8, 256, 2018, 95, 1.8, 12],
  ['o7010', 'OptiPlex 7010', 'Dell', 'desktop', 'Windows', 16, 512, 2023, 28, 0.3, 20],
  ['o7060', 'OptiPlex 7060', 'Dell', 'desktop', 'Windows', 8, 256, 2018, 72, 1.4, 10],
  ['mba', 'MacBook Air M2', 'Apple', 'laptop', 'macOS', 16, 512, 2023, 0, 0.3, 28],
  ['mbp', 'MacBook Pro 14 M3', 'Apple', 'laptop', 'macOS', 18, 512, 2024, 0, 0.3, 20]
].map(m => ({ id: m[0], name: m[1], maker: m[2], type: m[3], platform: m[4], ram: m[5], disk: m[6], year: m[7], boot: m[8], dq: m[9], n: m[10] }));
const MODEL = id => MODELS.find(m => m.id === id);
const DEPTS = ['Finance', 'Sales', 'Operations', 'Customer Service', 'HR', 'Marketing', 'Legal', 'IT'];
const FIRST = ['Amira', 'Ben', 'Chloe', 'Daniel', 'Ella', 'Farid', 'Grace', 'Hassan', 'Isla', 'Jack', 'Kemi', 'Liam', 'Maya', 'Noah', 'Olivia', 'Priya', 'Quinn', 'Rosa', 'Sam', 'Tom', 'Uma', 'Victor', 'Wendy', 'Xavier', 'Yasmin', 'Zane'];
const LAST = ['Adams', 'Bose', 'Carter', 'Diaz', 'Evans', 'Fischer', 'Gill', 'Hughes', 'Ito', 'Jones', 'Khan', 'Lopez', 'Moore', 'Nkemelu', 'Okafor', 'Patel', 'Reid', 'Silva', 'Taylor', 'Usman', 'Vance', 'Walsh', 'Young', 'Zhou'];
let FLEET_CACHE = {};
// The same seed gives the same fleet in both countries: only names and sites change.
function makeFleet(C) {
  if (FLEET_CACHE[C.key]) return FLEET_CACHE[C.key];
  const r = rng(824); const out = []; let i = 0; const used = {};
  MODELS.forEach(m => { for (let k = 0; k < m.n; k++) {
    const R = Array.from({ length: 16 }, () => r()); const win = m.platform === 'Windows';
    const site = m.type === 'desktop' ? (R[0] < 0.7 ? 'hq' : 'site2') : (R[0] < 0.5 ? 'hq' : R[0] < 0.75 ? 'site2' : 'home');
    const dept = DEPTS[Math.floor(R[1] * DEPTS.length)];
    let fn = FIRST[Math.floor(R[2] * FIRST.length)], ln = LAST[Math.floor(R[3] * LAST.length)], user = (fn + '.' + ln).toLowerCase(); let n = 2; while (used[user]) user = (fn + '.' + ln).toLowerCase() + n++; used[user] = 1;
    const old = m.year <= 2018;
    const uptime = R[4] < 0.42 ? 1 + Math.floor(R[5] * 3) : R[4] < 0.58 ? 4 + Math.floor(R[5] * 4) : R[4] < 0.86 ? 8 + Math.floor(R[5] * 13) : 21 + Math.floor(R[5] * 25);
    const free = R[6] < 0.14 ? 3 + Math.floor(R[7] * 7) : R[6] < 0.24 ? 11 + Math.floor(R[7] * 13) : Math.round(m.disk * (0.15 + 0.45 * R[7]));
    const d = { i, user, fn, ln, dept, m: m.id, type: m.type, platform: m.platform, site, year: m.year, ram: m.ram, cap: m.disk, old, uptime, free,
      win10: win && old && R[8] < 0.75, eligible: R[9] < 0.7,
      bloat: win && R[10] < 0.45 ? 22 + Math.round(R[11] * 26) : 0,
      teamsBug: R[12] < 0.14, outlookBug: win && R[13] < 0.07, driverBug: m.id === 'e840' && R[14] < 0.75,
      slowScript: win && dept === 'Finance', rating: 5.5 + R[15] * 3.5,
      r: Array.from({ length: 12 }, () => r()), u: Array.from({ length: 16 }, () => r()) };
    const pre = site === 'site2' ? C.pre[1] : C.pre[0];
    d.name = pre + '-' + (m.type === 'desktop' ? 'DT' : m.platform === 'macOS' ? 'MB' : 'LT') + '-' + String(1001 + i);
    out.push(d); i++;
  } });
  FLEET_CACHE[C.key] = out; return out;
}
const siteName = (d, C) => d.site === 'hq' ? C.where : d.site === 'site2' ? C.city2 : 'Home';
// Device metrics for one week, given what has been fixed on it (e).
function metrics(d, e) {
  e = e || {}; const win = d.platform === 'Windows';
  const replaced = !!e.replaced; const M = replaced ? MODEL(win ? 'l5440' : 'mba') : MODEL(d.m);
  const ram = replaced || e.ramUp ? 16 : d.ram;
  const uptime = e.restarted ? 1 + Math.floor(d.r[0] * 3) : d.uptime;
  const free = Math.min(d.cap - 20, d.free + (e.cleaned || 0) + (replaced ? 220 : 0));
  const w10 = d.win10 && !e.win11 && !replaced;
  const boot = win ? Math.round(M.boot * (0.9 + 0.25 * d.r[1]) + (free < 10 ? 18 : free < 25 ? 6 : 0) + (w10 ? 6 : 0)) : null;
  const logon = win ? Math.round(16 + 6 * d.r[2] + d.bloat * (1 - (e.bloatCut || 0)) + (ram <= 8 ? 14 : 0) + (free < 10 ? 6 : 0) + (d.slowScript && !e.scriptFixed ? 24 : 0)) : null;
  const mem = Math.min(99, Math.round((ram <= 8 ? 81 + 9 * d.r[3] : 62 + 17 * d.r[3]) + (uptime > 7 ? 5 : 0) + (uptime > 20 ? 3 : 0)));
  const cpu = Math.round(3 + 4 * d.r[4] + (win && !e.defenderNight ? (ram <= 8 ? 18 : 7) : 0) + (uptime > 14 ? 5 : 0));
  const crash = +(0.3 * d.r[5] + (d.teamsBug && !e.teamsFixed ? 3 + 4 * d.r[6] : 0) + (d.outlookBug && !e.outlookFixed ? 2 + 3 * d.r[7] : 0) + (uptime > 14 ? 0.8 : 0) + (e.incident || 0)).toFixed(1);
  const sys = +(d.driverBug && !e.driverFixed && !replaced ? 0.6 + 0.5 * d.r[8] : 0.02).toFixed(2);
  const dq = +(M.dq * (0.8 + 0.4 * d.r[9]) + (free < 10 ? 0.8 : 0)).toFixed(2);
  const wifi = d.type === 'laptop' ? Math.round((d.site === 'hq' ? -52 - 10 * d.r[10] : d.site === 'site2' ? -70 - 9 * d.r[10] + (e.wifiUp || 0) : -58 - 18 * d.r[10])) : null;
  const poor = +(2 + (wifi != null && wifi < -70 ? 9 : wifi != null && wifi < -65 ? 4 : 0) + (cpu > 20 ? 3 : 0) + (ram <= 8 ? 2 : 0) + (d.driverBug && !e.driverFixed && !replaced ? 3 : 0)).toFixed(1);
  return { uptime, free, ram, model: M, boot, logon, mem, cpu, crash, sys, dq, wifi, poor, w10 };
}
// Score nodes. NQL names follow dex.scores (endpoint.<node>_value); thresholds are the lab's.
const NODES = [
  { k: 'boot_speed', t: 'Boot speed', unit: 's full boot', get: m => m.boot, avg: 60, frus: 120, w: 14, ap: 5 },
  { k: 'logon_speed', t: 'Logon speed', unit: 's to a ready desktop', get: m => m.logon, avg: 30, frus: 60, w: 20, ap: 8 },
  { k: 'software_reliability', t: 'App reliability', unit: 'app crashes a week', get: m => m.crash, avg: 1, frus: 3, w: 22, ap: 8 },
  { k: 'system_crash', t: 'System crashes', unit: 'blue screens a week', get: m => m.sys, avg: 0.1, frus: 0.5, w: 16, ap: 7 },
  { k: 'device_performance', t: 'CPU', unit: 'minutes of high CPU a day', get: m => m.cpu, avg: 12, frus: 25, w: 14, ap: 5 },
  { k: 'memory_usage', t: 'Memory', unit: '% memory used', get: m => m.mem, avg: 80, frus: 90, w: 14, ap: 5 },
  { k: 'disk_queue_length', t: 'Disk speed', unit: 'disk queue length', get: m => m.dq, avg: 1, frus: 2, w: 8, ap: 3 },
  { k: 'wifi_signal_strength', t: 'Wi-Fi signal', unit: 'dBm', get: m => m.wifi, avg: -65, frus: -72, w: 12, ap: 5, low: true },
  { k: 'collaboration', t: 'Call quality', unit: '% poor calls', get: m => m.poor, avg: 5, frus: 12, w: 14, ap: 5 }
];
const worse = (n, x, t) => n.low ? x < t : x > t;
function nodePen(n, x) {
  if (x == null) return 0; if (!worse(n, x, n.avg)) return 0; if (worse(n, x, n.frus) || x === n.frus) return n.w;
  const f = (x - n.avg) / (n.frus - n.avg); return n.ap + (n.w * 0.75 - n.ap) * clampN(f, 0, 1);
}
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const band = s => s <= 30 ? 'frus' : s <= 70 ? 'avg' : 'good';
const BAND_T = { frus: 'Frustrating', avg: 'Average', good: 'Good' };
function techScore(m) { const p = {}; let t = 100; NODES.forEach(n => { p[n.k] = nodePen(n, n.get(m)); t -= p[n.k]; }); return { tech: clampN(Math.round(t), 5, 100), pen: p }; }

// ---------- The remediation playbook ----------
// Each action: who it targets, the options, how many devices each option reaches by week (rate x ramp), its effect, friction (help desk calls it causes) and one-off cost.
const RAMP = { now: [0, 1, 1, 1, 1, 1, 1], fast: [0, 0.6, 1, 1, 1, 1, 1], slow: [0, 0.3, 0.7, 1, 1, 1, 1], rings: [0, 0.1, 0.6, 1, 1, 1, 1], project: [0, 0.2, 0.5, 0.8, 1, 1, 1], late: [0, 0, 0.5, 1, 1, 1, 1], vendor: [0, 0, 0.3, 0.7, 1, 1, 1] };
const ACT_CATS = [['health', 'Device health'], ['logon', 'Startup and logon'], ['apps', 'Apps'], ['net', 'Network and drivers'], ['hw', 'Hardware and OS'], ['people', 'Employees'], ['ops', 'Operations']];
const ACTIONS = [
  { k: 'restart', cat: 'health', t: 'Restart reminders', target: d => d.uptime > 7, tgt: 'Devices not restarted for more than 7 days',
    why: 'Long uptime means memory leaks, half-installed updates and more crashes. Most people never restart a laptop: they close the lid.',
    opts: [['off', 'Off', ''], ['remind', 'Reminder only', 'A campaign reminds people to restart. About half do.'], ['consent', 'Ask, then restart', 'A campaign asks permission and lets people pick a time; a remote action restarts the device.'], ['force', 'Force at night', 'A remote action restarts devices overnight without asking.']],
    rate: (o, d) => o === 'remind' ? 0.45 : o === 'consent' ? 0.85 : o === 'force' ? (d.type === 'laptop' ? 0.65 : 0.95) : 0, ramp: { remind: 'fast', consent: 'fast', force: 'now' },
    apply: e => { e.restarted = true; }, friction: { force: [['Unsaved work lost after a forced restart', 3]] },
    nql: 'devices during past 7d\n| where operating_system.platform == Windows and boot.days_since_last_full_boot > 7\n| list name, boot.days_since_last_full_boot', ra: 'Restart Windows device (Library pack: device shutdown, restart and log off automation)', camp: 'Restart request: "Your laptop has not restarted for over a week. Restart now, or pick a time today."', where: 'Nexthink: Remote Actions + Campaigns (or a scheduled workflow)' },
  { k: 'disk', cat: 'health', t: 'Disk cleanup', target: d => d.free < 25, tgt: 'Devices with under 25 GB free on the system drive',
    why: 'A full system drive slows boots, breaks Windows updates and fills the help desk queue with "my laptop is full".',
    opts: [['off', 'Off', ''], ['manual', 'One-off clean', 'Run Disk cleanup once on devices under 10 GB. They fill up again.'], ['selfhelp', 'Self-help campaign', 'A campaign lets people choose a light or deep clean (Library: Disk cleanup invoke).'], ['scheduled', 'Weekly light clean', 'A scheduled remote action empties temp files and the Recycle Bin on devices under 25 GB.']],
    rate: (o, d) => o === 'manual' ? (d.free < 10 ? 0.9 : 0) : o === 'selfhelp' ? (d.free < 10 ? 0.7 : 0) : o === 'scheduled' ? 0.95 : 0, ramp: { manual: 'now', selfhelp: 'fast', scheduled: 'now' },
    apply: (e, o, w) => { e.cleaned = o === 'manual' ? (w >= 3 ? 3 : 6) : o === 'selfhelp' ? 9 : 6; }, friction: {},
    nql: 'devices\n| with device_performance.events during past 7d\n| compute free_space = system_drive_free_space.avg()\n| where free_space < 25GB\n| list name, free_space', ra: 'Disk cleanup and Invoke recycle bin cleanup (Library pack: Disk space management)', camp: 'Disk cleanup invoke: "Your drive is nearly full. Choose a light clean (temporary files) or a deep clean (temporary files and Recycle Bin)."', where: 'Nexthink: Remote Actions + Campaigns' },
  { k: 'startup', cat: 'logon', t: 'Startup apps', target: d => d.bloat > 0, tgt: 'Windows devices with heavy apps starting at sign-in',
    why: 'Updaters and chat apps that start with Windows add tens of seconds to every logon.',
    opts: [['off', 'Off', ''], ['report', 'Measure only', 'Run Get startup impact weekly to see which apps slow logons. No change yet.'], ['disable', 'Disable them', 'Disable application from startup menu for the heavy apps.'], ['comms', 'Disable and explain', 'The same, plus a campaign telling people which apps no longer start by themselves.']],
    rate: (o) => o === 'disable' || o === 'comms' ? 0.95 : 0, ramp: { disable: 'now', comms: 'now' },
    apply: e => { e.bloatCut = 0.75; }, friction: { disable: [['"My app no longer opens when I sign in"', 1]] },
    nql: 'session.logins during past 7d\n| where time_until_desktop_is_ready > 30s\n| summarize slow_logons = count() by device.name\n| sort slow_logons desc', ra: 'Get startup impact, then Disable application from startup menu (Library: Level 1 checklist)', camp: 'Notification: "To speed up your sign-in, these apps no longer start by themselves. Open them from Start when you need them."', where: 'Nexthink: Remote Actions (scheduled) + Campaigns' },
  { k: 'script', cat: 'logon', t: 'Finance logon script', target: d => d.slowScript, tgt: 'Finance devices running a slow drive-mapping logon script',
    why: 'An old logon script maps drives one by one and waits on a server that moved. Every Finance sign-in waits for it.',
    opts: [['off', 'Off', ''], ['fix', 'Replace the script', 'Map drives with Intune or Group Policy preferences and retire the script.']],
    rate: () => 1, ramp: { fix: 'now' }, apply: e => { e.scriptFixed = true; }, friction: {},
    nql: 'session.logins during past 7d\n| where logon_script_duration > 10s\n| summarize logons = count() by user.ad.department', ra: 'None: a configuration change in Intune or Group Policy', camp: '', where: 'Intune or Group Policy (found with Nexthink)' },
  { k: 'teams', cat: 'apps', t: 'Teams crashes', target: d => d.teamsBug, tgt: 'Devices where Teams keeps crashing (corrupt cache)',
    why: 'A corrupt Teams cache makes Teams crash or hang. Clearing it fixes most cases in a minute.',
    opts: [['off', 'Off', ''], ['manual', 'When people call', 'The service desk runs Clear Microsoft Teams Cache when someone rings.'], ['selfhelp', 'Self-help', 'People run the fix themselves from the self-service portal or Spark.'], ['workflow', 'Workflow with consent', 'Teams crashes trigger a workflow: a campaign asks permission, then the cache is cleared.'], ['silent', 'Workflow, no asking', 'The workflow clears the cache straight away.']],
    rate: (o) => ({ manual: 0.35, selfhelp: 0.6, workflow: 0.88, silent: 0.95 })[o] || 0, ramp: { manual: 'slow', selfhelp: 'slow', workflow: 'now', silent: 'now' },
    apply: e => { e.teamsFixed = true; }, friction: { silent: [['Teams closed in the middle of a call when the cache was cleared', 3]] },
    nql: 'execution.crashes during past 7d\n| where binary.name == "ms-teams.exe"\n| summarize crashes = number_of_crashes.sum() by device.name\n| sort crashes desc', ra: 'Clear Microsoft Teams Cache (Library pack: MS Teams management)', camp: 'Permission: "Teams has crashed several times today. Can we clear its cache? Teams will close for about a minute."', where: 'Nexthink: Workflow (events trigger) + Campaign thinklet + Remote action thinklet' },
  { k: 'outlook', cat: 'apps', t: 'Outlook add-in crashes', target: d => d.outlookBug, tgt: 'Devices with an old Outlook add-in that crashes Outlook',
    why: 'A legacy add-in crashes Outlook several times a week. Outlook down means email down.',
    opts: [['off', 'Off', ''], ['disable', 'Disable the add-in', 'A remote action turns the add-in off now. People lose its button until there is a fix.'], ['update', 'Deploy the fixed version', 'Get the fixed add-in from the vendor and deploy it with Intune: slower, but nobody loses anything.']],
    rate: (o) => o === 'disable' ? 0.95 : o === 'update' ? 0.9 : 0, ramp: { disable: 'now', update: 'vendor' },
    apply: e => { e.outlookFixed = true; }, friction: { disable: [['"The button for our filing add-in has gone from Outlook"', 1]] },
    nql: 'execution.crashes during past 7d\n| where binary.name == "outlook.exe"\n| summarize crashes = number_of_crashes.sum() by device.name\n| sort crashes desc', ra: 'A custom remote action that sets the add-in\'s LoadBehavior to 0 (signed script, run as the user)', camp: '', where: 'Nexthink remote action now; Intune app deployment for the fix' },
  { k: 'driver', cat: 'net', t: 'Wi-Fi driver on EliteBook 840 G9', target: d => d.driverBug, tgt: 'EliteBook 840 G9 laptops on the faulty Wi-Fi driver',
    why: 'One Wi-Fi driver version blue-screens these laptops and drops calls. The vendor has a fixed driver.',
    opts: [['off', 'Off', ''], ['all', 'Push to all at once', 'Deploy the new driver to every affected laptop in one go.'], ['rings', 'Pilot, then rings', 'Ten pilot laptops first, then the rest over two weeks, watching crashes in Nexthink.']],
    rate: (o) => o === 'all' || o === 'rings' ? 0.97 : 0, ramp: { all: 'now', rings: 'rings' },
    apply: e => { e.driverFixed = true; }, friction: { all: [['Laptops lost Wi-Fi after an untested driver push', 4]] },
    nql: 'device_performance.system_crashes during past 7d\n| summarize crashes = number_of_system_crashes.sum() by device.hardware.model\n| sort crashes desc', ra: 'None: deploy the driver with Intune driver updates or Windows Update for Business', camp: '', where: 'Intune (found and measured with Nexthink)' },
  { k: 'defender', cat: 'net', t: 'Antivirus scan time', target: d => d.platform === 'Windows', tgt: 'Windows devices running a full scan at midday',
    why: 'A daily full scan at 12:00 pins the CPU on older laptops right in the working day.',
    opts: [['off', 'Off', ''], ['night', 'Scan when idle', 'Change the Defender scan schedule in Intune to run outside working hours or when the device is idle.']],
    rate: () => 1, ramp: { night: 'now' }, apply: e => { e.defenderNight = true; }, friction: {},
    nql: 'devices\n| with device_performance.events during past 7d\n| compute high_cpu = cpu.duration_with_high_usage.sum()\n| sort high_cpu desc\n| limit 20', ra: 'None: a Defender Antivirus policy in Intune', camp: '', where: 'Intune endpoint security policy (found with Nexthink)' },
  { k: 'wifi', cat: 'net', t: '{city2} office Wi-Fi', target: d => d.site === 'site2' && d.type === 'laptop', tgt: 'Laptops in the {city2} office',
    why: 'The {city2} office has too few access points: signal is weak on the second floor and calls break up.',
    opts: [['off', 'Off', ''], ['upgrade', 'Upgrade the access points', 'Survey and add access points. A facilities project with a one-off cost.']],
    rate: () => 1, ramp: { upgrade: 'late' }, apply: e => { e.wifiUp = 12; }, friction: {}, cost: { upgrade: X => X.wifi },
    nql: 'connectivity.events during past 7d\n| where wifi.signal_strength < -70dBm\n| summarize devices = device.count() by device.location.site', ra: 'Get Wi-Fi signal strength (to measure)', camp: '', where: 'Facilities and network team (found and proved with Nexthink)' },
  { k: 'hw', cat: 'hw', t: 'Old devices (2018 models)', target: d => d.old, tgt: '2018 laptops and desktops with 8 GB of memory',
    why: 'Eight-year-old devices with 8 GB of memory are slow to boot and run out of memory with Teams and a browser open.',
    opts: [['off', 'Off', ''], ['ram', 'Upgrade memory to 16 GB', 'A cheap fix for memory. Boots stay slow.'], ['replace', 'Replace them', 'New laptops, set up with Autopilot over a few weeks.'], ['worst', 'Replace the worst only', 'Replace devices with a Frustrating technology score; upgrade memory on the rest.']],
    rate: () => 1, ramp: { ram: 'slow', replace: 'project', worst: 'project' },
    apply: (e, o, w, d) => { if (o === 'ram') e.ramUp = true; else if (o === 'replace') e.replaced = true; else if (o === 'worst') { if (d.base < 31) e.replaced = true; else e.ramUp = true; } },
    friction: { replace: [['A morning lost setting up a new laptop', 1]], worst: [['A morning lost setting up a new laptop', 1]] },
    cost: { ram: (X, n) => n.ram * X.ram, replace: (X, n) => n.all * X.laptop, worst: (X, n) => n.worst * X.laptop + (n.ram - n.worstRam) * X.ram },
    nql: 'devices during past 7d\n| where hardware.memory <= 8GB\n| summarize devices = count() by hardware.model', ra: 'None: a hardware project', camp: '', where: 'Procurement and Autopilot (targeted with Nexthink data)' },
  { k: 'win11', cat: 'hw', t: 'Windows 10 devices', target: d => d.win10 && d.eligible, tgt: 'Windows 10 devices that can run Windows 11',
    why: 'Windows 10 support ended on 14 October 2025. Eligible devices should move to Windows 11; the rest need replacing or Extended Security Updates.',
    opts: [['off', 'Off', ''], ['upgrade', 'Upgrade in the day', 'A feature update installs during working hours: about an hour of downtime each.'], ['comms', 'Upgrade, people pick the time', 'A campaign lets people schedule the upgrade for the evening or lunch.']],
    rate: () => 0.9, ramp: { upgrade: 'slow', comms: 'slow' }, apply: e => { e.win11 = true; }, friction: { upgrade: [['A Windows 11 upgrade ran in the middle of the working day', 2]] },
    nql: 'devices during past 7d\n| where operating_system.name == "Windows 10 Enterprise 22H2"\n| list name, hardware.model', ra: 'None: an Intune feature update policy (Library: Windows 11 readiness and migration)', camp: 'Schedule: "Your laptop is ready for Windows 11. Pick when to upgrade: tonight, lunchtime or now."', where: 'Intune feature updates + Nexthink campaign and readiness pack' },
  { k: 'survey', cat: 'people', t: 'Sentiment survey', target: () => true, tgt: 'Everyone',
    why: 'The DEX score is Technology plus Sentiment. Without asking people, you only see half the picture.',
    opts: [['off', 'Off', ''], ['quarterly', 'Quarterly, 3 questions', 'A short survey every quarter.'], ['monthly', 'Monthly, 6 questions', 'A longer survey every month.'], ['weekly', 'Weekly pulse', 'A survey every week.']],
    rate: () => 1, ramp: {}, apply: () => { }, friction: { monthly: [['Survey fatigue: fewer people answer', 1]], weekly: [['Too many surveys: people start ignoring IT notifications', 3]] },
    nql: 'campaign.responses during past 30d\n| summarize responses = count() by state', ra: '', camp: 'DEX survey: "How satisfied are you with your laptop and IT tools?" plus two follow-ups (Library: Digital Experience Score pack)', where: 'Nexthink: Campaigns (scheduled)' },
  { k: 'comms', cat: 'people', t: '"You said, we did" updates', target: () => true, tgt: 'Everyone',
    why: 'People rate IT higher when they hear what was fixed. Promising fixes that never land does the opposite.',
    opts: [['off', 'Off', ''], ['on', 'Monthly update', 'A non-urgent campaign notification: what we fixed this month and what is next.']],
    rate: () => 1, ramp: {}, apply: () => { }, friction: {}, nql: '', ra: '', camp: 'Notification: "You told us laptops were slow to start. This month we sped up sign-in by removing apps that started on their own."', where: 'Nexthink: Campaigns' },
  { k: 'alerts', cat: 'ops', t: 'Monitors and alerts', target: () => true, tgt: 'The whole estate',
    why: 'Problems arrive without warning: a bad update, a broken driver. In week 3 of this simulation, a Patch Tuesday update starts crashing Outlook.',
    opts: [['off', 'None', 'You find out from tickets.'], ['builtin', 'Built-in monitors', 'System and Library monitors email the team when crashes rise.'], ['tuned', 'Tuned monitors and a workflow', 'A custom monitor on Outlook crashes triggers a workflow that pauses the update ring and tells affected people.']],
    rate: () => 1, ramp: {}, apply: () => { }, friction: {}, nql: 'execution.crashes during past 1d\n| where binary.name == "outlook.exe"\n| summarize crashes = number_of_crashes.sum() by 1h', ra: '', camp: 'Notification: "We know Outlook is crashing after this week\'s update. A fix is on its way: no need to call."', where: 'Nexthink: Alerts and Diagnostics + Workflows' }
];
const ACTION = k => ACTIONS.find(a => a.k === k);
const PLAY_DEFAULT = Object.fromEntries(ACTIONS.map(a => [a.k, 'off']));
const PLAY_PRESETS = {
  none: { t: 'Do nothing', s: 'The starting point: see where the score loses points.', v: {} },
  quick: { t: 'Quick wins, no spend', s: 'Fixes that cost nothing but configuration, done safely.', v: { restart: 'consent', disk: 'scheduled', startup: 'comms', script: 'fix', teams: 'workflow', defender: 'night', survey: 'quarterly', comms: 'on', alerts: 'builtin' } },
  balanced: { t: 'Balanced programme', s: 'Quick wins plus targeted spend and careful rollouts.', v: { restart: 'consent', disk: 'scheduled', startup: 'comms', script: 'fix', teams: 'workflow', outlook: 'update', driver: 'rings', defender: 'night', wifi: 'upgrade', hw: 'worst', win11: 'comms', survey: 'quarterly', comms: 'on', alerts: 'tuned' } },
  rush: { t: 'Everything, fast', s: 'Maximum change in the shortest time, with no asking. See what it does to people.', v: { restart: 'force', disk: 'scheduled', startup: 'disable', script: 'fix', teams: 'silent', outlook: 'disable', driver: 'all', defender: 'night', wifi: 'upgrade', hw: 'replace', win11: 'upgrade', survey: 'weekly', comms: 'off', alerts: 'builtin' } }
};
const playFill = v => Object.assign({}, PLAY_DEFAULT, v || {});
function presetPlay(p) { return typeof p === 'string' ? playFill((PLAY_PRESETS[p] || PLAY_PRESETS.none).v) : playFill(p); }

// ---------- The simulation ----------
const WEEKS = 7; // week 0 = today, then six weeks
function fleetCounts(F) { const old = F.filter(d => d.old); const worst = old.filter(d => d.base < 31); return { all: old.length, ram: old.filter(d => d.ram <= 8).length, worst: worst.length, worstRam: worst.filter(d => d.ram <= 8).length }; }
function simulate(P, C) {
  P = playFill(P); const F = makeFleet(C); const X = EXAMPLES[C.key];
  F.forEach(d => { if (d.base == null) d.base = techScore(metrics(d, {})).tech; });
  const week = [], fixedBy = {};
  const fr = []; ACTIONS.forEach(a => { (a.friction[P[a.k]] || []).forEach(x => fr.push({ a: a.k, t: x[0], sev: x[1] })); });
  const fsum = fr.reduce((s, x) => s + x.sev, 0);
  const active = ACTIONS.filter(a => P[a.k] !== 'off' && !['survey', 'comms', 'alerts'].includes(a.k) && !(a.k === 'startup' && P[a.k] === 'report')).length;
  const surv = P.survey; const measured = surv !== 'off';
  const sentAdj = (surv === 'monthly' ? -3 : surv === 'weekly' ? -8 : 0) + (P.comms === 'on' ? (active >= 3 ? 5 : -2) : 0) - fsum * 1.5;
  for (let w = 0; w < WEEKS; w++) {
    let sumDex = 0, sumTech = 0, sumSent = 0; const imp = {}; NODES.forEach(n => { imp[n.k] = 0; });
    const inc = w === 3 ? (P.alerts === 'tuned' ? 0.6 : P.alerts === 'builtin' ? 1.6 : 2.6) : w === 4 && P.alerts === 'off' ? 1.8 : 0;
    const rows = F.map(d => {
      const e = {};
      ACTIONS.forEach((a, ai) => { const o = P[a.k]; if (o === 'off' || !a.target(d)) return; const rp = RAMP[a.ramp[o]]; if (!rp) return; const rate = a.rate(o, d); if (d.u[ai] < rate * rp[w]) { a.apply(e, o, w, d); fixedBy[a.k] = fixedBy[a.k] || new Set(); fixedBy[a.k].add(d.i); } });
      if (inc && d.platform === 'Windows' && d.u[15] < 0.3) e.incident = inc;
      const m = metrics(d, e); const t = techScore(m);
      const sent = clampN(Math.round(0.4 * d.rating * 10 + 0.6 * t.tech + (w > 0 ? sentAdj * Math.min(1, w / 2) : 0)), 0, 100);
      const dex = measured && w > 0 ? Math.round(0.7 * t.tech + 0.3 * sent) : t.tech;
      sumDex += dex; sumTech += t.tech; sumSent += sent; NODES.forEach(n => { imp[n.k] += t.pen[n.k]; });
      return { d, m, tech: t.tech, pen: t.pen, sent, dex };
    });
    const N = F.length; NODES.forEach(n => { imp[n.k] = +(imp[n.k] / N).toFixed(1); });
    week.push({ dex: +(sumDex / N).toFixed(1), tech: +(sumTech / N).toFixed(1), sent: +(sumSent / N).toFixed(1), imp, rows });
  }
  const before = week[0], after = week[WEEKS - 1];
  const tickets = rows => Math.round(rows.reduce((s, r) => { const m = r.m; return s + m.crash * 0.2 + m.sys * 1.6 + (m.boot > 120 || m.logon > 60 ? 0.12 : (m.boot > 60 || m.logon > 30) ? 0.04 : 0) + (m.mem > 90 ? 0.05 : 0) + (m.free < 5 ? 0.25 : m.free < 10 ? 0.1 : 0) + (m.poor > 12 ? 0.12 : m.poor > 5 ? 0.04 : 0); }, 0));
  const lost = rows => rows.reduce((s, r) => { const m = r.m; const boots = m.uptime > 7 ? 0.5 : 3; return s + (m.boot ? boots * m.boot / 60 : 0) + (m.logon ? 5 * m.logon / 60 : 0) + m.crash * 3 + m.sys * 10 + m.cpu * 5 * 0.3 + (m.mem > 90 ? 10 : m.mem > 80 ? 4 : 0) + m.poor * 0.48 + (m.wifi != null && m.wifi < -70 ? 5 : 0); }, 0);
  const tb = tickets(before.rows), ta = tickets(after.rows) + Math.round(fsum * 3);
  const hoursSaved = Math.max(0, Math.round((lost(before.rows) - lost(after.rows)) * 4.33 / 60));
  const n = fleetCounts(F); let cost = 0; const costs = [];
  ACTIONS.forEach(a => { const o = P[a.k]; if (a.cost && a.cost[o]) { const v = Math.round(a.cost[o](X, n)); cost += v; costs.push([a.k, v]); } });
  const w10left = after.rows.filter(r => r.m.w10).length;
  const incidentDip = +(Math.max(0, week[2].dex - week[3].dex)).toFixed(1);
  const fixed = {}; Object.keys(fixedBy).forEach(k => { fixed[k] = fixedBy[k].size; });
  return { P, week, before, after, fr, fsum, measured, cost, costs, ticketsBefore: tb, ticketsAfter: ta, ticketsAvoided: tb - ta, hoursSaved, w10left, incidentDip, fixed, counts: n };
}
// Devices an action would target, for the playbook cards.
function targetCount(a, C) { return makeFleet(C).filter(a.target).length; }
const SIM_CACHE = {};
function simCached(P, C) { const k = C.key + JSON.stringify(playFill(P)); if (!SIM_CACHE[k]) { const ks = Object.keys(SIM_CACHE); if (ks.length > 40) delete SIM_CACHE[ks[0]]; SIM_CACHE[k] = simulate(P, C); } return SIM_CACHE[k]; }
