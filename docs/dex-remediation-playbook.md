# DEX remediation playbook

Ways to fix devices and raise the DEX score, each with options from gentle to forceful. Forceful options work faster but cost goodwill, and goodwill is half of the DEX score through sentiment. This is the playbook in the lab's **Simulator** tab.

## The rules that make fixes stick

1. **Fix the biggest score impact first.** The DEX score's score impact tells you how many points each node costs. Find the devices behind it with NQL.
2. **Pilot, then rings.** Ten devices, then a ring, then everyone, watching crashes and tickets between rings.
3. **Ask before you disrupt.** Restarts and app closures go through a campaign that asks permission and lets people choose a time.
4. **Tell people what changed.** A short "you said, we did" campaign turns fixes into better sentiment.
5. **Measure again.** Compare the same node, the same threshold and the same population before and after.

## What the simulator shows

The lab's fleet of 200 devices over six weeks, with a bad update in week 3 (UK version; the DEX score model is a simplified teaching version):

| Preset | DEX score in week 6 | Sentiment | Friction | One-off spend | Device tickets a month |
|---|---|---|---|---|---|
| Do nothing | 67.8 to 67.8 | not measured | 0 | £0 | 118 to 118 |
| Quick wins, no spend | 67.8 to 81.9 | 82.8 | 0 | £0 | 118 to 70 |
| Balanced programme | 67.8 to 92.2 | 88.6 | 1 | £23,980 | 118 to 27 |
| Everything, fast | 67.8 to 82.4 | 51.3 | 18 | £45,100 | 118 to 73 |

The balanced programme beats "everything, fast" on the score because forced restarts, forced upgrades and surprise closures cost more in sentiment than they gain in technology.

## Device health

### Restart reminders

Long uptime means memory leaks, half-installed updates and more crashes. Most people never restart a laptop: they close the lid.

- **Targets:** Devices not restarted for more than 7 days
- **Built with:** Nexthink: Remote Actions + Campaigns (or a scheduled workflow)
- **Remote action:** Restart Windows device (Library pack: device shutdown, restart and log off automation)
- **Campaign:** Restart request: "Your laptop has not restarted for over a week. Restart now, or pick a time today."

| Option | What happens | What people may feel |
|---|---|---|
| Reminder only | A campaign reminds people to restart. About half do. | Little or nothing |
| Ask, then restart | A campaign asks permission and lets people pick a time; a remote action restarts the device. | Little or nothing |
| Force at night | A remote action restarts devices overnight without asking. | Unsaved work lost after a forced restart |

Find the targets:

```
devices during past 7d
| where operating_system.platform == Windows and boot.days_since_last_full_boot > 7
| list name, boot.days_since_last_full_boot
```

### Disk cleanup

A full system drive slows boots, breaks Windows updates and fills the help desk queue with "my laptop is full".

- **Targets:** Devices with under 25 GB free on the system drive
- **Built with:** Nexthink: Remote Actions + Campaigns
- **Remote action:** Disk cleanup and Invoke recycle bin cleanup (Library pack: Disk space management)
- **Campaign:** Disk cleanup invoke: "Your drive is nearly full. Choose a light clean (temporary files) or a deep clean (temporary files and Recycle Bin)."

| Option | What happens | What people may feel |
|---|---|---|
| One-off clean | Run Disk cleanup once on devices under 10 GB. They fill up again. | Little or nothing |
| Self-help campaign | A campaign lets people choose a light or deep clean (Library: Disk cleanup invoke). | Little or nothing |
| Weekly light clean | A scheduled remote action empties temp files and the Recycle Bin on devices under 25 GB. | Little or nothing |

Find the targets:

```
devices
| with device_performance.events during past 7d
| compute free_space = system_drive_free_space.avg()
| where free_space < 25GB
| list name, free_space
```

## Startup and logon

### Startup apps

Updaters and chat apps that start with Windows add tens of seconds to every logon.

- **Targets:** Windows devices with heavy apps starting at sign-in
- **Built with:** Nexthink: Remote Actions (scheduled) + Campaigns
- **Remote action:** Get startup impact, then Disable application from startup menu (Library: Level 1 checklist)
- **Campaign:** Notification: "To speed up your sign-in, these apps no longer start by themselves. Open them from Start when you need them."

| Option | What happens | What people may feel |
|---|---|---|
| Measure only | Run Get startup impact weekly to see which apps slow logons. No change yet. | Little or nothing |
| Disable them | Disable application from startup menu for the heavy apps. | "My app no longer opens when I sign in" |
| Disable and explain | The same, plus a campaign telling people which apps no longer start by themselves. | Little or nothing |

Find the targets:

```
session.logins during past 7d
| where time_until_desktop_is_ready > 30s
| summarize slow_logons = count() by device.name
| sort slow_logons desc
```

### Finance logon script

An old logon script maps drives one by one and waits on a server that moved. Every Finance sign-in waits for it.

- **Targets:** Finance devices running a slow drive-mapping logon script
- **Built with:** Intune or Group Policy (found with Nexthink)
- **Remote action:** None: a configuration change in Intune or Group Policy

| Option | What happens | What people may feel |
|---|---|---|
| Replace the script | Map drives with Intune or Group Policy preferences and retire the script. | Little or nothing |

Find the targets:

```
session.logins during past 7d
| where logon_script_duration > 10s
| summarize logons = count() by user.ad.department
```

## Apps

### Teams crashes

A corrupt Teams cache makes Teams crash or hang. Clearing it fixes most cases in a minute.

- **Targets:** Devices where Teams keeps crashing (corrupt cache)
- **Built with:** Nexthink: Workflow (events trigger) + Campaign thinklet + Remote action thinklet
- **Remote action:** Clear Microsoft Teams Cache (Library pack: MS Teams management)
- **Campaign:** Permission: "Teams has crashed several times today. Can we clear its cache? Teams will close for about a minute."

| Option | What happens | What people may feel |
|---|---|---|
| When people call | The service desk runs Clear Microsoft Teams Cache when someone rings. | Little or nothing |
| Self-help | People run the fix themselves from the self-service portal or Spark. | Little or nothing |
| Workflow with consent | Teams crashes trigger a workflow: a campaign asks permission, then the cache is cleared. | Little or nothing |
| Workflow, no asking | The workflow clears the cache straight away. | Teams closed in the middle of a call when the cache was cleared |

Find the targets:

```
execution.crashes during past 7d
| where binary.name == "ms-teams.exe"
| summarize crashes = number_of_crashes.sum() by device.name
| sort crashes desc
```

### Outlook add-in crashes

A legacy add-in crashes Outlook several times a week. Outlook down means email down.

- **Targets:** Devices with an old Outlook add-in that crashes Outlook
- **Built with:** Nexthink remote action now; Intune app deployment for the fix
- **Remote action:** A custom remote action that sets the add-in's LoadBehavior to 0 (signed script, run as the user)

| Option | What happens | What people may feel |
|---|---|---|
| Disable the add-in | A remote action turns the add-in off now. People lose its button until there is a fix. | "The button for our filing add-in has gone from Outlook" |
| Deploy the fixed version | Get the fixed add-in from the vendor and deploy it with Intune: slower, but nobody loses anything. | Little or nothing |

Find the targets:

```
execution.crashes during past 7d
| where binary.name == "outlook.exe"
| summarize crashes = number_of_crashes.sum() by device.name
| sort crashes desc
```

## Network and drivers

### Wi-Fi driver on EliteBook 840 G9

One Wi-Fi driver version blue-screens these laptops and drops calls. The vendor has a fixed driver.

- **Targets:** EliteBook 840 G9 laptops on the faulty Wi-Fi driver
- **Built with:** Intune (found and measured with Nexthink)
- **Remote action:** None: deploy the driver with Intune driver updates or Windows Update for Business

| Option | What happens | What people may feel |
|---|---|---|
| Push to all at once | Deploy the new driver to every affected laptop in one go. | Laptops lost Wi-Fi after an untested driver push |
| Pilot, then rings | Ten pilot laptops first, then the rest over two weeks, watching crashes in Nexthink. | Little or nothing |

Find the targets:

```
device_performance.system_crashes during past 7d
| summarize crashes = number_of_system_crashes.sum() by device.hardware.model
| sort crashes desc
```

### Antivirus scan time

A daily full scan at 12:00 pins the CPU on older laptops right in the working day.

- **Targets:** Windows devices running a full scan at midday
- **Built with:** Intune endpoint security policy (found with Nexthink)
- **Remote action:** None: a Defender Antivirus policy in Intune

| Option | What happens | What people may feel |
|---|---|---|
| Scan when idle | Change the Defender scan schedule in Intune to run outside working hours or when the device is idle. | Little or nothing |

Find the targets:

```
devices
| with device_performance.events during past 7d
| compute high_cpu = cpu.duration_with_high_usage.sum()
| sort high_cpu desc
| limit 20
```

### Manchester office Wi-Fi

The Manchester office has too few access points: signal is weak on the second floor and calls break up.

- **Targets:** Laptops in the Manchester office
- **Built with:** Facilities and network team (found and proved with Nexthink)
- **Remote action:** Get Wi-Fi signal strength (to measure)

| Option | What happens | What people may feel |
|---|---|---|
| Upgrade the access points | Survey and add access points. A facilities project with a one-off cost. | Little or nothing |

Find the targets:

```
connectivity.events during past 7d
| where wifi.signal_strength < -70dBm
| summarize devices = device.count() by device.location.site
```

## Hardware and OS

### Old devices (2018 models)

Eight-year-old devices with 8 GB of memory are slow to boot and run out of memory with Teams and a browser open.

- **Targets:** 2018 laptops and desktops with 8 GB of memory
- **Built with:** Procurement and Autopilot (targeted with Nexthink data)
- **Remote action:** None: a hardware project

| Option | What happens | What people may feel |
|---|---|---|
| Upgrade memory to 16 GB | A cheap fix for memory. Boots stay slow. | Little or nothing |
| Replace them | New laptops, set up with Autopilot over a few weeks. | A morning lost setting up a new laptop |
| Replace the worst only | Replace devices with a Frustrating technology score; upgrade memory on the rest. | A morning lost setting up a new laptop |

Find the targets:

```
devices during past 7d
| where hardware.memory <= 8GB
| summarize devices = count() by hardware.model
```

### Windows 10 devices

Windows 10 support ended on 14 October 2025. Eligible devices should move to Windows 11; the rest need replacing or Extended Security Updates.

- **Targets:** Windows 10 devices that can run Windows 11
- **Built with:** Intune feature updates + Nexthink campaign and readiness pack
- **Remote action:** None: an Intune feature update policy (Library: Windows 11 readiness and migration)
- **Campaign:** Schedule: "Your laptop is ready for Windows 11. Pick when to upgrade: tonight, lunchtime or now."

| Option | What happens | What people may feel |
|---|---|---|
| Upgrade in the day | A feature update installs during working hours: about an hour of downtime each. | A Windows 11 upgrade ran in the middle of the working day |
| Upgrade, people pick the time | A campaign lets people schedule the upgrade for the evening or lunch. | Little or nothing |

Find the targets:

```
devices during past 7d
| where operating_system.name == "Windows 10 Enterprise 22H2"
| list name, hardware.model
```

## Employees

### Sentiment survey

The DEX score is Technology plus Sentiment. Without asking people, you only see half the picture.

- **Targets:** Everyone
- **Built with:** Nexthink: Campaigns (scheduled)
- **Campaign:** DEX survey: "How satisfied are you with your laptop and IT tools?" plus two follow-ups (Library: Digital Experience Score pack)

| Option | What happens | What people may feel |
|---|---|---|
| Quarterly, 3 questions | A short survey every quarter. | Little or nothing |
| Monthly, 6 questions | A longer survey every month. | Survey fatigue: fewer people answer |
| Weekly pulse | A survey every week. | Too many surveys: people start ignoring IT notifications |

Find the targets:

```
campaign.responses during past 30d
| summarize responses = count() by state
```

### "You said, we did" updates

People rate IT higher when they hear what was fixed. Promising fixes that never land does the opposite.

- **Targets:** Everyone
- **Built with:** Nexthink: Campaigns
- **Campaign:** Notification: "You told us laptops were slow to start. This month we sped up sign-in by removing apps that started on their own."

| Option | What happens | What people may feel |
|---|---|---|
| Monthly update | A non-urgent campaign notification: what we fixed this month and what is next. | Little or nothing |

## Operations

### Monitors and alerts

Problems arrive without warning: a bad update, a broken driver. In week 3 of this simulation, a Patch Tuesday update starts crashing Outlook.

- **Targets:** The whole estate
- **Built with:** Nexthink: Alerts and Diagnostics + Workflows
- **Campaign:** Notification: "We know Outlook is crashing after this week's update. A fix is on its way: no need to call."

| Option | What happens | What people may feel |
|---|---|---|
| Built-in monitors | System and Library monitors email the team when crashes rise. | Little or nothing |
| Tuned monitors and a workflow | A custom monitor on Outlook crashes triggers a workflow that pauses the update ring and tells affected people. | Little or nothing |

Find the targets:

```
execution.crashes during past 1d
| where binary.name == "outlook.exe"
| summarize crashes = number_of_crashes.sum() by 1h
```

## Scripts in this repo

- [Invoke-DiskCleanup.ps1](../scripts/remote-actions/Invoke-DiskCleanup.ps1): temporary files and, if asked, the Recycle Bin.
- [Clear-TeamsCache.ps1](../scripts/remote-actions/Clear-TeamsCache.ps1): for a workflow, after a campaign asks permission.
- [Get-StartupImpact.ps1](../scripts/remote-actions/Get-StartupImpact.ps1): data collection for slow logons.
- [Restart-Device.ps1](../scripts/remote-actions/Restart-Device.ps1): restarts devices with long uptime, after consent.

Nexthink Library has ready-made, signed versions of many of these (for example the Disk space management and restart packs). Start there; write your own when you need something the Library does not do.

---

8/24 Elite DEX & Nexthink Lab. Facts checked against Nexthink's documentation on 8 December 2026. Country examples use the UK version of the lab; switch to the US in the lab for New York and Chicago, dollars and US privacy law. Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. See [LICENSE](../LICENSE).
