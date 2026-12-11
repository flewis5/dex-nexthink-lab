// ---- nqlengine.js ----
// A small NQL interpreter over the simulated fleet: enough of the real syntax to learn with (table, time frame, where, with/include + compute, summarize ... by, list, sort, limit).
// Field and table names follow the Nexthink NQL data model. The data is a seven-day summary of the lab fleet as it is today.
const GB = 1073741824, MB = 1048576;
const BIN = { teams: 'ms-teams.exe', outlook: 'outlook.exe', edge: 'msedge.exe', excel: 'excel.exe' };
const NQL_CACHE = {};
function nqlData(C) {
  if (NQL_CACHE[C.key]) return NQL_CACHE[C.key];
  const F = makeFleet(C); const sim = simulate({}, C); const W0 = sim.week[0].rows;
  const dev = {}, usr = {}; const T = { devices: [], users: [], 'device_performance.events': [], 'device_performance.boots': [], 'device_performance.system_crashes': [], 'session.logins': [], 'execution.crashes': [], 'connectivity.events': [], 'collaboration.sessions': [], 'dex.scores': [] };
  W0.forEach(r => {
    const d = r.d, m = r.m; const win = d.platform === 'Windows';
    const D = { name: d.name, 'hardware.manufacturer': MODEL(d.m).maker, 'hardware.model': MODEL(d.m).name, 'hardware.type': d.type, 'hardware.memory': d.ram * GB,
      'operating_system.platform': d.platform, 'operating_system.name': win ? (d.win10 ? 'Windows 10 Enterprise 22H2' : 'Windows 11 Enterprise 24H2') : 'macOS',
      'boot.days_since_last_full_boot': m.uptime, 'boot.last_full_boot_duration': m.boot, 'location.site': siteName(d, C), 'location.country': C.label, entity: d.dept,
      'connectivity.last_connectivity_type': d.type === 'laptop' ? 'WiFi' : 'Ethernet' };
    const U = { name: d.user, upn: d.user + '@' + C.dom, 'ad.department': d.dept, 'ad.office': siteName(d, C), is_person: true };
    dev[d.name] = D; usr[d.user] = U; T.devices.push(D); T.users.push(U);
    const link = { _d: d.name, _u: d.user };
    T['device_performance.events'].push(Object.assign({ cpu_usage: Math.round(8 + m.cpu * 0.6), 'cpu.duration_with_high_usage': m.cpu * 60 * 5, used_memory: Math.round(m.mem / 100 * m.ram * GB), installed_memory: m.ram * GB, system_drive_capacity: d.cap * GB, system_drive_free_space: m.free * GB, disk_queue_length: m.dq }, link));
    if (win) {
      T['device_performance.boots'].push(Object.assign({ duration: m.boot, type: 'full_boot', number_of_boots: m.uptime > 7 ? 1 : 3 }, link));
      T['session.logins'].push(Object.assign({ time_until_desktop_is_ready: m.logon, time_until_desktop_is_visible: Math.max(8, m.logon - Math.round(d.bloat * 0.8)), logon_script_duration: d.slowScript ? 24 : 1 + Math.round(d.r[11] * 2), profile_load_duration: 3 + Math.round(d.r[2] * 4), number_of_logins: 5 }, link));
    }
    if (m.sys > 0.1) T['device_performance.system_crashes'].push(Object.assign({ number_of_system_crashes: Math.max(1, Math.round(m.sys * 2)), label: 'DRIVER_IRQL_NOT_LESS_OR_EQUAL', error_code_hexadecimal: '0x000000D1' }, link));
    const add = (b, n) => { if (n > 0) T['execution.crashes'].push(Object.assign({ 'binary.name': b, number_of_crashes: n, crash_on_start: false }, link)); };
    add(BIN.teams, d.teamsBug ? Math.round(3 + 4 * d.r[6]) : 0); add(BIN.outlook, d.outlookBug ? Math.round(2 + 3 * d.r[7]) : 0); add(BIN.edge, d.r[5] > 0.82 ? 1 : 0); add(BIN.excel, d.r[5] < 0.06 ? 1 : 0);
    if (m.wifi != null) T['connectivity.events'].push(Object.assign({ 'wifi.signal_strength': m.wifi, 'wifi.ssid': d.site === 'home' ? 'HOME' : 'CORP', 'primary_physical_adapter.type': 'WiFi' }, link));
    const poor = Math.round(8 * m.poor / 100 + d.r[11] * 0.6); for (let k = 0; k < 8; k++) T['collaboration.sessions'].push(Object.assign({ 'call.quality': k < poor ? 'poor' : 'good', application: 'Microsoft Teams' }, link));
    const S = { value: r.dex, 'technology.value': r.tech };
    NODES.forEach(n => { S['endpoint.' + n.k + '_value'] = Math.round(100 * (1 - r.pen[n.k] / n.w)); S['endpoint.' + n.k + '_score_impact'] = +r.pen[n.k].toFixed(1); });
    T['dex.scores'].push(Object.assign(S, link));
  });
  NQL_CACHE[C.key] = { T, dev, usr }; return NQL_CACHE[C.key];
}
const NQL_TABLES = { devices: 'Devices and their properties', users: 'Users and Entra ID attributes', 'device_performance.events': 'CPU, memory, disk (seven-day averages per device)', 'device_performance.boots': 'Boots (Windows)', 'device_performance.system_crashes': 'Blue screens', 'session.logins': 'Logons (Windows)', 'execution.crashes': 'App crashes', 'connectivity.events': 'Wi-Fi signal (laptops)', 'collaboration.sessions': 'Teams calls', 'dex.scores': 'DEX scores per employee' };
const UNIT = { 'hardware.memory': 'bytes', used_memory: 'bytes', installed_memory: 'bytes', system_drive_capacity: 'bytes', system_drive_free_space: 'bytes', 'boot.last_full_boot_duration': 'dur', duration: 'dur', time_until_desktop_is_ready: 'dur', time_until_desktop_is_visible: 'dur', logon_script_duration: 'dur', profile_load_duration: 'dur', 'cpu.duration_with_high_usage': 'dur', 'wifi.signal_strength': 'dbm', cpu_usage: 'pct' };
function nqlFields(table, C) {
  const { T } = nqlData(C); const row = T[table] && T[table][0]; if (!row) return [];
  const own = Object.keys(row).filter(k => k[0] !== '_');
  if (table === 'devices' || table === 'users') return own;
  return own.concat(['device.name', 'device.hardware.model', 'device.location.site', 'device.operating_system.platform', 'user.name', 'user.ad.department']);
}
class NqlError extends Error { }
function nqlParseValue(raw) {
  const s = raw.trim();
  if (/^".*"$/.test(s) || /^'.*'$/.test(s)) return { v: s.slice(1, -1), str: true };
  if (/^(true|false)$/i.test(s)) return { v: s.toLowerCase() === 'true' };
  const m = s.match(/^(-?\d+(?:\.\d+)?)\s*(ms|s|min|h|d|b|kb|mb|gb|tb|dbm|%)?$/i);
  if (m) { const n = parseFloat(m[1]); const u = (m[2] || '').toLowerCase(); const mul = { ms: 0.001, s: 1, min: 60, h: 3600, d: 86400, b: 1, kb: 1024, mb: MB, gb: GB, tb: GB * 1024 }[u]; return { v: mul ? n * mul : n, unit: u }; }
  if (/^[A-Za-z_][\w.-]*$/.test(s)) return { v: s, bare: true };
  throw new NqlError('I could not read the value ' + s + '. Put text in double quotes, for example "outlook.exe".');
}
// Split on a keyword outside quotes, ignoring case.
function splitTop(s, re) { const out = []; let cur = '', q = null; const words = s.split(/(\s+)/); for (const w of words) { for (const ch of w) if ((ch === '"' || ch === "'") && (!q || q === ch)) q = q ? null : ch; if (!q && re.test(w.trim()) && w.trim()) { out.push(cur); cur = ''; } else cur += w; } out.push(cur); return out.map(x => x.trim()); }
function nqlCond(src, resolve) {
  const ors = splitTop(src, /^or$/i);
  const groups = ors.map(o => splitTop(o, /^and$/i).map(c => {
    const m = c.match(/^(.+?)\s*(==|!=|<=|>=|<|>|=)\s*(.+)$/); if (!m) throw new NqlError('A condition needs a field, an operator and a value, for example: hardware.memory <= 8GB. I could not read: ' + c);
    const f = m[1].trim().replace(/\.(avg|sum|max|min)(\(\))?$/, ''); const op = m[2] === '=' ? '==' : m[2]; const val = nqlParseValue(m[3]);
    resolve(f); return { f, op, val };
  }));
  return row => groups.some(g => g.every(({ f, op, val }) => {
    let x = resolve(f)(row); let y = val.v;
    if (x == null) return op === '!=';
    if (typeof x === 'string' || typeof y === 'string') { x = String(x).toLowerCase(); y = String(y).toLowerCase(); }
    switch (op) { case '==': return x === y; case '!=': return x !== y; case '<': return x < y; case '<=': return x <= y; case '>': return x > y; case '>=': return x >= y; }
    return false;
  }));
}
function nqlRun(q, C) {
  const { T, dev, usr } = nqlData(C);
  const text = String(q || '').replace(/\/\*[\s\S]*?\*\//g, ' ').trim();
  if (!text) throw new NqlError('Type a query first. Every query starts with a table, for example: devices during past 7d');
  const parts = splitPipes(text);
  const head = parts.shift().trim();
  const hm = head.match(/^([a-z_]+(?:\.[a-z_]+)?)(?:\s+(?:during\s+)?past\s+(\d+)\s*(min|h|d))?\s*$/i);
  if (!hm) throw new NqlError('Start with a table name and an optional time frame, for example: execution.crashes during past 7d');
  const table = hm[1].toLowerCase();
  if (!T[table]) throw new NqlError('There is no table called ' + table + ' in this lab. Try one of: ' + Object.keys(T).join(', ') + '.');
  if (hm[2] && hm[3] === 'd' && +hm[2] > 30) throw new NqlError('This lab keeps 30 days of event data. Use a time frame of 30 days or less.');
  let rows = T[table].map(r => Object.assign({}, r)); let cols = null; let computed = {}; let joined = null; const notes = [];
  const base = table === 'devices' || table === 'users';
  const resolve = f => {
    if (computed[f] !== undefined || (rows[0] && f in rows[0] && f[0] !== '_')) return r => r[f];
    if (f.startsWith('device.') && !base) { const k = f.slice(7); if (k === 'name' || k in T.devices[0]) return r => k === 'name' ? r._d : (dev[r._d] || {})[k]; }
    if (f.startsWith('user.') && !base) { const k = f.slice(5); if (k === 'name' || k in T.users[0]) return r => k === 'name' ? r._u : (usr[r._u] || {})[k]; }
    if (T[table][0] && f in T[table][0] && f[0] !== '_') return r => r[f];
    const all = nqlFields(table, C).concat(Object.keys(computed)); const near = all.filter(x => x.includes(f.split('.').pop()) || f.includes(x.split('.').pop())).slice(0, 4);
    throw new NqlError('The field ' + f + ' is not in ' + table + (near.length ? '. Did you mean ' + near.join(', ') + '?' : '. Fields here include: ' + all.slice(0, 8).join(', ') + '.'));
  };
  for (const p of parts) {
    const m = p.trim().match(/^(\w+)\s*([\s\S]*)$/); if (!m) throw new NqlError('Each step after a pipe starts with a keyword such as where or summarize.'); const kw = m[1].toLowerCase(); const rest = m[2].trim();
    if (kw === 'where') { const fn = nqlCond(rest, resolve); rows = rows.filter(fn); }
    else if (kw === 'with' || kw === 'include') {
      if (!base) throw new NqlError('Use with or include after devices or users, to join event data to each device.');
      const jm = rest.match(/^([a-z_]+\.[a-z_]+)(?:\s+(?:during\s+)?past\s+(\d+)\s*(min|h|d))?$/i); if (!jm || !T[jm[1]]) throw new NqlError('After ' + kw + ', name an event table, for example: with device_performance.events during past 7d');
      joined = jm[1]; const key = table === 'devices' ? '_d' : '_u'; const idx = {}; T[joined].forEach(e => { (idx[e[key]] = idx[e[key]] || []).push(e); });
      rows.forEach(r => { r._ev = idx[table === 'devices' ? r.name : r.name] || []; });
      if (kw === 'with') rows = rows.filter(r => r._ev.length);
    }
    else if (kw === 'compute') {
      if (!joined) throw new NqlError('compute works on joined events: add | with <event table> before it.');
      splitComma(rest).forEach(c => { const cm = c.match(/^(\w+)\s*=\s*(.+)$/); if (!cm) throw new NqlError('Write compute as name = field.function(), for example: free_space = system_drive_free_space.avg()');
        const agg = nqlAgg(cm[2], joined, f => { if (!(f in T[joined][0])) throw new NqlError('The field ' + f + ' is not in ' + joined + '.'); return e => e[f]; }); computed[cm[1]] = 1; rows.forEach(r => { r[cm[1]] = agg(r._ev); }); });
    }
    else if (kw === 'summarize') {
      const sm = rest.match(/^([\s\S]+?)(?:\s+by\s+([\s\S]+))?$/i); const by = sm[2] ? splitComma(sm[2]) : [];
      if (by.some(b => /^\d+\s*(min|h|d)$/i.test(b))) throw new NqlError('This lab holds one seven-day summary per device, so time buckets such as by 1d are not available here. Remove the time bucket; in Nexthink it draws a line chart.');
      const aggs = splitComma(sm[1]).map(c => { const cm = c.match(/^(\w+)\s*=\s*(.+)$/); if (!cm) throw new NqlError('Write summarize as name = function, for example: total = count()'); return [cm[1], nqlAgg(cm[2], table, resolve)]; });
      const byFns = by.map(b => [b, resolve(b)]); const groups = new Map();
      rows.forEach(r => { const k = JSON.stringify(byFns.map(b => b[1](r))); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); });
      rows = [...groups.entries()].map(([k, g]) => { const o = {}; JSON.parse(k).forEach((v, i) => { o[byFns[i][0]] = v; }); aggs.forEach(([n, fn]) => { o[n] = fn(g); }); return o; });
      if (!by.length && !rows.length) { const o = {}; aggs.forEach(([n, fn]) => { o[n] = fn([]); }); rows = [o]; }
      computed = {}; aggs.forEach(a => { computed[a[0]] = 1; }); by.forEach(b => { computed[b] = 1; }); cols = by.concat(aggs.map(a => a[0]));
      const keep = cols.slice(); rows.forEach(r => { Object.keys(r).forEach(k => { if (!keep.includes(k)) delete r[k]; }); });
      joined = null;
    }
    else if (kw === 'list') { cols = splitComma(rest); cols.forEach(c => resolve(c)); rows = rows.map(r => { const o = {}; cols.forEach(c => { o[c] = resolve(c)(r); }); return Object.assign(o, { _d: r._d || (table === 'devices' ? r.name : undefined), _u: r._u }); }); computed = {}; cols.forEach(c => { computed[c] = 1; }); }
    else if (kw === 'sort') { const sm = rest.match(/^([\w.]+)(?:\s+(asc|desc))?$/i); if (!sm) throw new NqlError('Write sort as: sort field desc'); const fn = resolve(sm[1]); const dir = (sm[2] || 'asc').toLowerCase() === 'desc' ? -1 : 1; rows.sort((a, b) => { const x = fn(a), y = fn(b); return (x > y ? 1 : x < y ? -1 : 0) * dir; }); }
    else if (kw === 'limit') { const n = parseInt(rest, 10); if (!(n > 0)) throw new NqlError('limit needs a number, for example: limit 10'); rows = rows.slice(0, n); }
    else throw new NqlError('The lab understands where, with, include, compute, summarize, list, sort and limit. I do not know ' + kw + '.');
  }
  if (!cols) cols = base ? (table === 'devices' ? ['name', 'hardware.model', 'operating_system.name', 'location.site'] : ['name', 'ad.department', 'ad.office']).concat(Object.keys(computed)) : ['device.name'].concat(Object.keys(T[table][0]).filter(k => k[0] !== '_').slice(0, 3)).concat(Object.keys(computed));
  const out = rows.map(r => cols.map(c => { if (c in r) return r[c]; try { return resolve(c)(r); } catch (e) { return null; } }));
  return { table, cols, rows: out, count: out.length, notes };
}
function splitPipes(s) { const out = []; let cur = '', q = null; for (const ch of s) { if ((ch === '"' || ch === "'") && (!q || q === ch)) q = q ? null : ch; if (ch === '|' && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.filter(x => x.trim()); }
function splitComma(s) { const out = []; let cur = '', depth = 0, q = null; for (const ch of s) { if ((ch === '"' || ch === "'") && (!q || q === ch)) q = q ? null : ch; if (!q && ch === '(') depth++; if (!q && ch === ')') depth--; if (ch === ',' && !depth && !q) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; }
function nqlAgg(expr, table, resolve) {
  const e = expr.trim();
  if (/^count\(\)$/i.test(e)) return g => g.length;
  const ci = e.match(/^countif\((.+)\)$/i); if (ci) { const fn = nqlCond(ci[1], resolve); return g => g.filter(fn).length; }
  const m = e.match(/^([\w.]+)\.(count|sum|avg|max|min)\(\)$/i);
  if (!m) throw new NqlError('Use an aggregate such as count(), countif(condition), field.sum(), field.avg(), field.max(), field.min() or device.count(). I could not read: ' + e);
  const fn = m[2].toLowerCase(); const f = m[1];
  if (fn === 'count') { const get = resolve(f === 'device' ? 'device.name' : f === 'user' ? 'user.name' : f); return g => new Set(g.map(get)).size; }
  const get = resolve(f);
  return g => { const v = g.map(get).filter(x => typeof x === 'number'); if (!v.length) return null; if (fn === 'sum') return +v.reduce((a, b) => a + b, 0).toFixed(2); if (fn === 'avg') return +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2); return fn === 'max' ? Math.max(...v) : Math.min(...v); };
}
// Show values the way Nexthink does: sizes in GB or MB, durations in seconds or minutes.
function nqlFmt(col, v) {
  if (v == null) return '-'; if (typeof v === 'boolean') return v ? 'true' : 'false'; if (typeof v !== 'number') return String(v);
  const base = col.replace(/^device\./, ''); const u = UNIT[base] || (/free_space|memory|capacity/.test(col) ? 'bytes' : /duration|time_until|logon|boot/.test(col) && v > 0 ? 'dur' : null);
  if (u === 'bytes') return v >= GB ? (v / GB).toFixed(1) + ' GB' : (v / MB).toFixed(0) + ' MB';
  if (u === 'dur') return v >= 120 ? (v / 60).toFixed(1) + ' min' : Math.round(v) + ' s';
  if (u === 'dbm') return v + ' dBm';
  return Number.isInteger(v) ? String(v) : String(+v.toFixed(2));
}
// Compare a learner's result with the reference result for a task.
function nqlMatch(user, ref, mode) {
  if (!user) return false;
  if (mode === 'count') return user.count === ref.count;
  if (mode === 'value') { const a = user.rows[0] && user.rows[0][user.rows[0].length - 1], b = ref.rows[0] && ref.rows[0][ref.rows[0].length - 1]; return user.count === 1 && typeof a === 'number' && Math.abs(a - b) < 0.06 * Math.max(1, Math.abs(b)); }
  if (mode === 'groups') { if (user.count !== ref.count) return false; const key = r => String(r[0]).toLowerCase(); const um = new Map(user.rows.map(r => [key(r), r[r.length - 1]])); return ref.rows.every(r => um.has(key(r)) && Math.abs((um.get(key(r)) || 0) - r[r.length - 1]) < 0.06 * Math.max(1, Math.abs(r[r.length - 1]))); }
  if (mode === 'first') { return user.count === ref.count && ref.rows.every((r, i) => String(user.rows[i] && user.rows[i][0]).toLowerCase() === String(r[0]).toLowerCase()); }
  // set: same rows, compared by the first column (device or user name)
  if (user.count !== ref.count) return false; const s = new Set(user.rows.map(r => String(r[0]).toLowerCase())); return ref.rows.every(r => s.has(String(r[0]).toLowerCase()));
}

// Guided NQL tasks. Each is checked by running your query and comparing the result with the reference answer.
const NQL_TRACKS = [
  { id: 'a', t: 'First queries', tasks: [
    { id: 'a1', t: 'List every device', ask: 'Show every device the Collector reports.', hint: 'A query can be just a table name. Add a time frame to see devices active in that window.', ref: 'devices during past 7d', mode: 'count', learn: 'Every NQL query starts with a table. The devices table holds one row per device with its hardware, OS and location.' },
    { id: 'a2', t: 'Only the Macs', ask: 'List the name and model of every macOS device.', hint: 'Filter with where, then choose columns with list. The platform field is operating_system.platform.', ref: 'devices during past 7d\n| where operating_system.platform == macOS\n| list name, hardware.model', mode: 'set', learn: 'where filters rows; list picks the columns. Values such as macOS or Windows can be written without quotes.' },
    { id: 'a3', t: 'How many of each model?', ask: 'Count the devices for each hardware model.', hint: 'summarize with count(), grouped by hardware.model.', ref: 'devices during past 7d\n| summarize devices = count() by hardware.model', mode: 'groups', learn: 'summarize ... by turns rows into totals per group: the basis of every dashboard widget.' },
    { id: 'a4', t: 'Who never restarts?', ask: 'List devices not fully restarted for more than 7 days, longest first.', hint: 'The field is boot.days_since_last_full_boot. Sort it descending.', ref: 'devices during past 7d\n| where boot.days_since_last_full_boot > 7\n| list name, boot.days_since_last_full_boot\n| sort boot.days_since_last_full_boot desc', mode: 'set', learn: 'This list is exactly the target for a restart campaign.' },
    { id: 'a5', t: 'Laptops short on memory', ask: 'Find laptops with 8 GB of memory or less.', hint: 'Combine two conditions with and. Memory is hardware.memory and you can write sizes as 8GB.', ref: 'devices during past 7d\n| where hardware.type == laptop and hardware.memory <= 8GB\n| list name, hardware.model', mode: 'set', learn: 'NQL understands units: 8GB, 2000MB, 60s, 2min.' } ] },
  { id: 'b', t: 'Find the problems', tasks: [
    { id: 'b1', t: 'Nearly full drives', ask: 'List devices with less than 10 GB free on the system drive, using the average over the last 7 days.', hint: 'Join events to devices with with, then compute free_space = system_drive_free_space.avg() and filter on it.', ref: 'devices\n| with device_performance.events during past 7d\n| compute free_space = system_drive_free_space.avg()\n| where free_space < 10GB\n| list name, free_space', mode: 'set', learn: 'with joins an event table to each device; compute turns the events into one value per device.' },
    { id: 'b2', t: 'Slow logons', ask: 'List Windows logons that took more than 60 seconds to reach a ready desktop, with the device and user.', hint: 'Use session.logins and the field time_until_desktop_is_ready. Refer to the device as device.name.', ref: 'session.logins during past 7d\n| where time_until_desktop_is_ready > 60s\n| list device.name, user.name, time_until_desktop_is_ready', mode: 'set', learn: 'Event tables link to their device and user: device.name, user.name, user.ad.department.' },
    { id: 'b3', t: 'Which apps crash most?', ask: 'Total the crashes for each app (binary) and put the worst first.', hint: 'execution.crashes has number_of_crashes. Sum it by binary.name, then sort.', ref: 'execution.crashes during past 7d\n| summarize crashes = number_of_crashes.sum() by binary.name\n| sort crashes desc', mode: 'groups', learn: 'Sum the count field, not count(): one row can hold several crashes.' },
    { id: 'b4', t: 'Blue screens by model', ask: 'Total system crashes for each hardware model.', hint: 'Use device_performance.system_crashes and group by device.hardware.model.', ref: 'device_performance.system_crashes during past 7d\n| summarize crashes = number_of_system_crashes.sum() by device.hardware.model\n| sort crashes desc', mode: 'groups', learn: 'Grouping by model turns scattered blue screens into one driver problem.' },
    { id: 'b5', t: 'Weak Wi-Fi by site', ask: 'Count devices with a Wi-Fi signal weaker than -70 dBm at each site.', hint: 'connectivity.events has wifi.signal_strength (closer to 0 is better). Count devices with device.count() by device.location.site.', ref: 'connectivity.events during past 7d\n| where wifi.signal_strength < -70\n| summarize devices = device.count() by device.location.site', mode: 'groups', learn: 'A cluster at one site points to the building, not the laptops.' } ] },
  { id: 'c', t: 'Prioritise with the DEX score', tasks: [
    { id: 'c1', t: 'The fleet DEX score', ask: 'Work out the average DEX score across all employees.', hint: 'dex.scores has a value field. Average it with value.avg().', ref: 'dex.scores during past 24h\n| summarize dex = value.avg()', mode: 'value', learn: 'Nexthink recommends averaging per-employee scores to get a population score.' },
    { id: 'c2', t: 'The ten unhappiest', ask: 'List the 10 employees with the lowest DEX score, lowest first.', hint: 'Sort value ascending, limit 10, and list user.name and value.', ref: 'dex.scores during past 24h\n| sort value asc\n| limit 10\n| list user.name, value', mode: 'first', learn: 'Start investigations with the people who suffer most.' },
    { id: 'c3', t: 'What logons cost the score', ask: 'Find the average points the score loses to logon speed.', hint: 'The impact fields end in _score_impact, for example endpoint.logon_speed_score_impact.', ref: 'dex.scores during past 24h\n| summarize logon_impact = endpoint.logon_speed_score_impact.avg()', mode: 'value', learn: 'Score impact tells you which fix buys the most points.' },
    { id: 'c4', t: 'Scores by department', ask: 'Average the DEX score for each department, lowest first.', hint: 'Group by user.ad.department and sort ascending.', ref: 'dex.scores during past 24h\n| summarize dex = value.avg() by user.ad.department\n| sort dex asc', mode: 'groups', learn: 'Department views find local causes, such as one team\'s logon script.' } ] },
  { id: 'd', t: 'Targets for fixes and monitors', tasks: [
    { id: 'd1', t: 'Restart campaign target', ask: 'List Windows devices not restarted for more than 7 days: the target for a restart campaign.', hint: 'Two conditions: operating_system.platform == Windows and boot.days_since_last_full_boot > 7.', ref: 'devices during past 7d\n| where operating_system.platform == Windows and boot.days_since_last_full_boot > 7\n| list name, boot.days_since_last_full_boot', mode: 'set', learn: 'Remote actions and campaigns are targeted with exactly this kind of query.' },
    { id: 'd2', t: 'Teams crash trigger', ask: 'List devices where Teams (ms-teams.exe) crashed 3 or more times.', hint: 'Filter execution.crashes on binary.name and number_of_crashes.', ref: 'execution.crashes during past 7d\n| where binary.name == "ms-teams.exe" and number_of_crashes >= 3\n| list device.name, number_of_crashes', mode: 'set', learn: 'A Scheduled workflow can target exactly these devices. An Events trigger works differently: it reacts to each crash as it arrives, with a simpler query such as execution.crashes | where binary.name == "ms-teams.exe".' },
    { id: 'd3', t: 'The slow logon script', ask: 'Count logons with a logon script over 10 seconds, by department.', hint: 'session.logins has logon_script_duration. Group by user.ad.department.', ref: 'session.logins during past 7d\n| where logon_script_duration > 10s\n| summarize logons = count() by user.ad.department', mode: 'groups', learn: 'One department, one script: a configuration fix, not a hardware one.' },
    { id: 'd4', t: 'Poor calls by device', ask: 'Count poor-quality Teams calls for each device and show the worst 10.', hint: 'collaboration.sessions has call.quality. Use countif(call.quality == poor).', ref: 'collaboration.sessions during past 7d\n| summarize poor_calls = countif(call.quality == poor) by device.name\n| sort poor_calls desc\n| limit 10', mode: 'count', learn: 'countif counts only rows that match: perfect for poor calls or failed runs.' } ] }
];
const NQL_TASKS = NQL_TRACKS.flatMap(t => t.tasks);
