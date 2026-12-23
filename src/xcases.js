// ---- xcases.js ----
// The troubleshooting lab's cases: six faults on a Nexthink estate of about 2,400 devices. A case has the ticket, the
// evidence (logs, the console's settings, the network, access, NQL and PowerShell output), the cause, and the fixes to
// choose from. Log lines are "time|flags|text": e is an error, w a warning, ! marks a line that explains the fault.
// Settings and table rows end with '!' for the same; in command output a line that starts with ! does. Fixes are
// [what, need | ok | no, what happens, where, the message when a needed fix is missing]. Wording is simplified from
// the real products, so the cases teach the method and the words to search for.
const DEX_CASES = [
  { id: 'vnx1', track: 'nx', level: 'Starter', prov: 'collector', title: 'A whole office vanished from Nexthink after its move',
    who: 'Lucy Ward', dept: 'Service desk', first: 'collector',
    ticket: '"Since the {city2} office moved to its new building on Saturday, every laptop there shows as not seen in Nexthink. People are working normally, but when they call us, Device View has nothing after Friday."',
    brief: 'On Saturday the {city2} office, about 180 laptops, moved to a new building with a new firewall. The network team built it from their standard branch template (change CHG-6120). Web browsing, Microsoft 365 and Teams all work there.',
    hint: 'Every laptop at one site went quiet at the same moment, and the laptops themselves work. What do they need to reach, and what changed between them and it?',
    logMeta: { fw: ['fw', 'Firewall log, new building', 'From the network team: traffic the new firewall allowed or refused'] },
    logs: { collector: `Fri 17:42:10||{pre2}-LT-2231: data sent, 1,318 events. Connected to contoso.<region>.nexthink.cloud on TCP 443.
Sat 08:10:44||{pre2}-LT-2231: Collector service started. Version 25.2. IP address 10.62.14.37.
08:10:50|e!|{pre2}-LT-2231: connection to contoso.<region>.nexthink.cloud on TCP 443 failed: connection timed out. Retrying.
Mon 09:05:12|e|{pre2}-LT-2231: connection to contoso.<region>.nexthink.cloud on TCP 443 failed: connection timed out. Retrying.`,
      fw: `Sat 08:10:50|e!|DENY tcp 10.62.14.37:51344 to contoso.<region>.nexthink.cloud:443. Rule: branch-default-deny.
08:11:02||ALLOW tcp 10.62.14.37:51350 to outlook.office365.com:443. Rule: allow-m365.
08:12:40||ALLOW tcp 10.62.14.37:51366 to teams.microsoft.com:443. Rule: allow-m365.
Mon 09:05:12|e|DENY tcp 10.62.21.9:50122 to contoso.<region>.nexthink.cloud:443. Rule: branch-default-deny.` },
    res: { t: '{pre2}-LT-2231', ty: 'Device', path: 'Device View > {pre2}-LT-2231', rows: [
      ['Overview', 'Last seen', 'Friday 17:42', '!'],
      ['Overview', 'Site', '{city2}'],
      ['Collector', 'Version', '25.2, installed in March'],
      ['Collector', 'Install settings', 'DRV_IP=contoso.<region>.nexthink.cloud, CRD_PORT=443, CRD_KEY set'],
      ['Timeline', 'Events since Friday 17:42', 'None']] },
    net: [{ t: 'Paths to the Nexthink instance', cols: ['From', 'To', 'Port', 'Status'], rows: [
      ['{where} head office', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Allowed'],
      ['{city2} office, old building (until Friday)', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Allowed by allow-nexthink'],
      ['{city2} office, new building (since Saturday)', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Refused by branch-default-deny', '!'],
      ['Home workers (VPN split tunnel)', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Allowed, direct']] },
    { t: 'Branch firewall template (CHG-6120)', cols: ['Rule', 'What it allows', 'Ports', 'Action'], rows: [
      ['allow-m365', 'Microsoft 365 and Teams', 'TCP 443, UDP 3478 to 3481', 'Allow'],
      ['allow-web', 'Web browsing through the web filter', 'TCP 80, 443', 'Allow'],
      ['branch-default-deny', 'Everything else. There is no rule for Nexthink.', 'Any', 'Deny', '!']] }],
    shell: [{ cmd: '/* NQL, in Investigations */\ndevices during past 1d\n| summarize devices = count() by location.site', out: `location.site   devices
{where}         1,602
!{city2}         0` },
    { cmd: '# On a laptop in the new building\nTest-NetConnection contoso.<region>.nexthink.cloud -Port 443', out: `WARNING: TCP connect to contoso.<region>.nexthink.cloud:443 failed
ComputerName     : contoso.<region>.nexthink.cloud
RemotePort       : 443
SourceAddress    : 10.62.14.37
!TcpTestSucceeded : False` }],
    q: 'Why has the {city2} office disappeared from Nexthink?',
    o: ['The new building\'s firewall comes from a template with no rule for Nexthink, so the laptops cannot reach the instance on TCP 443', 'The move broke the Collector on all 180 laptops', 'Nexthink removes devices that move to a new subnet', 'The laptops need their CRD_KEY again on a new network'], a: 0,
    why: 'Nothing changed in Nexthink or on the laptops. In the new building every connection to the instance on TCP 443 is refused by the branch firewall\'s default deny rule, because the template it was built from has no rule for Nexthink, while the old building\'s firewall had one. Microsoft 365 is allowed, so people noticed nothing.',
    fix: [['Allow TCP 443 from the new building to the Nexthink instance, as the old firewall did', 'need', 'The laptops reconnect within minutes and Device View fills up again.', 'Firewall', 'The firewall still refuses the laptops\' connections to Nexthink.'],
      ['Add the Nexthink rule to the branch firewall template', 'ok', 'Optional, and wise: the next office built from it will not go quiet too.', 'Firewall'],
      ['Reinstall the Collector on the 180 laptops', 'no', 'The Collector is fine: it keeps trying and the firewall keeps refusing it.', 'Intune'],
      ['Change CRD_PORT to 80, which the firewall allows', 'no', 'The instance takes Collector traffic on TCP 443. Fix the rule, not the laptops.', 'Collector'],
      ['Tell the service desk the {city2} laptops are back, and why they were missing', 'ok', 'Optional, and it saves them raising the same ticket again.', 'Service desk']],
    done: { logs: { collector: '10:22:41||{pre2}-LT-2231: connected to contoso.<region>.nexthink.cloud on TCP 443. Data sent.', fw: '10:22:41||ALLOW tcp 10.62.14.37:52011 to contoso.<region>.nexthink.cloud:443. Rule: allow-nexthink.' },
      res: { 0: 'Today 10:22', 4: 'Events again from 10:22' },
      net: [{ t: 'Paths to the Nexthink instance', cols: ['From', 'To', 'Port', 'Status'], rows: [
        ['{where} head office', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Allowed'],
        ['{city2} office, old building (until Friday)', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Allowed by allow-nexthink'],
        ['{city2} office, new building (since Saturday)', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Allowed by allow-nexthink, added today'],
        ['Home workers (VPN split tunnel)', 'contoso.<region>.nexthink.cloud', 'TCP 443', 'Allowed, direct']] }],
      shell: { 0: `location.site   devices
{where}         1,602
{city2}         176`, 1: `ComputerName     : contoso.<region>.nexthink.cloud
RemotePort       : 443
SourceAddress    : 10.62.14.37
TcpTestSucceeded : True` } },
    learn: 'When a whole site goes quiet at once, look at the path, not the devices. The Collector only needs outbound TCP 443 to your instance, so put that rule in every network template, and check Nexthink after any network change.',
    sol: ['Every laptop at {city2} was last seen on Friday evening, just before the move.', 'The Collector log and the firewall log show TCP 443 to the instance refused by branch-default-deny.', 'Allow TCP 443 from the new building to the Nexthink instance.', 'The laptops reconnect, and Device View has data again.'],
    cli: `# From a laptop in the new building
Test-NetConnection contoso.<region>.nexthink.cloud -Port 443

/* then, in Investigations */
devices during past 1d
| summarize devices = count() by location.site`,
    mods: ['m2'] },

  { id: 'vnx2', track: 'nx', level: 'Starter', prov: 'flow', title: 'Laptops filled up and nobody was told',
    who: 'Mark Ellis', dept: 'Service desk', first: 'alerts',
    ticket: '"Twenty-one laptops in Finance filled their disks this week and people could not save their work. We set up a Nexthink alert for low disk space last year. Why did nobody hear about it?"',
    brief: 'The monitor Low disk space was set up last year by Dan Fisher, who left Contoso in October. It checks the system drive of every Windows device every hour.',
    hint: 'Did the monitor fire? If it did, follow the alert: who was it sent to, and are they still here?',
    logs: { alerts: `Mon 09:02:00|w|Monitor Low disk space: alert raised. 21 devices with less than 5 GB free on the system drive.
09:02:01|!|Notification for Low disk space: emailed to dan.fisher@{dom}, the only recipient.
Tue 09:02:00|w|Monitor Low disk space: alert still open, 21 devices. Not acknowledged.
Tue 09:02:30||Monitor Slow logons at {where}: alert raised and sent to EUC-Team. Acknowledged by sam.green@{dom}.`,
      audit: `March 11:20:40||Monitor created: Low disk space. Notifications: dan.fisher@{dom}. User: dan.fisher@{dom}.
October 17:30:02|!|User deactivated: dan.fisher@{dom}. Reason: left the company. User: it-admin@{dom}.` },
    res: { t: 'Low disk space', ty: 'Monitor', path: 'Alerts and Diagnostics > Manage alerts > Low disk space', rows: [
      ['Detection', 'Metric', 'System drive free space, below 5 GB'],
      ['Detection', 'Checked', 'Every hour, on Windows devices'],
      ['Status', 'Last alert', 'Monday 09:02, 21 devices, still open'],
      ['Notifications', 'Send to', 'dan.fisher@{dom}', '!'],
      ['Notifications', 'Owner', 'dan.fisher@{dom}']] },
    acc: [{ t: 'Nexthink users and groups', cols: ['Who', 'Role', 'Status'], rows: [
      ['dan.fisher@{dom}', 'Administrator', 'Deactivated in October: left the company', '!'],
      ['EUC-Team (group, shared mailbox euc-team@{dom})', 'Administrator', 'Active'],
      ['Service-Desk (group)', 'Service desk: Device View and remote actions on one device', 'Active']] }],
    shell: [{ cmd: '/* NQL, in Investigations */\ndevices\n| with device_performance.events during past 1d\n| compute free_space = system_drive_free_space.avg()\n| where free_space < 5GB\n| list name, free_space', out: `21 rows
!{pre}-LT-1310   0.8 GB
!{pre}-LT-1187   1.2 GB
{pre}-LT-1402   2.4 GB
{pre}-LT-1455   3.1 GB` }],
    q: 'Why did nobody hear about the full disks?',
    o: ['The alert fired on Monday, but its only recipient is Dan Fisher, who left in October', 'The threshold is too low to catch full disks', 'Nexthink cannot see disk space on Windows', 'The service desk mailbox blocks email from Nexthink'], a: 0,
    why: 'The monitor did its job: it raised an alert on Monday morning for 21 devices. But its only recipient, and its owner, is Dan Fisher, whose account was deactivated when he left in October, so the alert went to a mailbox nobody reads and was never acknowledged. Anything that belongs to one person stops working when that person leaves.',
    fix: [['Send the monitor\'s notifications to the EUC-Team shared mailbox, and make the team its owner', 'need', 'Alerts reach people who are still here, whoever leaves next.', 'Monitor', 'The alerts would still go to Dan, who has left.'],
      ['Run the Disk cleanup remote action on the 21 devices now, and call the people who are worst off', 'need', 'Finance can save their work again today.', 'Remote actions', 'The 21 laptops are still full: free some space now.'],
      ['Turn the monitor off, as it did not help', 'no', 'The monitor worked. It was the recipient that was wrong.', 'Monitor'],
      ['Reactivate Dan\'s account so the emails arrive', 'no', 'A leaver\'s account must stay off, and nobody reads his mailbox anyway.', 'Users'],
      ['Check every other monitor and workflow for people who have left', 'ok', 'Optional, and worth doing: Dan may own others.', 'Alerts']],
    done: { logs: { alerts: '10:15:00||Notification for Low disk space: emailed to euc-team@{dom}. Acknowledged by lab@{dom}.', ra: '10:12:30||Remote action Disk cleanup (manual): success on 21 devices. Freed 4 to 11 GB each.' },
      res: { 3: 'euc-team@{dom} (EUC-Team shared mailbox)', 4: 'EUC-Team' } },
    learn: 'An alert is only as good as the person who receives it. Send alerts to a team mailbox or channel, never to one person, and check monitors and workflows whenever someone leaves.',
    sol: ['The alerts log shows the monitor fired on Monday for 21 devices.', 'Its only recipient is Dan Fisher, deactivated when he left in October.', 'Send it to the EUC-Team mailbox and make the team its owner.', 'Run Disk cleanup on the 21 laptops now.'],
    cli: `Alerts and Diagnostics > Manage alerts > Low disk space > Notifications: replace dan.fisher with euc-team@{dom}

/* the laptops to clean up now */
devices
| with device_performance.events during past 1d
| compute free_space = system_drive_free_space.avg()
| where free_space < 5GB
| list name, free_space`,
    mods: ['m6'] },

  { id: 'vnx3', track: 'nx', level: 'Intermediate', prov: 'ra', title: 'The VPN dropped for everyone at 11:00',
    who: 'Helen Brooks', dept: 'Communications', first: 'ra',
    ticket: '"At eleven o\'clock the VPN dropped for everyone working from home, right in the middle of the all-hands call. It came back after a minute or two. Was this IT?"',
    brief: 'Last week Raj made the remote action Repair VPN client. It restarts the VPN service, which fixes a known fault where the tunnel hangs after sleep. He ran it by hand on the few laptops that hung. On Monday afternoon he set it to run by itself every day at 11:00, so hung laptops get fixed without a call.',
    hint: 'A scheduled remote action runs on whatever its targeting query returns at that moment. What does this query return? And what does the script do on a laptop that is fine?',
    logs: { ra: `11:00:02|e!|Remote action Repair VPN client (scheduled): targeting query returned 2,214 devices. Sent to all of them.
11:00:09|w|Remote action Repair VPN client: success on 1,604 devices. Output: VPN service restarted.
11:00:40||Remote action Repair VPN client: waiting_on_device on 610 devices.`,
      audit: `Mon 16:40:12|!|Remote action edited: Repair VPN client. Trigger: scheduled, every day at 11:00. Targeting query: devices during past 7d | where operating_system.platform == Windows. User: raj.patel@{dom}.`,
      alerts: `11:01:00|w|Monitor VPN disconnections (metric change): alert raised. 1,604 devices disconnected from the VPN within one minute. Sent to EUC-Team.` },
    res: { t: 'Repair VPN client', ty: 'Remote action', path: 'Remote Actions > Manage remote actions > Repair VPN client', rows: [
      ['General', 'Purpose', 'Remediation: restarts the VPN service'],
      ['Triggering', 'Trigger', 'Scheduled, every day at 11:00'],
      ['Triggering', 'Targeting query', 'devices during past 7d | where operating_system.platform == Windows', '!'],
      ['Script', 'What it does', 'Restart-Service VpnAgent -Force, on every device it runs on, hung or not', '!'],
      ['Script', 'Run as', 'Local system'],
      ['Script', 'Signed', 'Yes, with the Contoso code-signing certificate'],
      ['Triggering', 'Pilot', 'None: it went straight to every device']] },
    shell: [{ cmd: '/* NQL: what the targeting query returns */\ndevices during past 7d\n| where operating_system.platform == Windows\n| summarize devices = count()', out: 'devices\n!2,214' },
    { cmd: '/* NQL: how many laptops were really hung this morning */\nremote_action.get_vpn_status.executions during past 1d\n| summarize devices = count() by outputs.TunnelState', out: `outputs.TunnelState   devices
Up                    1,592
!Hung                  14` }],
    q: 'Why did the VPN drop for everyone at 11:00?',
    o: ['The schedule runs on every Windows device seen this week, and the script restarts the VPN whether it is hung or not', 'The VPN gateway was overloaded by the all-hands call', 'A Windows update restarted the VPN service', 'A Collector update at 11:00 broke the VPN'], a: 0,
    why: 'A scheduled remote action runs on every device its targeting query returns. Monday\'s change used a query for every Windows device seen this week, and the script restarts the VPN service without checking first, so 1,604 online laptops lost the tunnel at the same moment, including everyone on the call. Only 14 laptops were actually hung.',
    fix: [['Target only the laptops whose tunnel is hung, from the Get VPN status output', 'need', 'Tomorrow at 11:00 it runs on the few laptops that need it.', 'Remote action', 'Tomorrow at 11:00 it would run on every Windows device again.'],
      ['Make the script check the tunnel first and restart only if it is down, then sign it again', 'need', 'Even if a query is wrong one day, working laptops keep their connection.', 'Script', 'The query is narrower, but the script still restarts working VPNs. Make it check first.'],
      ['Try the new version on a pilot group for a week before everyone', 'ok', 'Optional, and good practice for anything that disrupts people.', 'Remote action'],
      ['Delete the remote action', 'no', 'The 14 hung laptops still need it.', 'Remote action'],
      ['Move the schedule to 03:00, when nobody works', 'no', 'It would still restart working VPNs: laptops that are off run it when they next come online, at nine in the morning.', 'Remote action']],
    done: { logs: { ra: 'Wed 11:00:02||Remote action Repair VPN client (scheduled): targeting query returned 12 devices. Tunnel was down on 12, restarted on 12.', audit: '10:40:12||Remote action edited: Repair VPN client. Targeting query: hung tunnels only. Script: checks first, signed again. User: lab@{dom}.' },
      res: { 2: 'Only devices whose Get VPN status output today is Hung', 3: 'Checks the tunnel first, restarts the service only if it is down. Signed again.', 6: 'IT pilot group for a week, then everyone' } },
    learn: 'A scheduled remote action runs on everything its query returns, every time. Target only the devices with the problem, make the script check before it changes anything, and try schedules on a pilot group first.',
    sol: ['The remote action log shows the 11:00 run went to 2,214 devices.', 'Monday\'s edit made it scheduled, targeting every Windows device, with a script that always restarts the VPN.', 'Only 14 laptops were hung: target those, and make the script check first.', 'Try it on a pilot group, then let it run on its own.'],
    cli: `# Script: restart only when the tunnel is down, then sign it again
if (-not (Test-NetConnection intranet.{dom} -Port 443 -InformationLevel Quiet)) {
  Restart-Service VpnAgent -Force
}

/* The laptops to target: only hung tunnels */
remote_action.get_vpn_status.executions during past 1d
| where outputs.TunnelState == "Hung"
| list device.name`,
    mods: ['m5'] },

  { id: 'vnx4', track: 'nx', level: 'Intermediate', prov: 'nql', title: 'The refresh report is 460 laptops short',
    who: 'Kate Lowe', dept: 'Laptop refresh project', first: 'audit',
    ticket: '"Our Nexthink report says we have 1,940 Windows laptops, but Intune says 2,400. Finance will not sign off the refresh budget until the numbers agree. Is Nexthink missing 460 laptops?"',
    brief: 'The refresh project saved the Investigation Laptops for refresh on Monday. It counts Windows laptops by model, and finance use it to price replacements. Intune\'s device list, filtered to laptop models, shows 2,400. About 120 spare laptops wait in the {where} IT store room, switched off, until they are given out.',
    hint: 'Read the first line of the query: which laptops can it ever count? Then look at what Intune counts that Nexthink cannot.',
    logs: { audit: `Mon 10:12:40|!|Investigation saved: Laptops for refresh. Query starts: devices during past 7d. Shared with: Refresh project, Finance. User: kate.lowe@{dom}.
Tue 14:03:22||Investigation saved: Low disk space, all sites. User: raj.patel@{dom}.` },
    res: { t: 'Laptops for refresh', ty: 'Investigation', path: 'Investigations > Laptops for refresh', rows: [
      ['Query', 'Table and time frame', 'devices during past 7d', '!'],
      ['Query', 'Filters', 'operating_system.platform == Windows and hardware.type == laptop'],
      ['Query', 'Result', '1,940 laptops, by model'],
      ['Intune, to compare', 'Windows laptops', '2,400'],
      ['Intune, to compare', 'Of those, no check-in for 90 days', '148', '!'],
      ['Sharing', 'Who uses it', 'Refresh project, Finance']] },
    shell: [{ cmd: '/* NQL: the same query, over 30 days */\ndevices during past 30d\n| where operating_system.platform == Windows and hardware.type == laptop\n| summarize laptops = count()', out: 'laptops\n!2,252' },
    { cmd: '/* NQL: the laptops seen longest ago */\ndevices during past 30d\n| where operating_system.platform == Windows and hardware.type == laptop\n| sort last_seen asc\n| limit 5\n| list name, last_seen, location.site', out: `name            last_seen      location.site
!{pre}-LT-0412   26 days ago    {where}, IT store room
!{pre}-LT-0977   26 days ago    {where}, IT store room
{pre2}-LT-1530  19 days ago    {city2}
{pre}-LT-1204   15 days ago    {where}
{pre2}-LT-1611  12 days ago    {city2}` },
    { cmd: '# Intune, with Microsoft Graph PowerShell: Windows devices with no check-in for 90 days\nGet-MgDeviceManagementManagedDevice -All -Filter "operatingSystem eq \'Windows\'" |\n  Where-Object { $_.LastSyncDateTime -lt (Get-Date).AddDays(-90) } |\n  Measure-Object | Select-Object Count', out: 'Count\n-----\n!  148' }],
    q: 'Why is the report 460 laptops short of Intune?',
    o: ['The query only counts laptops seen in the last 7 days, so 312 that were switched off for longer are missing, and 148 Intune records are laptops that have not checked in for 90 days', 'The Collector is missing from 460 laptops', 'Nexthink only counts laptops with someone signed in', 'Intune counts every laptop twice'], a: 0,
    why: '"devices during past 7d" only returns devices that reported in the last 7 days. Spares in the store room, laptops in repair and the laptops of people on leave are real but switched off, so the report never sees them: over 30 days it finds 2,252. The other 148 exist only in Intune: records of laptops with no check-in for 90 days, most likely lost or retired. Neither tool is wrong; they answer different questions.',
    fix: [['Count laptops seen in the past 30 days, and add last_seen so people see how fresh each one is', 'need', 'The report shows 2,252, with the spares and long-off laptops in view.', 'Investigation', 'The report still only counts laptops seen this week.'],
      ['Check the 148 Intune records against the asset register, and retire the ones that are gone', 'need', 'Intune drops to the laptops that exist, and finance do not budget for 148 laptops nobody has.', 'Intune', 'Intune still counts 148 laptops that have not checked in for three months.'],
      ['Deploy the Collector again to all 2,400 laptops', 'no', 'The Collector is not missing: those laptops were switched off, or no longer exist.', 'Intune'],
      ['Give finance the Intune number, as it is bigger', 'no', 'It includes 148 laptops nobody has seen for 90 days, so you would buy replacements for laptops you no longer have.', 'Finance'],
      ['Explain the difference to finance in one line on the report', 'ok', 'Optional, and it saves the same question next quarter.', 'Investigation']],
    done: { logs: { audit: '10:40:12||Investigation edited: Laptops for refresh. Time frame: past 30d, last_seen added. User: lab@{dom}.' },
      res: { 0: 'devices during past 30d', 2: '2,252 laptops, by model, with last_seen', 3: '2,252, after retiring the laptops that are gone', 4: '0: all 148 confirmed gone in the asset register and retired' },
      shell: { 2: 'Count\n-----\n    0' } },
    learn: 'The time frame decides what a query can ever count: "during past 7d" means seen in the last 7 days, not owned. For inventory, use a longer window, show last_seen, and expect Intune to hold old records that need tidying.',
    sol: ['The Investigation starts with devices during past 7d, so it only sees laptops that reported this week.', 'Over 30 days Nexthink finds 2,252: the other 312 were switched off, such as spares in the store room.', 'Intune holds 148 records with no check-in for 90 days.', 'Count over 30 days, and retire the 148 dead records after checking the asset register.'],
    cli: `devices during past 30d
| where operating_system.platform == Windows and hardware.type == laptop
| summarize laptops = count() by hardware.model`,
    mods: ['m3'] },

  { id: 'vnx5', track: 'nx', level: 'Advanced', prov: 'ra', title: 'Our own scripts broke when we moved them to Git', codes: ['HashMismatch'],
    who: 'Omar Haddad', dept: 'Service desk', first: 'ra',
    ticket: '"Since Tuesday afternoon our own remote actions fail on every device: Clear Teams cache, Get Outlook add-ins, all of them. The ones from the Nexthink Library still work. Raj says he did not change a single line."',
    brief: 'On Tuesday Raj moved the team\'s remote action scripts into a Git repository (change CHG-6180), then uploaded each one again from the repository so Nexthink and the repository match. The scripts were signed in March with the Contoso code-signing certificate, which every device trusts. Raj works on a Mac.',
    hint: 'Raj did not change a line, but did the files change? A signature covers every byte. Compare the copy in the repository with the original on the old file share.',
    logs: { ra: `Tue 11:02:10||Remote action Clear Teams cache (manual): success on {pre}-LT-1042.
Tue 14:20:31|e|Remote action Clear Teams cache (manual): failure on {pre}-LT-1042.
14:20:31|e!|status_details: File Clear-TeamsCache.ps1 cannot be loaded. The contents of the file might have been changed, because the hash of the file does not match the hash stored in the digital signature.
Wed 08:00:12|e|Remote action Get Outlook add-ins (scheduled): failure on 2,190 devices. The same status_details.
08:05:40||Remote action Restart print spooler (Nexthink Library): success on 3 devices.`,
      audit: `Tue 13:52:08|!|Remote action edited: Clear Teams cache. Script for Windows replaced with Clear-TeamsCache.ps1, uploaded from the repository. User: raj.patel@{dom}.
13:53:40||Remote action edited: Get Outlook add-ins. Script for Windows replaced, uploaded from the repository. User: raj.patel@{dom}.
13:55:02||Four more remote actions edited the same way. User: raj.patel@{dom}.` },
    res: { t: 'Clear Teams cache', ty: 'Remote action', path: 'Remote Actions > Manage remote actions > Clear Teams cache', rows: [
      ['Script for Windows', 'File in Nexthink', 'Clear-TeamsCache.ps1, 4,096 bytes, replaced on Tuesday at 13:52', '!'],
      ['Script for Windows', 'The original, on the old file share', 'Clear-TeamsCache.ps1, 4,212 bytes, signed in March'],
      ['Script for Windows', 'Run as', 'Local system'],
      ['Collector setting', 'RA_EXECUTION_POLICY', 'signed_trusted_or_nexthink'],
      ['Certificate', 'Contoso Code Signing', 'Trusted on every device. Valid until 2028.']] },
    shell: [{ cmd: '# On a Windows PC: the copy from the repository, then the original\nGet-AuthenticodeSignature .\\repo\\Clear-TeamsCache.ps1, .\\share\\Clear-TeamsCache.ps1 | Format-Table Status, Path', out: `Status        Path
------        ----
!HashMismatch  ...\\repo\\Clear-TeamsCache.ps1
Valid         ...\\share\\Clear-TeamsCache.ps1` },
    { cmd: '# Do the lines end in CR LF, as they did when the script was signed?\n(Get-Content .\\repo\\Clear-TeamsCache.ps1 -Raw).Contains("`r`n")\n(Get-Content .\\share\\Clear-TeamsCache.ps1 -Raw).Contains("`r`n")', out: '!False\nTrue' },
    { cmd: '# On Raj\'s Mac, in the repository\ncat .gitattributes\ngit check-attr text eol -- Clear-TeamsCache.ps1', out: `!* text=auto eol=lf
Clear-TeamsCache.ps1: text: auto
Clear-TeamsCache.ps1: eol: lf` }],
    q: 'Why do the team\'s own scripts fail since Tuesday?',
    o: ['The repository\'s .gitattributes changed every script\'s line endings from CR LF to LF, so the files no longer match their signatures', 'The code-signing certificate expired on Tuesday', 'The Nexthink Library replaced the team\'s scripts', 'Scripts uploaded from a Mac cannot run on Windows'], a: 0,
    why: 'A signature covers every byte of a script, including the invisible characters at the end of each line. The repository\'s .gitattributes says text=auto eol=lf, so Git stored the scripts with LF line endings instead of the CR LF they were signed with. Nobody changed a word, but the files changed, so PowerShell reports HashMismatch and refuses to run them. The certificate is fine: the originals on the file share are still Valid.',
    fix: [['Tell Git to leave the scripts byte for byte: add *.ps1 -text to .gitattributes, and commit the signed originals again', 'need', 'The repository now holds the files exactly as they were signed.', 'Repository', 'The repository still rewrites the line endings, so the next upload would break them again.'],
      ['Upload the six scripts again from the signed originals, once Get-AuthenticodeSignature says Valid', 'need', 'The remote actions run again on every device.', 'Remote actions', 'Nexthink still has the broken copies: upload the good ones.'],
      ['Set RA_EXECUTION_POLICY to unrestricted', 'no', 'Every device would then run any script, signed or not. The signatures are doing their job.', 'Collector'],
      ['Buy a new code-signing certificate', 'no', 'The certificate is fine: the originals on the file share are still Valid.', 'Certificates'],
      ['Check Get-AuthenticodeSignature before every upload, as a step in the team\'s checklist', 'ok', 'Optional, and it catches this in seconds next time.', 'Process']],
    done: { logs: { ra: '10:31:12||Remote action Clear Teams cache (manual): success on {pre}-LT-1042.', audit: '10:28:40||Six remote actions edited: scripts replaced with the signed originals. User: lab@{dom}.' },
      res: { 0: 'Clear-TeamsCache.ps1, 4,212 bytes, the signed original, uploaded again today' },
      shell: { 0: `Status  Path
------  ----
Valid   ...\\repo\\Clear-TeamsCache.ps1
Valid   ...\\share\\Clear-TeamsCache.ps1`, 1: 'True\nTrue', 2: `* text=auto eol=lf
*.ps1 -text
Clear-TeamsCache.ps1: text: unset
Clear-TeamsCache.ps1: eol: lf` } },
    learn: 'A signature covers every byte, line endings included. Keep signed scripts away from anything that rewrites them: mark them -text in .gitattributes, and check that Get-AuthenticodeSignature says Valid before you upload.',
    sol: ['Only the team\'s own scripts fail, with HashMismatch, since Tuesday\'s uploads.', 'The repository copies end their lines in LF; the signed originals in CR LF.', 'The .gitattributes rule text=auto eol=lf rewrote them on commit.', 'Add *.ps1 -text, commit the signed originals again, and upload them.'],
    cli: `# .gitattributes
*.ps1 -text

# Before every upload: it must say Valid
Get-AuthenticodeSignature .\\Clear-TeamsCache.ps1 | Select-Object Status`,
    mods: ['m5'] },

  { id: 'vnx6', track: 'nx', level: 'Advanced', prov: 'integ', title: 'Self-healing stopped raising ServiceNow incidents', codes: ['invalid_client'],
    who: 'Grace Okafor', dept: 'Problem management', first: 'flow',
    ticket: '"Nexthink used to raise a ServiceNow incident whenever self-healing could not fix a laptop. There have been none since Friday evening, yet people keep calling about full disks. Has self-healing stopped?"',
    brief: 'The workflow Disk space self-heal runs when a laptop drops below 5 GB free. It runs Disk cleanup, and if the disk is still low it raises a ServiceNow incident through the connector credentials ServiceNow-prod (OAuth 2.0, client credentials). The ServiceNow team change their integration secrets every 90 days.',
    hint: 'Self-healing still runs. Which step fails, what does its error mean, and what changed on the other side?',
    logMeta: { flow: ['flow', 'Workflow executions', 'Each run of a workflow, step by step'], snow: ['snow', 'ServiceNow system log', 'From the ServiceNow team: their side of the integration'] },
    logs: { flow: `Fri 16:40:12||Disk space self-heal, {pre}-LT-0871: Disk cleanup success. Still below 5 GB. ServiceNow: incident INC0041877 created.
Mon 09:12:03|e|Disk space self-heal, {pre}-LT-1310: Disk cleanup success. Still below 5 GB. ServiceNow step failed.
09:12:03|e!|ServiceNow step: token request to contoso.service-now.com refused: 401 Unauthorized, invalid_client. Credentials: ServiceNow-prod.
Tue 08:47:51|e|Disk space self-heal, {pre2}-LT-1530: Disk cleanup success. Still below 5 GB. ServiceNow step failed: 401 invalid_client.`,
      snow: `Fri 18:00:00|!|Application registry, Nexthink integration: client secret rotated, as every 90 days. The old secret is no longer accepted. User: snow-admin.
Mon 09:12:03|e|OAuth token request from the Nexthink integration refused: invalid_client.`,
      ra: `Mon 09:11:40||Remote action Disk cleanup (workflow): success on {pre}-LT-1310. Freed 1.4 GB.
Tue 08:47:20||Remote action Disk cleanup (workflow): success on {pre2}-LT-1530. Freed 0.9 GB.`,
      audit: `September 10:02:40||Connector credentials updated: ServiceNow-prod. Client secret replaced after the last rotation. User: raj.patel@{dom}.
Mon 09:12:40||Dashboard edited: Service desk overview. User: sam.green@{dom}.` },
    res: { t: 'ServiceNow-prod', ty: 'Connector credentials', path: 'Administration > Connector credentials > ServiceNow-prod', rows: [
      ['Credentials', 'Protocol', 'OAuth 2.0, client credentials'],
      ['Credentials', 'Token URL', 'https://contoso.service-now.com/oauth_token.do'],
      ['Credentials', 'Client ID', 'Unchanged since set-up'],
      ['Credentials', 'Client secret', 'Last replaced in September', '!'],
      ['Used by', 'Workflows', 'Disk space self-heal, Teams self-heal']] },
    net: [{ t: 'Paths for the integration', cols: ['From', 'To', 'Port', 'Status'], rows: [['Nexthink instance', 'contoso.service-now.com', 'TCP 443', 'Reachable: ServiceNow answers, and refuses the secret']] }],
    acc: [{ t: 'ServiceNow application registry: Nexthink integration', cols: ['Setting', 'Value'], rows: [
      ['Client ID', 'The same as in Nexthink'],
      ['Client secret', 'Rotated on Friday at 18:00, as every 90 days', '!'],
      ['Active', 'Yes'],
      ['Integration user', 'svc-nexthink, with the itil role']] }],
    shell: [{ cmd: '# Test the secret Nexthink has, from a PC\nInvoke-RestMethod -Method Post -Uri https://contoso.service-now.com/oauth_token.do -Body @{ grant_type = "client_credentials"; client_id = $id; client_secret = $secretInNexthink }', out: `Invoke-RestMethod: Response status code does not indicate success: 401 (Unauthorized).
!{"error":"invalid_client"}` },
    { cmd: '/* NQL: the runs that ended without an incident */\nworkflow.executions during past 7d\n| where workflow.name == "Disk space self-heal" and status == failure\n| summarize runs = count()', out: 'runs\n!37' }],
    q: 'Why have no ServiceNow incidents been raised since Friday?',
    o: ['The ServiceNow team rotated the integration\'s client secret on Friday, and Nexthink still sends the old one, so every token request is refused', 'The workflow was switched off on Friday', 'The Disk cleanup remote action stopped working', 'Nexthink API tokens expire after 15 minutes'], a: 0,
    why: 'The workflow still runs and Disk cleanup still works; only the ServiceNow step fails. ServiceNow refuses the token request with 401 invalid_client, which means it does not accept the client ID or secret. Nothing changed in Nexthink since September, but on Friday at 18:00 the ServiceNow team rotated the secret, as they do every 90 days, and nobody updated the connector credentials in Nexthink.',
    fix: [['Put the new client secret into the connector credentials ServiceNow-prod', 'need', 'The next run gets a token and raises its incident.', 'Connector credentials', 'ServiceNow still refuses the old secret.'],
      ['Raise incidents for the 37 runs that failed since Friday', 'need', 'Nobody falls through the gap: each laptop gets its ticket.', 'ServiceNow', 'The secret works again, but 37 laptops that failed since Friday still have no ticket.'],
      ['Switch the connector to basic authentication with a service desk agent\'s own account', 'no', 'A person\'s password breaks when they leave or change it, and gives the integration all their access.', 'Connector credentials'],
      ['Remove the ServiceNow step so the workflow stops failing', 'no', 'Then laptops that self-healing cannot fix are never reported.', 'Workflow'],
      ['Add "update Nexthink" to the ServiceNow team\'s rotation checklist, and alert when the ServiceNow step fails', 'ok', 'Optional, and it stops this happening every 90 days.', 'Process']],
    done: { logs: { flow: '10:05:12||Disk space self-heal, {pre}-LT-1310: ServiceNow: incident INC0042113 created.', snow: '10:05:12||OAuth token issued to the Nexthink integration.', audit: '10:03:30||Connector credentials updated: ServiceNow-prod. Client secret replaced. User: lab@{dom}.' },
      res: { 3: 'Replaced today, after Friday\'s rotation' },
      shell: { 0: `access_token : (a token)
token_type   : Bearer
expires_in   : 1799` } },
    learn: 'When an integration suddenly gets 401 and nothing changed on your side, look at the other side: secrets expire and get rotated. Keep a list of where each secret is used, and alert when a step fails, not only when it works.',
    sol: ['The workflow runs and Disk cleanup works; only the ServiceNow step fails, with 401 invalid_client.', 'ServiceNow rotated the client secret on Friday at 18:00.', 'Nexthink still has the secret from September: put the new one in ServiceNow-prod.', 'Raise incidents for the 37 failed runs since Friday.'],
    cli: `Administration > Connector credentials > ServiceNow-prod > Client secret: paste the new secret from the ServiceNow team

/* the runs that still need an incident */
workflow.executions during past 7d
| where workflow.name == "Disk space self-heal" and status == failure
| list device.name`,
    mods: ['m6'] }
];
