<#
.SYNOPSIS
    Nexthink remote action: lists the apps set to start when the employee signs in.

.DESCRIPTION
    Purpose : Data collection only. It changes nothing.
    Run as  : The interactive user (the employee), so it sees their own startup apps
              too. Nexthink's default is local system: change it under Advanced
              configuration.
    Trigger : Scheduled daily or weekly on devices with slow logons (see "Slow logons"
              in scripts/nql/query-library.md), or manually from Device View.
    Outputs : StartupItemCount (uint32), StartupItems (string list)

    What it reads:
      HKCU and HKLM ...\CurrentVersion\Run (and the 32-bit HKLM key)
      The employee's Startup folder and the all-users Startup folder

    Limits: apps that people switched off in Task Manager can still be listed, and
    scheduled tasks or services that start at sign-in are not included. A string list
    output holds up to 1024 bytes; Nexthink truncates anything longer.

    Use the counts to decide what to remove or delay with Intune, then measure logon
    speed again in Nexthink.

    Keep the file as UTF-8 with BOM and CRLF line endings, and sign it before import.

    8/24 Elite DEX & Nexthink Lab. Copyright 2026 Pitch & Create Limited. See LICENSE.
#>
param()

trap {
    $host.UI.WriteErrorLine("Reading startup apps failed: $($_.Exception.Message)")
    exit 1
}
$ErrorActionPreference = 'Stop'

$nxtDll = if ($env:NEXTHINK) { Join-Path $env:NEXTHINK 'RemoteActions\nxtremoteactions.dll' } else { '' }
if ($nxtDll -and (Test-Path -LiteralPath $nxtDll)) {
    Add-Type -Path $nxtDll
} elseif (-not ('Nxt' -as [type])) {
    Add-Type -TypeDefinition @'
public static class Nxt {
    public static void WriteOutputUInt32(string name, uint value) { System.Console.WriteLine(name + " = " + value); }
    public static void WriteOutputStringList(string name, string[] value) { System.Console.WriteLine(name + " = " + string.Join(", ", value)); }
}
'@
}

$names = New-Object System.Collections.Generic.List[string]

$runKeys = @(
    'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run',
    'HKLM:\Software\Microsoft\Windows\CurrentVersion\Run',
    'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Run'
)
foreach ($key in $runKeys) {
    if (Test-Path -LiteralPath $key) {
        foreach ($value in (Get-Item -LiteralPath $key).GetValueNames()) {
            if ($value) { $names.Add($value) }
        }
    }
}

$folders = @([Environment]::GetFolderPath('Startup'), [Environment]::GetFolderPath('CommonStartup'))
foreach ($folder in $folders) {
    if ($folder -and (Test-Path -LiteralPath $folder)) {
        Get-ChildItem -LiteralPath $folder -File -Force -ErrorAction SilentlyContinue |
            Where-Object { $_.Name -ne 'desktop.ini' } |
            ForEach-Object { $names.Add($_.BaseName) }
    }
}

$unique = @($names | Sort-Object -Unique)

[Nxt]::WriteOutputUInt32('StartupItemCount', [uint32]$unique.Count)
[Nxt]::WriteOutputStringList('StartupItems', [string[]]$unique)
exit 0
