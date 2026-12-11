<#
.SYNOPSIS
    Nexthink remote action: restarts a device that has not fully restarted for a while,
    after a short warning.

.DESCRIPTION
    Purpose : Remediation, with data collection.
    Run as  : Local system (Nexthink's default), because restarting needs admin rights.
    Trigger : From a workflow, after a campaign has asked the employee and they chose
              "Restart now" or a time. Do not schedule it against people's wishes.
              Target: "Who never restarts?" in scripts/nql/query-library.md.
    Outputs : RestartScheduled (bool), UptimeDays (float), LastFullBoot (date and time)

    It skips devices that restarted recently, so a second run does nothing harmful.
    With Fast Startup on, shutting down and switching on again is not a full restart,
    which is why uptime keeps growing on laptops that are never restarted.

    Asking first: the lab's console teaches the workflow route (a Campaign thinklet,
    then this remote action). A remote action can also ask by itself with Nexthink's
    campaign library (nxtcampaignaction.dll: RunCampaign, GetResponseStatus and
    GetResponseAnswer). See "Writing scripts for remote actions on Windows" in
    Nexthink's documentation.

    Keep the file as UTF-8 with BOM and CRLF line endings, and sign it before import.

    8/24 Elite DEX & Nexthink Lab. Copyright 2026 Pitch & Create Limited. See LICENSE.
#>
param(
    # Minutes between the warning and the restart.
    [string]$DelayMinutes = '10',
    # Skip devices that fully restarted less than this many days ago.
    [string]$MinimumUptimeDays = '7',
    # The message Windows shows. Keep it short and say why.
    [string]$Message = 'IT is restarting this device in a few minutes to finish updates and clear memory. Please save your work.'
)

trap {
    $host.UI.WriteErrorLine("Restart failed: $($_.Exception.Message)")
    exit 1
}
$ErrorActionPreference = 'Stop'

$nxtDll = if ($env:NEXTHINK) { Join-Path $env:NEXTHINK 'RemoteActions\nxtremoteactions.dll' } else { '' }
if ($nxtDll -and (Test-Path -LiteralPath $nxtDll)) {
    Add-Type -Path $nxtDll
} elseif (-not ('Nxt' -as [type])) {
    Add-Type -TypeDefinition @'
public static class Nxt {
    public static void WriteOutputFloat(string name, float value) { System.Console.WriteLine(name + " = " + value); }
    public static void WriteOutputBool(string name, bool value) { System.Console.WriteLine(name + " = " + value); }
    public static void WriteOutputDateTime(string name, System.DateTime value) { System.Console.WriteLine(name + " = " + value.ToString("u")); }
}
'@
}

$delay = 10
if (-not [int]::TryParse($DelayMinutes, [ref]$delay) -or $delay -lt 1 -or $delay -gt 600) { throw "DelayMinutes must be between 1 and 600, not '$DelayMinutes'." }
$minDays = 7.0
if (-not [double]::TryParse($MinimumUptimeDays, [ref]$minDays)) { throw "MinimumUptimeDays must be a number, not '$MinimumUptimeDays'." }

$lastBoot = (Get-CimInstance -ClassName Win32_OperatingSystem).LastBootUpTime
$uptimeDays = ((Get-Date) - $lastBoot).TotalDays
$scheduled = $false

if ($uptimeDays -ge $minDays) {
    $seconds = $delay * 60
    $text = if ($Message.Length -gt 500) { $Message.Substring(0, 500) } else { $Message }
    # /d p:4:1 records the reason as planned application maintenance.
    & "$env:WINDIR\System32\shutdown.exe" /r /t $seconds /c $text /d p:4:1
    # 1190 means a restart was already scheduled, which is fine.
    if ($LASTEXITCODE -ne 0 -and $LASTEXITCODE -ne 1190) { throw "shutdown.exe returned $LASTEXITCODE." }
    $scheduled = $true
}

[Nxt]::WriteOutputBool('RestartScheduled', $scheduled)
[Nxt]::WriteOutputFloat('UptimeDays', [float][math]::Round($uptimeDays, 1))
[Nxt]::WriteOutputDateTime('LastFullBoot', $lastBoot)
exit 0
