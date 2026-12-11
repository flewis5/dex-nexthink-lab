// ---- arch.js ----
// How Nexthink fits together: devices with the Collector, your instance in one region, the web interface modules, and connectors in and out.
const ARCH_MODS = [['inv', 'Investigations (NQL)'], ['dv', 'Device View'], ['dash', 'Live Dashboards'], ['dx', 'Digital Experience'], ['ra', 'Remote Actions'], ['camp', 'Campaigns'], ['wf', 'Workflows'], ['al', 'Alerts and Diagnostics'], ['apps', 'Applications'], ['lib', 'Nexthink Library']];
function archBoxD(k, x, y, w, h, title, sub, hi, extra) {
  const cls = hi.length ? (hi.includes(k) ? 'ab hi' : 'ab dim') : 'ab';
  return `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text class="abt" x="${x + 12}" y="${y + 22}">${esc(title)}</text>${sub ? `<text class="abs" x="${x + 12}" y="${y + 39}">${esc(sub)}</text>` : ''}${extra || ''}</g>`;
}
function chipD(x, y, w, t, on) { return `<g><rect class="chip ${on ? 'on' : ''}" x="${x}" y="${y}" width="${w}" height="19" rx="9.5"/><text class="abc" x="${x + 9}" y="${y + 13.5}">${esc(t)}</text></g>`; }
function arrowD(x1, y1, x2, y2, cls, label, lx, ly) { return `<path class="al ${cls || ''}" d="M${x1} ${y1} L${x2} ${y2}" marker-end="url(#ah)"/>${label ? `<text class="abs" x="${lx}" y="${ly}">${esc(label)}</text>` : ''}`; }
function dexFigure(id, o) {
  o = o || {}; const hi = o.hi || []; const C = CTRY(); const mods = o.mods || [];
  const defs = `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>`;
  const wide = `<svg class="arch arch-wide" viewBox="0 0 720 400" role="img" aria-label="Devices with the Collector send data to your Nexthink instance, which feeds the web interface modules">${defs}
    ${archBoxD('dev', 10, 108, 206, 200, 'Employee devices', 'Windows and macOS', hi, chipD(22, 164, 182, 'Collector (the agent)', hi.includes('col')) + chipD(22, 190, 182, 'Browser extension', hi.includes('ext')) + `<text class="abs" x="22" y="234">Boots, logons, crashes, CPU,</text><text class="abs" x="22" y="250">memory, Wi-Fi, web apps.</text><text class="abs" x="22" y="272">Never the content of</text><text class="abs" x="22" y="288">emails or documents.</text>`)}
    <text class="abs" x="224" y="166">Outbound</text><text class="abs" x="224" y="181">TLS 443</text>
    ${arrowD(218, 194, 296, 194, 'out')}
    ${arrowD(298, 236, 220, 236, 'thin')}<text class="abs" x="224" y="256">Fixes and</text><text class="abs" x="224" y="271">campaigns</text>
    ${archBoxD('inst', 300, 96, 196, 214, 'Your Nexthink instance', C.region + ' hosting region', hi, chipD(312, 152, 172, 'Data platform', hi.includes('data')) + chipD(312, 178, 172, 'NQL queries', hi.includes('nql')) + chipD(312, 204, 172, 'DEX score (daily)', hi.includes('score')) + `<text class="abs" x="312" y="252">One region you choose.</text><text class="abs" x="312" y="268">Run by Nexthink on AWS.</text>`)}
    ${arrowD(498, 150, 522, 120, 'thin')}
    ${archBoxD('mods', 524, 8, 188, 298, 'Web interface', 'Modules in your licence', hi, ARCH_MODS.map((m, i) => chipD(534, 58 + i * 23.6, 168, m[1], mods.includes(m[0]))).join(''))}
    ${archBoxD('in', 300, 328, 196, 60, 'Connectors in', 'Entra ID, Teams, Zoom', hi)}
    ${arrowD(398, 326, 398, 314, 'thin')}
    ${archBoxD('out', 524, 316, 188, 76, 'Out to other tools', 'ServiceNow (Amplify)', hi, `<text class="abs" x="536" y="371">APIs, Spark and chatbots</text>`)}
    ${arrowD(498, 282, 522, 330, 'thin')}
  </svg>`;
  const tall = `<svg class="arch arch-tall" viewBox="0 0 360 720" role="img" aria-label="Devices with the Collector send data to your Nexthink instance, which feeds the web interface modules">${defs}
    ${archBoxD('dev', 12, 10, 336, 132, 'Employee devices', 'Windows and macOS', hi, chipD(24, 58, 150, 'Collector', hi.includes('col')) + chipD(184, 58, 150, 'Browser extension', hi.includes('ext')) + `<text class="abs" x="24" y="104">Boots, logons, crashes, CPU, memory, Wi-Fi.</text><text class="abs" x="24" y="122">Never email or document content.</text>`)}
    ${arrowD(140, 146, 140, 190, 'out', 'Outbound TLS 443', 150, 172)}
    ${arrowD(250, 190, 250, 148, 'thin')}<text class="abs" x="258" y="166">Fixes and</text><text class="abs" x="258" y="180">campaigns</text>
    ${archBoxD('inst', 12, 194, 336, 150, 'Your Nexthink instance', C.region + ' hosting region, run on AWS', hi, chipD(24, 240, 150, 'Data platform', hi.includes('data')) + chipD(184, 240, 150, 'NQL queries', hi.includes('nql')) + chipD(24, 266, 150, 'DEX score (daily)', hi.includes('score')) + `<text class="abs" x="24" y="318">One region you choose at the start.</text>`)}
    ${arrowD(180, 348, 180, 372, 'thin')}
    ${archBoxD('mods', 12, 376, 336, 168, 'Web interface', 'Modules in your licence', hi, ARCH_MODS.map((m, i) => chipD(i % 2 ? 184 : 24, 412 + Math.floor(i / 2) * 25, 150, m[1].replace(' (NQL)', '').replace(' and Diagnostics', ''), mods.includes(m[0]))).join(''))}
    ${archBoxD('in', 12, 556, 160, 70, 'Connectors in', 'Entra ID, Teams, Zoom', hi)}
    ${archBoxD('out', 188, 556, 160, 70, 'Out to other tools', 'ServiceNow, Teams, APIs', hi)}
    <text class="abs" x="12" y="650">Spark, Amplify and chatbots use the same data.</text>
  </svg>`;
  return `<figure class="arch-fig" id="${id}">${wide}${tall}${o.caption ? `<figcaption class="muted" style="margin-top:6px">${esc(o.caption)}</figcaption>` : ''}</figure>`;
}
