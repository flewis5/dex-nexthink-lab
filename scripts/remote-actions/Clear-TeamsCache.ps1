<#
.SYNOPSIS
    Nexthink remote action: closes Microsoft Teams, clears its cache and starts it again.

.DESCRIPTION
    Purpose : Remediation, with data collection.
    Run as  : The interactive user (the employee), set under Advanced configuration.
              Not local system, Nexthink's default: the cache is in the employee's
              profile, and as local system the script would clear the wrong one.
    Trigger : Workflow only, after a campaign asks permission (it closes Teams, which
              ends any call). Never on a schedule. Engineers can also run it on request.
    Outputs : TeamsWasRunning (bool), TeamsClient (string), FreedMB (float),
              TeamsRestarted (bool)

    Cache folders, from Microsoft's "Clear the Teams client cache" article:
      New Teams     : %LOCALAPPDATA%\Packages\MSTeams_8wekyb3d8bbwe\LocalCache\Microsoft\MSTeams
      Classic Teams : %APPDATA%\Microsoft\Teams

    The outputs never include folder paths, because paths contain the username.

    Keep the file as UTF-8 with BOM and CRLF line endings, and sign it before import.

    8/24 Elite DEX & Nexthink Lab. Copyright 2026 Pitch & Create Limited. See LICENSE.
#>
param(
    # 'true' starts Teams again afterwards, if it was running before.
    [string]$RestartTeams = 'true'
)

trap {
    $host.UI.WriteErrorLine("Clearing the Teams cache failed: $($_.Exception.Message)")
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
    public static void WriteOutputString(string name, string value) { System.Console.WriteLine(name + " = " + value); }
}
'@
}

function Get-FolderBytes([string]$Path) {
    if (-not (Test-Path -LiteralPath $Path)) { return 0 }
    $sum = (Get-ChildItem -LiteralPath $Path -Recurse -Force -File -ErrorAction SilentlyContinue |
        Measure-Object -Property Length -Sum).Sum
    if ($sum) { return [double]$sum } else { return 0 }
}

$newCache = Join-Path $env:LOCALAPPDATA 'Packages\MSTeams_8wekyb3d8bbwe\LocalCache\Microsoft\MSTeams'
$classicCache = Join-Path $env:APPDATA 'Microsoft\Teams'

# 1. Close Teams. ms-teams is the new client, Teams the classic one.
$running = @(Get-Process -Name 'ms-teams', 'Teams' -ErrorAction SilentlyContinue)
$wasRunning = $running.Count -gt 0
if ($wasRunning) {
    $running | Stop-Process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 5
}

# 2. Empty each cache folder that exists. Locked files are skipped.
$freed = 0
$clients = @()
foreach ($item in @(@{ Name = 'new'; Path = $newCache }, @{ Name = 'classic'; Path = $classicCache })) {
    if (Test-Path -LiteralPath $item.Path) {
        $before = Get-FolderBytes $item.Path
        Get-ChildItem -LiteralPath $item.Path -Force -ErrorAction SilentlyContinue |
            Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
        $freed += [math]::Max(0, $before - (Get-FolderBytes $item.Path))
        $clients += $item.Name
    }
}
$client = if ($clients.Count -eq 2) { 'both' } elseif ($clients.Count -eq 1) { $clients[0] } else { 'none' }

# 3. Start Teams again, only if it was running before.
$restarted = $false
if ($wasRunning -and $RestartTeams -eq 'true') {
    $pkg = Get-AppxPackage -Name 'MSTeams' -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($pkg) {
        $appId = @(($pkg | Get-AppxPackageManifest).Package.Applications.Application.Id)[0]
        Start-Process -FilePath 'explorer.exe' -ArgumentList "shell:AppsFolder\$($pkg.PackageFamilyName)!$appId"
        $restarted = $true
    } elseif (Test-Path -LiteralPath (Join-Path $env:LOCALAPPDATA 'Microsoft\Teams\Update.exe')) {
        Start-Process -FilePath (Join-Path $env:LOCALAPPDATA 'Microsoft\Teams\Update.exe') -ArgumentList '--processStart "Teams.exe"'
        $restarted = $true
    }
}

[Nxt]::WriteOutputBool('TeamsWasRunning', $wasRunning)
[Nxt]::WriteOutputString('TeamsClient', $client)
[Nxt]::WriteOutputFloat('FreedMB', [float][math]::Round($freed / 1MB, 1))
[Nxt]::WriteOutputBool('TeamsRestarted', $restarted)
exit 0
