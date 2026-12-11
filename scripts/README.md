# Scripts

Real scripts that go with the lab. The lab page itself never runs them and never connects to anything.

## Remote actions (Windows PowerShell)

| Script | Purpose | Run as | Outputs |
|---|---|---|---|
| [Invoke-DiskCleanup.ps1](remote-actions/Invoke-DiskCleanup.ps1) | Clears the employee's old temporary files and, if asked, their Recycle Bin | Employee | FreedMB, FreeSpaceGB, RecycleBinEmptied |
| [Clear-TeamsCache.ps1](remote-actions/Clear-TeamsCache.ps1) | Closes Teams, clears its cache and starts it again. Use it from a workflow after a campaign asks permission | Employee | TeamsWasRunning, TeamsClient, FreedMB, TeamsRestarted |
| [Get-StartupImpact.ps1](remote-actions/Get-StartupImpact.ps1) | Lists the apps that start at sign-in, for slow logons. Changes nothing | Employee | StartupItemCount, StartupItems |
| [Restart-Device.ps1](remote-actions/Restart-Device.ps1) | Restarts devices with long uptime after a warning, skipping recent restarts. Use it after consent | Local system | RestartScheduled, UptimeDays, LastFullBoot |

Nexthink runs remote actions as **local system** by default. Set the three employee scripts to the **interactive user** under Advanced configuration: their work is in the employee's profile, not the system account's.

Each script:

- writes fixed output names with Nexthink's `[Nxt]::WriteOutput...` methods, so Nexthink lists them when you import the script;
- ends with exit code 1 on any error (a `trap` block), so failures show as failures;
- takes its parameters as text, as Nexthink passes them;
- prints its outputs when run outside Nexthink, so you can test it on your own PC first.

### Before you import one

1. Run it on a test PC: `powershell.exe -ExecutionPolicy Bypass -File .\Invoke-DiskCleanup.ps1`.
2. Check it: `.\tools\Test-RemoteActionScript.ps1 -Path .\remote-actions\Invoke-DiskCleanup.ps1` (UTF-8 with BOM, CRLF line endings, fixed output names, a trap block).
3. Sign it: `.\tools\Sign-RemoteAction.ps1 -Path .\remote-actions\Invoke-DiskCleanup.ps1`. Your code-signing certificate must be in Trusted Publishers on the devices; deploy it with Intune first.
4. In Nexthink: Remote Actions > Manage remote actions > New remote action. Upload the script, set the purpose, triggers and run-as account, then test it on one device before anything else.

The files here are saved as UTF-8 with BOM and CRLF line endings, as Nexthink asks. If your editor or Git changes that, the checker will tell you.

## Collector deployment

| File | Purpose |
|---|---|
| [Install-NexthinkCollector.ps1](collector/Install-NexthinkCollector.ps1) | Installs the Windows Collector quietly, without a restart, for an Intune Win32 app. Reads the customer key from `customer-key.txt`, which is never committed |
| [Detect-NexthinkCollector.ps1](collector/Detect-NexthinkCollector.ps1) | Intune detection script, for when you cannot use the MSI product code rule |
| [macOS.md](collector/macOS.md) | The order that matters on Macs: Full Disk Access, managed login items, then the installer |

## NQL

[nql/query-library.md](nql/query-library.md) holds every query from the lab, plus the targets for each fix and the queries behind the workflow and monitor in the console lab.

## Safety

These scripts change devices. Test on a pilot group first, with the people involved told what will happen. They are provided as they are, without warranty: see [LICENSE](../LICENSE).
