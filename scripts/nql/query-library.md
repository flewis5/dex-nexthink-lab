# NQL query library

The queries from the lab, ready to paste into Investigations. Each was checked against the lab's simulated fleet; on your own instance, check field names against Nexthink's data model reference first, as they can change between releases.

## First queries

### List every device

Show every device the Collector reports.

```
devices during past 7d
```

Every NQL query starts with a table. The devices table holds one row per device with its hardware, OS and location.

### Only the Macs

List the name and model of every macOS device.

```
devices during past 7d
| where operating_system.platform == macOS
| list name, hardware.model
```

where filters rows; list picks the columns. Values such as macOS or Windows can be written without quotes.

### How many of each model?

Count the devices for each hardware model.

```
devices during past 7d
| summarize devices = count() by hardware.model
```

summarize ... by turns rows into totals per group: the basis of every dashboard widget.

### Who never restarts?

List devices not fully restarted for more than 7 days, longest first.

```
devices during past 7d
| where boot.days_since_last_full_boot > 7
| list name, boot.days_since_last_full_boot
| sort boot.days_since_last_full_boot desc
```

This list is exactly the target for a restart campaign.

### Laptops short on memory

Find laptops with 8 GB of memory or less.

```
devices during past 7d
| where hardware.type == laptop and hardware.memory <= 8GB
| list name, hardware.model
```

NQL understands units: 8GB, 2000MB, 60s, 2min.

## Find the problems

### Nearly full drives

List devices with less than 10 GB free on the system drive, using the average over the last 7 days.

```
devices
| with device_performance.events during past 7d
| compute free_space = system_drive_free_space.avg()
| where free_space < 10GB
| list name, free_space
```

with joins an event table to each device; compute turns the events into one value per device.

### Slow logons

List Windows logons that took more than 60 seconds to reach a ready desktop, with the device and user.

```
session.logins during past 7d
| where time_until_desktop_is_ready > 60s
| list device.name, user.name, time_until_desktop_is_ready
```

Event tables link to their device and user: device.name, user.name, user.ad.department.

### Which apps crash most?

Total the crashes for each app (binary) and put the worst first.

```
execution.crashes during past 7d
| summarize crashes = number_of_crashes.sum() by binary.name
| sort crashes desc
```

Sum the count field, not count(): one row can hold several crashes.

### Blue screens by model

Total system crashes for each hardware model.

```
device_performance.system_crashes during past 7d
| summarize crashes = number_of_system_crashes.sum() by device.hardware.model
| sort crashes desc
```

Grouping by model turns scattered blue screens into one driver problem.

### Weak Wi-Fi by site

Count devices with a Wi-Fi signal weaker than -70 dBm at each site.

```
connectivity.events during past 7d
| where wifi.signal_strength < -70
| summarize devices = device.count() by device.location.site
```

A cluster at one site points to the building, not the laptops.

## Prioritise with the DEX score

### The fleet DEX score

Work out the average DEX score across all employees.

```
dex.scores during past 24h
| summarize dex = value.avg()
```

Nexthink recommends averaging per-employee scores to get a population score.

### The ten unhappiest

List the 10 employees with the lowest DEX score, lowest first.

```
dex.scores during past 24h
| sort value asc
| limit 10
| list user.name, value
```

Start investigations with the people who suffer most.

### What logons cost the score

Find the average points the score loses to logon speed.

```
dex.scores during past 24h
| summarize logon_impact = endpoint.logon_speed_score_impact.avg()
```

Score impact tells you which fix buys the most points.

### Scores by department

Average the DEX score for each department, lowest first.

```
dex.scores during past 24h
| summarize dex = value.avg() by user.ad.department
| sort dex asc
```

Department views find local causes, such as one team's logon script.

## Targets for fixes and monitors

### Restart campaign target

List Windows devices not restarted for more than 7 days: the target for a restart campaign.

```
devices during past 7d
| where operating_system.platform == Windows and boot.days_since_last_full_boot > 7
| list name, boot.days_since_last_full_boot
```

Remote actions and campaigns are targeted with exactly this kind of query.

### Teams crash trigger

List devices where Teams (ms-teams.exe) crashed 3 or more times.

```
execution.crashes during past 7d
| where binary.name == "ms-teams.exe" and number_of_crashes >= 3
| list device.name, number_of_crashes
```

A Scheduled workflow can target exactly these devices. An Events trigger works differently: it reacts to each crash as it arrives, with a simpler query such as execution.crashes | where binary.name == "ms-teams.exe".

### The slow logon script

Count logons with a logon script over 10 seconds, by department.

```
session.logins during past 7d
| where logon_script_duration > 10s
| summarize logons = count() by user.ad.department
```

One department, one script: a configuration fix, not a hardware one.

### Poor calls by device

Count poor-quality Teams calls for each device and show the worst 10.

```
collaboration.sessions during past 7d
| summarize poor_calls = countif(call.quality == poor) by device.name
| sort poor_calls desc
| limit 10
```

countif counts only rows that match: perfect for poor calls or failed runs.

## Targets for each fix in the playbook

### Restart reminders

Devices not restarted for more than 7 days.

```
devices during past 7d
| where operating_system.platform == Windows and boot.days_since_last_full_boot > 7
| list name, boot.days_since_last_full_boot
```

### Disk cleanup

Devices with under 25 GB free on the system drive.

```
devices
| with device_performance.events during past 7d
| compute free_space = system_drive_free_space.avg()
| where free_space < 25GB
| list name, free_space
```

### Startup apps

Windows devices with heavy apps starting at sign-in.

```
session.logins during past 7d
| where time_until_desktop_is_ready > 30s
| summarize slow_logons = count() by device.name
| sort slow_logons desc
```

### Finance logon script

Finance devices running a slow drive-mapping logon script.

```
session.logins during past 7d
| where logon_script_duration > 10s
| summarize logons = count() by user.ad.department
```

### Teams crashes

Devices where Teams keeps crashing (corrupt cache).

```
execution.crashes during past 7d
| where binary.name == "ms-teams.exe"
| summarize crashes = number_of_crashes.sum() by device.name
| sort crashes desc
```

### Outlook add-in crashes

Devices with an old Outlook add-in that crashes Outlook.

```
execution.crashes during past 7d
| where binary.name == "outlook.exe"
| summarize crashes = number_of_crashes.sum() by device.name
| sort crashes desc
```

### Wi-Fi driver on EliteBook 840 G9

EliteBook 840 G9 laptops on the faulty Wi-Fi driver.

```
device_performance.system_crashes during past 7d
| summarize crashes = number_of_system_crashes.sum() by device.hardware.model
| sort crashes desc
```

### Antivirus scan time

Windows devices running a full scan at midday.

```
devices
| with device_performance.events during past 7d
| compute high_cpu = cpu.duration_with_high_usage.sum()
| sort high_cpu desc
| limit 20
```

### Manchester office Wi-Fi

Laptops in the Manchester office.

```
connectivity.events during past 7d
| where wifi.signal_strength < -70dBm
| summarize devices = device.count() by device.location.site
```

### Old devices (2018 models)

2018 laptops and desktops with 8 GB of memory.

```
devices during past 7d
| where hardware.memory <= 8GB
| summarize devices = count() by hardware.model
```

### Windows 10 devices

Windows 10 devices that can run Windows 11.

```
devices during past 7d
| where operating_system.name == "Windows 10 Enterprise 22H2"
| list name, hardware.model
```

### Sentiment survey

Everyone.

```
campaign.responses during past 30d
| summarize responses = count() by state
```

### Monitors and alerts

The whole estate.

```
execution.crashes during past 1d
| where binary.name == "outlook.exe"
| summarize crashes = number_of_crashes.sum() by 1h
```

## For workflows and monitors (from the console lab)

### Teams crashing on a device (workflow Events trigger)

An Events trigger reacts to each crash as Nexthink receives it, so it filters single events and does not count them.

```
execution.crashes
| where binary.name == "ms-teams.exe"
```

To act only after several crashes, use a Scheduled workflow whose target query counts them, like "Teams crash trigger" above.

### Outlook crashes across the estate (monitor, metric change)

```
execution.crashes during past 1d
| where binary.name == "outlook.exe"
| summarize crashes = number_of_crashes.sum()
```

---

8/24 Elite DEX & Nexthink Lab. Facts checked against Nexthink's documentation on 8 December 2026. Country examples use the UK version of the lab; switch to the US in the lab for New York and Chicago, dollars and US privacy law. Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. See [LICENSE](../../LICENSE).
