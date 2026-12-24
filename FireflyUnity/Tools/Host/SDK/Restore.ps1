param([string] $PackagePath)
$ErrorActionPreference = 'Stop'
$url = 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.4402.50/microsoft.web.webview2.1.0.4402.50.nupkg'
$sha256 = 'CE932A5FC2E49A050839434EEC3D31F8FF0B7CB8E2FFCC79CB541B256F4B1F2B'
$files = [ordered]@{
    'lib/net462/Microsoft.Web.WebView2.Core.dll' = 'E0D7CE1A7CD11F5BA3CA15986EEF8FEE405B40B72AA69D0FA98030BAA910B9E7'
    'runtimes/win-x64/native/WebView2Loader.dll' = 'AAB9CEDC175F7C4173A864E4D8B5708CCDE7A2BD5FD07EA7365E85944E6AAFF3'
    'LICENSE.txt' = '0AF8F1B807512AAE39C2AC1AA4D0CAE65CABECB6FD554B8439A5162A0D6ECA55'
    'NOTICE.txt' = '106423785C5B7EBA0A8E61D1837F2132E9C828E20AD530F565D981C1DF60DD90'
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$download = !$PackagePath
if ($download) { $PackagePath = Join-Path $PSScriptRoot "$([guid]::NewGuid()).nupkg" }
try {
    if ($download) {
        Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $PackagePath
    }
    if ((Get-FileHash -LiteralPath $PackagePath -Algorithm SHA256).Hash -ne $sha256) {
        throw "Package SHA-256 mismatch"
    }
    $zip = [System.IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $PackagePath).Path)
    try {
        foreach ($file in $files.Keys) {
            $out = Join-Path $PSScriptRoot ([IO.Path]::GetFileName($file))
            if (!(Test-Path -LiteralPath $out) -or (Get-FileHash -LiteralPath $out).Hash -ne $files[$file]) {
                [System.IO.Compression.ZipFileExtensions]::ExtractToFile($zip.GetEntry($file), $out, $true)
            }
            if ((Get-FileHash -LiteralPath $out).Hash -ne $files[$file]) {
                throw "SHA-256 mismatch for $file"
            }
            Write-Output "Verified $file"
        }
    } finally {
        $zip.Dispose()
    }
} finally {
    if ($download -and (Test-Path -LiteralPath $PackagePath)) { Remove-Item -LiteralPath $PackagePath }
}
