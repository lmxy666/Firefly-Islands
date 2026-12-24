param([ValidateSet("bench","smoke","both")][string]$Mode="both")
$ErrorActionPreference='Stop'
$project=(Resolve-Path "$PSScriptRoot\..").Path
$folder=Join-Path $project 'Comparison'
New-Item -ItemType Directory -Path $folder -Force |Out-Null
foreach ($key in @('smoke','willow','throne')) {
    if($Mode -eq 'bench' -and $key -eq 'smoke'){ continue }
    if($Mode -eq 'smoke' -and $key -ne 'smoke'){ continue }
    $log=Join-Path $folder "run-$key.log"
    $opt=if($key -eq 'smoke'){"-verify `"$folder`" -screen-width 1600 -screen-height 900"}else{"-measure `"$folder`" -screen-width 2560 -screen-height 1440"}
    $p=Start-Process -FilePath "$project\Prototype\Player\Firefly.exe" -ArgumentList "-island $key -force-d3d11 -popupwindow -screen-fullscreen 0 $opt -logFile `"$log`"" -PassThru
    if(!$p.WaitForExit(95000)){throw "Check test process $($p.Id) and $log"}
    Get-Content -Encoding utf8 $log |Select-String 'Exception|Walk:|Flight:|Loaded |Benchmark |Smoke test|Error|Failed'
    if($p.ExitCode -ne 0 -or (Select-String -Path $log -Pattern "Exception|Shader error" -Quiet)){throw "Failed, inspect $log"}
}

