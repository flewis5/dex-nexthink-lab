<#
.SYNOPSIS
    Checks a remote action script before you import it into Nexthink.

.DESCRIPTION
    Checks:
      - Saved as UTF-8 with a byte order mark (EF BB BF)
      - CRLF line endings throughout
      - Every output written with a fixed, literal name (no names built in a loop)
      - Each output name written by only one method
      - A trap block, so failures exit with a non-zero code
      - The signature status (a warning only, because you sign last)

    Exits with 0 when the file passes and 1 when it does not.

.EXAMPLE
    .\Test-RemoteActionScript.ps1 -Path ..\remote-actions\Invoke-DiskCleanup.ps1

    8/24 Elite DEX & Nexthink Lab. Copyright 2026 Pitch & Create Limited. See LICENSE.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$Path
)

$problems = New-Object System.Collections.Generic.List[string]
$bytes = [System.IO.File]::ReadAllBytes((Resolve-Path -LiteralPath $Path))
$text = [System.Text.Encoding]::UTF8.GetString($bytes)

if ($bytes.Length -lt 3 -or $bytes[0] -ne 0xEF -or $bytes[1] -ne 0xBB -or $bytes[2] -ne 0xBF) {
    $problems.Add('Not saved as UTF-8 with BOM.')
}
if ([regex]::IsMatch($text, '(?<!\r)\n')) {
    $problems.Add('Some lines end in LF only: use CRLF.')
}

$calls = [regex]::Matches($text, '\[Nxt\]::(WriteOutput\w+)\(\s*([^,]+),')
$seen = @{}
foreach ($call in $calls) {
    $method = $call.Groups[1].Value
    $name = $call.Groups[2].Value.Trim()
    if ($name -notmatch '^(''[A-Za-z][A-Za-z0-9_]*''|"[A-Za-z][A-Za-z0-9_]*")$') {
        $problems.Add("Output name $name in $method is not a fixed name in quotes.")
        continue
    }
    $clean = $name.Trim("'", '"')
    if ($seen.ContainsKey($clean) -and $seen[$clean] -ne $method) {
        $problems.Add("Output $clean is written with two different methods.")
    }
    $seen[$clean] = $method
}
if ($seen.Count -eq 0) { $problems.Add('No outputs found. Write at least one, so you can see what the script did.') }
if ($text -notmatch '(?m)^\s*trap\s*\{') { $problems.Add('No trap block: an error could end the script without a failure code.') }

$signature = Get-AuthenticodeSignature -FilePath $Path
Write-Output "Outputs: $(($seen.Keys | Sort-Object) -join ', ')"
Write-Output "Signature: $($signature.Status)"
if ($signature.Status -ne 'Valid') { Write-Output 'Warning: not signed yet. Sign it last, with Sign-RemoteAction.ps1.' }

if ($problems.Count) {
    $problems | ForEach-Object { Write-Output "Problem: $_" }
    exit 1
}
Write-Output 'Passed.'
exit 0
