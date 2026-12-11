<#
.SYNOPSIS
    Nexthink remote action: frees disk space by clearing the employee's old temporary
    files and, if you ask it to, their Recycle Bin.

.DESCRIPTION
    Purpose : Remediation, with data collection.
    Run as  : The interactive user (the employee). Nexthink's default is local system,
              so change it under Advanced configuration. It needs no admin rights.
    Trigger : Manual from Device View, scheduled weekly, or from a workflow after a
              self-help campaign. Target devices low on space with the query
              "Nearly full drives" in scripts/nql/query-library.md.
    Outputs : FreedMB (float), FreeSpaceGB (float), RecycleBinEmptied (bool)

    Before you import it:
      1. Test it on your own PC. Outside Nexthink it prints the outputs instead.
      2. Keep the file as UTF-8 with BOM and CRLF line endings (scripts/tools checks this).
      3. Sign it with your code-signing certificate (scripts/tools/Sign-RemoteAction.ps1).

    Nexthink Library already has a disk cleanup remote action. Use this one to learn,
    or when you need a version you fully control.

    8/24 Elite DEX & Nexthink Lab. Copyright 2026 Pitch & Create Limited. See LICENSE.
#>
param(
    # Only delete temporary files older than this many days.
    [string]$OlderThanDays = '2',
    # 'true' also empties the employee's Recycle Bin. Tell people first, in the campaign.
    [string]$EmptyRecycleBin = 'false'
)

# Any error ends the script with exit code 1, so Nexthink records a failure, not a success.
trap {
    $host.UI.WriteErrorLine("Disk cleanup failed: $($_.Exception.Message)")
    exit 1
}
$ErrorActionPreference = 'Stop'

# The Nexthink output library. Outside Nexthink, a stand-in prints the outputs.
$nxtDll = if ($env:NEXTHINK) { Join-Path $env:NEXTHINK 'RemoteActions\nxtremoteactions.dll' } else { '' }
if ($nxtDll -and (Test-Path -LiteralPath $nxtDll)) {
    Add-Type -Path $nxtDll
} elseif (-not ('Nxt' -as [type])) {
    Add-Type -TypeDefinition @'
public static class Nxt {
    public static void WriteOutputFloat(string name, float value) { System.Console.WriteLine(name + " = " + value); }
    public static void WriteOutputBool(string name, bool value) { System.Console.WriteLine(name + " = " + value); }
}
'@
}

function Get-FreeBytes {
    $disk = Get-CimInstance -ClassName Win32_LogicalDisk -Filter "DeviceID='$env:SystemDrive'"
    return [double]$disk.FreeSpace
}

$days = 2
if (-not [int]::TryParse($OlderThanDays, [ref]$days) -or $days -lt 0) { throw "OlderThanDays must be a whole number, not '$OlderThanDays'." }
$cutoff = (Get-Date).AddDays(-$days)
$before = Get-FreeBytes

# 1. The employee's temporary files older than the cut-off. Files in use are skipped.
Get-ChildItem -LiteralPath $env:TEMP -Recurse -Force -File -ErrorAction SilentlyContinue |
    Where-Object { $_.LastWriteTime -lt $cutoff } |
    Remove-Item -Force -ErrorAction SilentlyContinue

# Then any folders left empty, deepest first.
Get-ChildItem -LiteralPath $env:TEMP -Recurse -Force -Directory -ErrorAction SilentlyContinue |
    Sort-Object -Property { $_.FullName.Length } -Descending |
    Where-Object { -not (Get-ChildItem -LiteralPath $_.FullName -Force -ErrorAction SilentlyContinue) } |
    Remove-Item -Force -ErrorAction SilentlyContinue

# 2. The Recycle Bin, only when the parameter says so.
$emptied = $false
if ($EmptyRecycleBin -eq 'true') {
    Clear-RecycleBin -DriveLetter $env:SystemDrive.TrimEnd(':') -Force -ErrorAction SilentlyContinue
    $emptied = $true
}

$after = Get-FreeBytes
$freedMB = [math]::Max(0, ($after - $before) / 1MB)

# Fixed output names, written once each.
[Nxt]::WriteOutputFloat('FreedMB', [float][math]::Round($freedMB, 1))
[Nxt]::WriteOutputFloat('FreeSpaceGB', [float][math]::Round($after / 1GB, 1))
[Nxt]::WriteOutputBool('RecycleBinEmptied', $emptied)
exit 0
