<#
.SYNOPSIS
    Signs a remote action script with your code-signing certificate and a timestamp,
    after checking the file is saved the way Nexthink expects.

.DESCRIPTION
    Under the default execution policy (signed_trusted_or_nexthink) a device only runs
    your script if it is signed by a certificate in the device's Trusted Publishers
    store. Deploy that certificate with Intune first (a trusted certificate profile, or
    the RootCATrustedCertificates CSP TrustedPublisher node).

    The timestamp keeps the signature valid after the certificate expires.
    Any edit after signing breaks the signature: sign again.

.EXAMPLE
    .\Sign-RemoteAction.ps1 -Path ..\remote-actions\Clear-TeamsCache.ps1

    8/24 Elite DEX & Nexthink Lab. Copyright 2026 Pitch & Create Limited. See LICENSE.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$Path,
    # Leave empty to use the first code-signing certificate in your personal store.
    [string]$Thumbprint,
    [string]$TimestampServer = 'http://timestamp.digicert.com'
)

$ErrorActionPreference = 'Stop'

& (Join-Path $PSScriptRoot 'Test-RemoteActionScript.ps1') -Path $Path
if ($LASTEXITCODE -ne 0) { throw 'Fix the problems above before signing.' }

$certs = @(Get-ChildItem -Path Cert:\CurrentUser\My -CodeSigningCert)
if ($Thumbprint) { $certs = @($certs | Where-Object { $_.Thumbprint -eq $Thumbprint }) }
if ($certs.Count -eq 0) { throw 'No code-signing certificate found in Cert:\CurrentUser\My.' }
$cert = $certs[0]

$result = Set-AuthenticodeSignature -FilePath $Path -Certificate $cert -TimestampServer $TimestampServer -HashAlgorithm SHA256
Write-Output "Signed with $($cert.Subject): $($result.Status)"
if ($result.Status -ne 'Valid') { exit 1 }
exit 0
