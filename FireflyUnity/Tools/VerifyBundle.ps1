# VerifyBundle.ps1                  checks the installed Player directory.
# VerifyBundle.ps1 -Zip <file.zip> checks the archive directly, without extraction.
[CmdletBinding(DefaultParameterSetName='Folder')]
param(
    [Parameter(ParameterSetName='Archive', Mandatory, Position=0)]
    [Alias('ZipPath')][string] $Zip,
    [Parameter(ParameterSetName='Folder')]
    [string] $Release,
    [string] $Source
)
$ErrorActionPreference = 'Stop'
if (!$Release) { $Release = "$PSScriptRoot\..\Player" }
if (!$Source) {
    $Source = "$PSScriptRoot\..\..\FireflyLocal\firefly"
    if (!(Test-Path -LiteralPath "$Source\index.html" -PathType Leaf)) {
        $Source = "$PSScriptRoot\..\OriginalSource\firefly"
    }
}
$Source = (Get-Item -LiteralPath $Source).FullName
if (!(Test-Path -LiteralPath "$Source\index.html" -PathType Leaf)) {
    throw "Reference game not found in $Source"
}
$game = 'Firefly_Data/StreamingAssets/Original/firefly/'
$hostDir = 'Firefly_Data/StreamingAssets/PlayHost/'
$required = @('Firefly.exe','UnityPlayer.dll',
    "${hostDir}FireflyHost.exe","${hostDir}Microsoft.Web.WebView2.Core.dll",
    "${hostDir}WebView2Loader.dll","${hostDir}LICENSE.txt","${hostDir}NOTICE.txt")
$chatDir='Firefly_Data/StreamingAssets/LocalChat/'
$required+=@('llama-server.exe','llama-server-impl.dll','llama.dll','llama-common.dll','ggml.dll','ggml-base.dll','ggml-cpu-x64.dll','libomp.dll','mtmd.dll','LICENSE-Qwen','LICENSE-llama.cpp','LICENSE-LLVM-OpenMP','qwen-chat.gguf') | ForEach-Object {$chatDir+$_}
$files = @{}
$errorsFound = [System.Collections.Generic.List[string]]::new()
$archive = $null
$sha = [System.Security.Cryptography.SHA256]::Create()
try {
    if ($Zip) {
        Add-Type -AssemblyName System.IO.Compression.FileSystem
        $target = (Get-Item -LiteralPath $Zip).FullName
        $archive = [System.IO.Compression.ZipFile]::OpenRead($target)
        $entries = @($archive.Entries | Where-Object { $_.Name })
        $launchers = @($entries | Where-Object { $_.FullName -match '(^|[\\/])Firefly\.exe$' })
        if ($launchers.Count -ne 1) { throw "Expected exactly one Firefly.exe in $target" }
        $prefix = $launchers[0].FullName.Replace('\','/') -replace 'Firefly\.exe$',''
        foreach ($entry in $entries) {
            $name = $entry.FullName.Replace('\','/')
            if ($name.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)) {
                $name = $name.Substring($prefix.Length)
                if ($files.ContainsKey($name)) { throw "Duplicate ZIP entry $name" }
                $files[$name] = $entry
            }
        }
    } else {
        $target = (Get-Item -LiteralPath $Release).FullName
        foreach ($file in Get-ChildItem -LiteralPath $target -Force -Recurse -File) {
            $files[$file.FullName.Substring($target.Length+1).Replace('\','/')] = $file
        }
    }
    $present = 0
    foreach ($name in $required) {
        if (!$files.ContainsKey($name) -or !$files[$name].Length) {
            $errorsFound.Add("Missing or empty runtime file $name")
        } else { $present++ }
    }
    $model=$files[$chatDir+'qwen-chat.gguf']
    if($model){
        $stream=if($archive){$model.Open()}else{$model.OpenRead()}
        try{$digest=[BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-','')}finally{$stream.Dispose()}
        if($digest -ne '6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e'){$errorsFound.Add("Incomplete local model")}
    }
    $reference = @(Get-ChildItem -LiteralPath $Source -Force -Recurse -File)
    $matched = 0
    [long] $bytes = 0
    foreach ($file in $reference) {
        $name = $file.FullName.Substring($Source.Length+1).Replace('\','/')
        $entry = $files[$game+$name]
        if (!$entry) {
            $errorsFound.Add("Missing $name")
            continue
        }
        $files.Remove($game+$name)
        $stream = if ($archive) { $entry.Open() } else { $entry.OpenRead() }
        try { $hash = [BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-','') }
        finally { $stream.Dispose() }
        if ($hash -ne (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash) {
            $errorsFound.Add("SHA-256 mismatch $name")
        } else {
            $matched++
            $bytes += $file.Length
        }
    }
    $transfer = $files.ContainsKey($game+'transfer/index.html')
    foreach ($name in $files.Keys) {
        if ($name.StartsWith($game,[StringComparison]::OrdinalIgnoreCase) -and $name -ne ($game+'transfer/index.html')) {
            $errorsFound.Add("Unexpected file $name")
        }
    }
    Write-Output "Reference: $Source"
    Write-Output "Verified target: $target"
    Write-Output "SHA-256: $matched/$($reference.Count) original files matched ($bytes bytes), runtime files: $present/$($required.Count), extra transfer page: $transfer, errors: $($errorsFound.Count)"
    if ($errorsFound.Count) { throw ($errorsFound -join [Environment]::NewLine) }
} finally {
    if ($archive) { $archive.Dispose() }
    $sha.Dispose()
}
