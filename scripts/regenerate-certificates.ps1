<#
.SYNOPSIS
  Regenerate TechXmas 2026 SVG/PNG certificates from the Neon `certificate_qrs` table
  for a new Vercel verification portal URL, updating `verify_url` and `qr_svg` in Neon.

.EXAMPLE
  $env:DATABASE_URL = "postgresql://..."
  .\scripts\regenerate-certificates.ps1 -VerifyBaseUrl "https://your-portal.vercel.app/verify?=" -RenderPng
#>
param(
  [string]$TemplatePath = "C:\Users\praga\Downloads\GDG_Certificate_Template.svg",
  [string]$OutputDir = (Join-Path (Split-Path -Parent $PSScriptRoot) "regenerated-certificates"),
  [Parameter(Mandatory = $true)]
  [string]$VerifyBaseUrl,
  [string]$DatabaseUrl = $env:DATABASE_URL,
  [switch]$RenderPng = $false
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($DatabaseUrl)) {
    throw "Provide -DatabaseUrl or set the DATABASE_URL environment variable."
}
if (-not (Test-Path $TemplatePath)) {
    throw "Template not found: $TemplatePath"
}

$normalizedBase = $VerifyBaseUrl.Trim()
if (-not $normalizedBase.EndsWith("?=") -and -not $normalizedBase.EndsWith("/")) {
    if ($normalizedBase.EndsWith("/verify")) {
        $normalizedBase = "$normalizedBase?="
    } else {
        $normalizedBase = "$normalizedBase/verify?="
    }
}

$uriObj = [System.Uri]$DatabaseUrl
$dbEndpoint = "https://$($uriObj.Host)/sql"
$dbHeaders = @{
    "Neon-Connection-String" = $DatabaseUrl
    "Content-Type" = "application/json"
}

function Escape-Xml([string]$s) {
    if ([string]::IsNullOrEmpty($s)) { return "" }
    return $s.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;").Replace('"', "&quot;").Replace("'", "&apos;")
}

$res = Invoke-RestMethod -Uri $dbEndpoint -Method Post -Headers $dbHeaders -Body (@{
    query = "SELECT id::text, participant_name, team_name, team_code, certificate_number, credential_id, verify_url, qr_svg FROM public.certificate_qrs ORDER BY certificate_number ASC;"
} | ConvertTo-Json)

$rows = $res.rows
Write-Output ("Loaded " + $rows.Count + " certificate records from Neon.")

$templateSvg = [System.IO.File]::ReadAllText($TemplatePath, [System.Text.Encoding]::UTF8)
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

$edgeExe = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$canRenderPng = $RenderPng -and (Test-Path $edgeExe)

$updateSql = @"
UPDATE public.certificate_qrs
SET verify_url = `$1,
    qr_svg = `$2,
    updated_at = NOW()
WHERE id = `$3::uuid;
"@

$manifest = New-Object System.Collections.Generic.List[object]
$processed = 0

foreach ($row in $rows) {
    $fullName = ([string]$row.participant_name).Trim()
    $certNum = [string]$row.certificate_number
    $credId = [string]$row.credential_id
    $verifyUrl = "$normalizedBase$credId"

    if ($verifyUrl -ne [string]$row.verify_url -or [string]::IsNullOrWhiteSpace([string]$row.qr_svg)) {
        $encodedUrl = [System.Uri]::EscapeDataString($verifyUrl)
        $qrApiUrl = "https://api.qrserver.com/v1/create-qr-code/?size=108x108&format=svg&margin=2&color=1e1e1e&bgcolor=ffffff&data=$encodedUrl"
        $qrSvg = (Invoke-WebRequest -Uri $qrApiUrl -UseBasicParsing).Content

        $updateBody = @{
            query = $updateSql
            params = @($verifyUrl, $qrSvg, [string]$row.id)
        } | ConvertTo-Json -Depth 5 -Compress

        Invoke-RestMethod -Uri $dbEndpoint -Method Post -Headers $dbHeaders -Body ([System.Text.Encoding]::UTF8.GetBytes($updateBody)) | Out-Null
    } else {
        $qrSvg = [string]$row.qr_svg
    }

    $vbSize = 21
    if ($qrSvg -match 'viewBox="0 0 (\d+) \d+"') {
        $vbSize = [int]$Matches[1]
    }
    $scale = [math]::Round(100.0 / $vbSize, 4)

    $qrPathD = ""
    if ($qrSvg -match '<path[^>]*\sd="([^"]+)"') {
        $qrPathD = $Matches[1]
    } else {
        throw "Could not extract QR path for $credId"
    }

    $qrGroup = @"

  <!-- Verification QR Code ($verifyUrl) -->
  <g id="qr-code" transform="translate(366 490)">
    <rect x="-8" y="-8" width="116" height="116" rx="8" fill="#ffffff" stroke="#dadce0" stroke-width="1"/>
    <g transform="scale($scale)">
      <path fill="#1e1e1e" d="$qrPathD"/>
    </g>
  </g>
"@

    $nameEsc = Escape-Xml $fullName
    $nameFontSize = 40
    if ($fullName.Length -gt 24) { $nameFontSize = 28 }
    elseif ($fullName.Length -gt 18) { $nameFontSize = 33 }

    $certSvg = $templateSvg.Replace('<text id="name" x="42" y="292" font-size="40" font-weight="700">{{RECIPIENT_NAME}}</text>', "<text id=`"name`" x=`"42`" y=`"292`" font-size=`"$nameFontSize`" font-weight=`"700`">$nameEsc</text>")
    $certSvg = $certSvg.Replace("{{EVENT_DATE}}", "December 20, 2026")
    $certSvg = $certSvg.Replace("{{EVENT_VENUE}}", "KCE Campus")
    $certSvg = $certSvg.Replace("{{CERTIFICATE_ID}}", "Credential ID: $credId")
    $certSvg = $certSvg.Replace("<metadata>", "$qrGroup`n<metadata>")

    $safeName = ($fullName -replace '[^a-zA-Z0-9_-]', '_') -replace '_+', '_'
    $safeName = $safeName.Trim('_')
    $svgFile = "${safeName}_${certNum}.svg"
    $svgPath = Join-Path $OutputDir $svgFile
    [System.IO.File]::WriteAllText($svgPath, $certSvg, [System.Text.Encoding]::UTF8)

    $pngFile = ""
    if ($canRenderPng) {
        $pngFile = "${safeName}_${certNum}.png"
        $pngPath = Join-Path $OutputDir $pngFile
        $fileUri = "file:///" + ($svgPath -replace '\\', '/')
        & $edgeExe --headless --disable-gpu --no-sandbox --screenshot="$pngPath" --window-size=930,713 "$fileUri" 2>$null
    }

    $manifest.Add([PSCustomObject]@{
        ParticipantName   = $fullName
        TeamName          = $row.team_name
        TeamCode          = $row.team_code
        CertificateNumber = $certNum
        CredentialId      = $credId
        VerifyUrl         = $verifyUrl
        SvgFile           = $svgFile
        PngFile           = $pngFile
    })

    $processed++
    if ($processed % 25 -eq 0) {
        Write-Output ("Processed $processed / " + $rows.Count)
    }
}

$manifest | Export-Csv -Path (Join-Path $OutputDir "manifest.csv") -NoTypeInformation -Encoding UTF8
Write-Output ("Done! Regenerated $processed certificates in $OutputDir")
