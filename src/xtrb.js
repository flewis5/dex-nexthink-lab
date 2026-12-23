// ---- xtrb.js ----
// The troubleshooting lab's estate: a Nexthink instance watching about 2,400 devices. What the toolkit is called,
// which logs exist, the routine lines every log has, and the network, access and NQL output a case shows when it does
// not change them. Log lines are "time|flags|text": e is an error, w a warning, ! marks a line that explains the fault.
const DEX_TRB_ENV = {
  nx: { res: 'Nexthink web interface', host: 'contoso.<region>.nexthink.cloud', dot: 'nx', shell: 'Queries and scripts', prompt: '>', net: 'Network', acc: 'Access', scope: 'Nexthink instance for Contoso, {region}', who: 'Signed in with the Administrator role for this ticket.' }
};
const DEX_TRB_LOGS = {
  nx: [['audit', 'Audit log', 'Every change to the configuration, and who made it'], ['ra', 'Remote action executions', 'remote_action.executions: status, details and outputs per device'], ['collector', 'Collector log', 'From a device in the ticket, through the Collector\'s local logs'], ['alerts', 'Alerts and notifications', 'Monitors that fired, and who was told']]
};
const DEX_TRB_FILL = {
  nx: { audit: `Mon 09:12:40||Dashboard edited: Service desk overview. User: sam.green@{dom}.
Tue 14:03:22||Investigation saved: Low disk space, all sites. User: raj.patel@{dom}.`,
    ra: `07:00:12||Remote action Disk cleanup (scheduled): success on 118 devices, waiting_on_device on 6.
08:30:40||Remote action Restart Teams (manual): success on {pre}-LT-1042. Triggered by: service desk.`,
    collector: `08:00:02||Collector service started. Version 25.2. Connected to contoso.<region>.nexthink.cloud:443.
08:05:10||Data sent: 1,204 events.`,
    alerts: `Mon 10:14:00||Monitor Outlook crashes (metric change): no alert. Crash rate normal.
Tue 09:02:00||Monitor Slow logons at {where}: alert raised and sent to EUC-Team. Acknowledged by sam.green@{dom}.` }
};
const DEX_TRB_DEF = {
  nx: { net: [{ t: 'Paths to the Nexthink instance', cols: ['From', 'To', 'Port', 'Status'], rows: [['{where} head office', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Allowed'], ['{city2} office', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Allowed'], ['Home workers (VPN split tunnel)', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Allowed, direct']] }],
    acc: [{ t: 'Roles in Nexthink', cols: ['Who', 'Role', 'View domain'], rows: [['IT-DEX-Admins (group)', 'Administrator', 'All devices'], ['Service-Desk (group)', 'Service desk: Device View and remote actions on one device', 'All devices'], ['Site-Managers (group)', 'Viewer: dashboards only', 'Their own site']] }],
    shell: [{ cmd: '/* NQL, in Investigations */\ndevices during past 7d\n| summarize devices = count() by operating_system.platform', out: `operating_system.platform  devices
Windows                    2,214
macOS                      186` }] }
};
const DEX_TRB_WHERE = {
  nx: [['Is the device reporting at all?', 'NQL: devices with last_seen, then the Collector log on the device'], ['Why did a remote action fail?', 'remote_action.executions: status and status_details'], ['Who changed what?', 'Audit log'], ['Why did the score move?', 'DEX score: score impact, then NQL for the area'], ['Why did nobody answer the campaign?', 'campaign.responses, and the campaign\'s urgency and timing'], ['Why did an integration stop?', 'The connector\'s status and its credentials']]
};
