param([string]$PlayerPath)
$ErrorActionPreference='Stop'
$project=(Resolve-Path "$PSScriptRoot\..").Path
if(!$PlayerPath){$PlayerPath=Join-Path $project 'Player'}
$stream=Join-Path $PlayerPath 'Firefly_Data\StreamingAssets'
$hostDir=Join-Path $stream 'PlayHost'
$target=Join-Path $stream 'Original\firefly'
$src=Join-Path $project '..\FireflyLocal\firefly'
if (!(Test-Path "$src\index.html")) { $src=Join-Path $project 'OriginalSource\firefly' }
if (!(Test-Path "$src\index.html")) {throw 'Original game source missing'}
$src=(Resolve-Path $src).Path
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$sdk=Join-Path $PSScriptRoot 'Host\SDK'
[void][IO.Directory]::CreateDirectory($hostDir)
[void][IO.Directory]::CreateDirectory($target)
foreach($item in @('Microsoft.Web.WebView2.Core.dll','WebView2Loader.dll','LICENSE.txt','NOTICE.txt')){
    Copy-Item -LiteralPath "$sdk\$item" -Destination $hostDir -Force
}
& $compiler /nologo /optimize+ /target:winexe /platform:x64 /codepage:65001 /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.Web.Extensions.dll "/reference:$sdk\Microsoft.Web.WebView2.Core.dll" "/out:$hostDir\FireflyHost.exe" "$PSScriptRoot\Host\FireflyHost.cs" "$PSScriptRoot\Host\LocalBard.cs"
if($LASTEXITCODE -ne 0){throw 'WebView2 host failed to compile'}
$models=Join-Path $project 'Player\Firefly_Data\StreamingAssets\LocalChat'
if(!(Test-Path -LiteralPath "$models\qwen-chat.gguf")){$models=Join-Path $project 'LocalChat'}
if((Test-Path -LiteralPath "$models\qwen-chat.gguf") -and ([IO.Path]::GetFullPath("$stream\LocalChat") -ne [IO.Path]::GetFullPath($models))){
    [void][IO.Directory]::CreateDirectory("$stream\LocalChat")
    Get-ChildItem -LiteralPath $models -File|Copy-Item -Destination "$stream\LocalChat" -Force
}
Get-ChildItem -LiteralPath $src -Force | Copy-Item -Destination $target -Recurse -Force
if(Test-Path "$PSScriptRoot\Transfer\index.html"){
    [void][IO.Directory]::CreateDirectory("$target\transfer")
    Copy-Item -LiteralPath "$PSScriptRoot\Transfer\index.html" -Destination "$target\transfer\index.html" -Force
}
Write-Output "Installed Firefly: $target"
