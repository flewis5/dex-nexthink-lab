<#
.SYNOPSIS
    Intune custom detection script for the Nexthink Collector.

.DESCRIPTION
    Prefer Intune's MSI product code rule: it is exact and needs no script. Use this
    script only when you cannot, for example after repackaging.

    Intune treats the app as installed when the script exits with 0 and writes
    something to standard output. Check the display name on a pilot device first
    (Settings > Apps > Installed apps) and change $DisplayName if yours differs.

    8/24 Elite DEX & Nexthink Lab. Copyright 2026 Pitch & Create Limited. See LICENSE.
#>
$DisplayName = 'Nexthink Collector*'
$keys = @(
    'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
    'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
)
$app = Get-ItemProperty -Path $keys -ErrorAction SilentlyContinue |
    Where-Object { $_.DisplayName -like $DisplayName } |
    Select-Object -First 1

if ($app) {
    Write-Output "Found $($app.DisplayName) $($app.DisplayVersion)"
    exit 0
}
exit 1
