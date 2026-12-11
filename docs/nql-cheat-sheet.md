# NQL cheat sheet

Nexthink Query Language asks questions of the data: a table, a time frame, then steps joined with pipes. Everything here runs in the lab's **NQL lab** against the simulated fleet, and the table and field names follow Nexthink's data model.

## The shape of a query

**Pick a table and time**

```
execution.crashes during past 7d
```

**Filter rows**

```
| where binary.name == "outlook.exe"
```

**Choose columns**

```
| list device.name, number_of_crashes
```

**Totals per group**

```
| summarize crashes = number_of_crashes.sum() by device.name
```

**Order and trim**

```
| sort crashes desc
| limit 10
```

**Join events to devices**

```
devices
| with device_performance.events during past 7d
| compute free = system_drive_free_space.avg()
```

**Count matching rows**

```
| summarize poor = countif(call.quality == poor)
```

## Tips

- Units are understood: `8GB`, `2000MB`, `60s`, `2min`.
- Values such as `macOS`, `laptop` or `poor` can be written without quotes; text with dots, such as `"outlook.exe"`, needs them.
- `with` joins an event table to each device; `include` keeps devices with no events too.
- `summarize ... by` gives one row per group: the basis of every dashboard widget and monitor.
- Save the queries you use for targeting: the same query feeds a remote action, a campaign and a monitor.

## Tables in the lab

| Table | What it holds | Fields used in the lab |
|---|---|---|
| `devices` | Devices and their properties | `name`, `hardware.manufacturer`, `hardware.model`, `hardware.type`, `hardware.memory`, `operating_system.platform`, `operating_system.name`, `boot.days_since_last_full_boot`, `boot.last_full_boot_duration`, `location.site`, `location.country`, `entity`, `connectivity.last_connectivity_type` |
| `users` | Users and Entra ID attributes | `name`, `upn`, `ad.department`, `ad.office`, `is_person` |
| `device_performance.events` | CPU, memory, disk (seven-day averages per device) | `cpu_usage`, `cpu.duration_with_high_usage`, `used_memory`, `installed_memory`, `system_drive_capacity`, `system_drive_free_space`, `disk_queue_length`, `device.name`, `device.hardware.model`, `device.location.site`, `device.operating_system.platform`, `user.name`, `user.ad.department` |
| `device_performance.boots` | Boots (Windows) | `duration`, `type`, `number_of_boots`, `device.name`, `device.hardware.model`, `device.location.site`, `device.operating_system.platform`, `user.name`, `user.ad.department` |
| `device_performance.system_crashes` | Blue screens | `number_of_system_crashes`, `label`, `error_code_hexadecimal`, `device.name`, `device.hardware.model`, `device.location.site`, `device.operating_system.platform`, `user.name`, `user.ad.department` |
| `session.logins` | Logons (Windows) | `time_until_desktop_is_ready`, `time_until_desktop_is_visible`, `logon_script_duration`, `profile_load_duration`, `number_of_logins`, `device.name`, `device.hardware.model`, `device.location.site`, `device.operating_system.platform`, `user.name`, `user.ad.department` |
| `execution.crashes` | App crashes | `binary.name`, `number_of_crashes`, `crash_on_start`, `device.name`, `device.hardware.model`, `device.location.site`, `device.operating_system.platform`, `user.name`, `user.ad.department` |
| `connectivity.events` | Wi-Fi signal (laptops) | `wifi.signal_strength`, `wifi.ssid`, `primary_physical_adapter.type`, `device.name`, `device.hardware.model`, `device.location.site`, `device.operating_system.platform`, `user.name`, `user.ad.department` |
| `collaboration.sessions` | Teams calls | `call.quality`, `application`, `device.name`, `device.hardware.model`, `device.location.site`, `device.operating_system.platform`, `user.name`, `user.ad.department` |
| `dex.scores` | DEX scores per employee | `value`, `technology.value`, `endpoint.boot_speed_value`, `endpoint.boot_speed_score_impact`, `endpoint.logon_speed_value`, `endpoint.logon_speed_score_impact`, `endpoint.software_reliability_value`, `endpoint.software_reliability_score_impact`, `endpoint.system_crash_value`, `endpoint.system_crash_score_impact`, `endpoint.device_performance_value`, `endpoint.device_performance_score_impact`, `endpoint.memory_usage_value`, `endpoint.memory_usage_score_impact`, `endpoint.disk_queue_length_value`, `endpoint.disk_queue_length_score_impact`, `endpoint.wifi_signal_strength_value`, `endpoint.wifi_signal_strength_score_impact`, `endpoint.collaboration_value`, `endpoint.collaboration_score_impact`, `device.name`, `device.hardware.model`, `device.location.site`, `device.operating_system.platform`, `user.name`, `user.ad.department` |

The real data model has many more tables and fields: see Nexthink's NQL data model reference.

---

8/24 Elite DEX & Nexthink Lab. Facts checked against Nexthink's documentation on 8 December 2026. Country examples use the UK version of the lab; switch to the US in the lab for New York and Chicago, dollars and US privacy law. Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. See [LICENSE](../LICENSE).
