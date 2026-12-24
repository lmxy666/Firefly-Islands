$ErrorActionPreference='Stop'
$project=(Resolve-Path "$PSScriptRoot\..").Path
$unity=if ($env:UNITY_EDITOR) { $env:UNITY_EDITOR } else { (Resolve-Path "$project\..\Tools\IslandEditor\Editor2022\Editor\Unity.exe").Path }
$log=Join-Path $project 'build.log'
$p=Start-Process -FilePath $unity -WindowStyle Hidden -ArgumentList "-batchmode -nographics -quit -projectPath `"$project`" -executeMethod OriginalBuild.Build -logFile `"$log`"" -PassThru -Wait
if($p.ExitCode -ne 0){Get-Content $log -Tail 32; throw "Build failed, see $log"}
Get-Item "$project\Player\Firefly.exe"
& "$PSScriptRoot\VerifyBundle.ps1"
