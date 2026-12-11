<#
.SYNOPSIS
    Installs the Nexthink Collector on Windows, quietly and without a restart.
    Use it as the install command of an Intune Win32 app, or run it by hand on a test PC.

.DESCRIPTION
    Put this script, Nexthink_Collector.msi and customer-key.txt in one folder, wrap the
    folder with the Microsoft Win32 Content Prep Tool, then in Intune:
      Install command   : powershell.exe -ExecutionPolicy Bypass -File .\Install-NexthinkCollector.ps1 -InstanceAddress contoso.eu.nexthink.cloud
      Uninstall command : msiexec.exe /x {product code} /qn
      Install behaviour : System
      Detection         : MSI product code (Intune reads it from the MSI), or
                          Detect-NexthinkCollector.ps1 if you cannot use the MSI rule
      Assignment        : Required, to a pilot group first

    The customer key (CRD_KEY) comes from the Nexthink web interface. Treat it as a
    secret: keep customer-key.txt out of source control (it is in .gitignore) and out of
    screenshots. The msiexec verbose log can include the values you pass, so treat the
    log as sensitive too.

    Settings follow Nexthink's MSI parameter reference: DRV_IP, CRD_PORT=443 and CRD_KEY
    are required, with DATA_OVER_TCP=enable. 'unrestricted' is deliberately not offered
    for remote actions: it lets unsigned scripts run.

    Exit codes are passed through from msiexec: 0 success, 3010 success with a restart
    needed later, 1603 a fatal error (read the log).

.EXAMPLE
    .\Install-NexthinkCollector.ps1 -InstanceAddress contoso.eu.nexthink.cloud -Tag Pilot

    8/24 Elite DEX & Nexthink Lab. Copyright 2026 Pitch & Create Limited. See LICENSE.
#>
[CmdletBinding()]
param(
    # Your instance address, for example contoso.eu.nexthink.cloud
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$')]
    [string]$InstanceAddress,

    # The customer key. Leave it out to read customer-key.txt next to this script.
    [string]$CustomerKey,
    [string]$CustomerKeyFile = (Join-Path $PSScriptRoot 'customer-key.txt'),

    # Which remote action scripts may run on the device.
    [ValidateSet('signed_trusted_or_nexthink', 'signed_trusted', 'disabled')]
    [string]$RemoteActionPolicy = 'signed_trusted_or_nexthink',

    # Whether campaigns can reach the device.
    [ValidateSet('enable_except_on_server_os', 'enable', 'disable')]
    [string]$Engage = 'enable_except_on_server_os',

    # Optional text tag, for example Pilot or Wave1, to filter devices in NQL.
    [string]$Tag,

    # Only when traffic must go through a proxy.
    [string]$ProxyAddress,
    [string]$ProxyPort = '8080',

    [string]$MsiPath = (Join-Path $PSScriptRoot 'Nexthink_Collector.msi'),
    [string]$LogPath = (Join-Path $env:WINDIR 'Temp\NexthinkCollector.log')
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $MsiPath)) { throw "The installer was not found at $MsiPath." }
if (-not $CustomerKey) {
    if (-not (Test-Path -LiteralPath $CustomerKeyFile)) { throw "No customer key: pass -CustomerKey or add $CustomerKeyFile." }
    $CustomerKey = (Get-Content -LiteralPath $CustomerKeyFile -Raw).Trim()
}
if (-not $CustomerKey) { throw 'The customer key is empty.' }

$msiArgs = @(
    '/i', "`"$MsiPath`"", '/qn', '/l*v', "`"$LogPath`"",
    "DRV_IP=$InstanceAddress",
    'CRD_PORT=443',
    "CRD_KEY=$CustomerKey",
    'DATA_OVER_TCP=enable',
    'REBOOT=ReallySuppress'
)
if ($RemoteActionPolicy -ne 'signed_trusted_or_nexthink') { $msiArgs += "RA_EXECUTION_POLICY=$RemoteActionPolicy" }
if ($Engage -ne 'enable_except_on_server_os') { $msiArgs += "ENGAGE=$Engage" }
if ($Tag) { $msiArgs += ('DRV_STRING_TAG="{0}"' -f ($Tag -replace '"', '')) }
if ($ProxyAddress) { $msiArgs += "PROXY_ADDRESS=$ProxyAddress"; $msiArgs += "PROXY_PORT=$ProxyPort" }

Write-Output "Installing the Nexthink Collector for $InstanceAddress (log: $LogPath)"
$process = Start-Process -FilePath (Join-Path $env:WINDIR 'System32\msiexec.exe') -ArgumentList $msiArgs -Wait -PassThru
Write-Output "msiexec finished with exit code $($process.ExitCode)"
exit $process.ExitCode
